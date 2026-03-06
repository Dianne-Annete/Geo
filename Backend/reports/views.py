from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Report
from .serializers import ReportSerializer
from django.contrib.auth import get_user_model
from notifications.utils import send_notification
from rest_framework.decorators import api_view
from collections import Counter
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

User = get_user_model()


# ── How many active reports make a staff member "unavailable" ─────────────
STAFF_CAPACITY = 3

# Active statuses — anything that isn't resolved/invalidated counts toward load
ACTIVE_STATUSES = ("pending", "assigned", "in_progress")


def _auto_classify(report):
    """
    Fill in report.category from description keywords
    when the student did not choose one.
    Does NOT call report.save() — caller is responsible.
    """
    desc = report.description.lower()
    if any(w in desc for w in ("leak", "pipe", "water", "tap", "flush")):
        report.category = "plumbing"
    elif any(w in desc for w in ("light", "electric", "power", "socket", "wiring")):
        report.category = "electrical"
    elif any(w in desc for w in ("fire", "smoke", "flame", "extinguisher")):
        report.category = "fire"
    elif any(w in desc for w in ("drain", "flood", "sewer", "overflow")):
        report.category = "drainage"
    elif any(w in desc for w in ("wifi", "internet", "network", "connection", "router")):
        report.category = "network"
    elif any(w in desc for w in ("lock", "door", "security", "cctv", "theft", "access")):
        report.category = "security"
    else:
        report.category = "other"


def _active_load(staff_user):
    """Return how many active (non-resolved) reports this staff member has."""
    return Report.objects.filter(
        assigned_to=staff_user,
        status__in=ACTIVE_STATUSES,
    ).count()


def _find_best_staff(category):
    """
    Return the best available staff member for a given category, or None.

    Rules:
      1. Must have a matching skill (case-insensitive).
      2. Must have < STAFF_CAPACITY active reports (i.e. is available).
      3. Among available staff, prefer the one with the lowest current load
         (least active reports) — fair load balancing.
    """
    candidates = User.objects.filter(
        role="staff",
        skills__name__iexact=category,
    ).distinct()

    best = None
    best_load = STAFF_CAPACITY  # only accept < this threshold

    for staff in candidates:
        load = _active_load(staff)
        if load < best_load:
            best = staff
            best_load = load

    return best  # None if no one is available


def _try_assign(report):
    """
    Attempt to assign a single unassigned report to a suitable staff member.
    Updates report in-place and saves if assignment succeeds.
    Returns True if assigned, False otherwise.
    """
    staff = _find_best_staff(report.category)
    if not staff:
        return False

    report.assigned_to = staff
    report.status = "assigned"
    report.save()

    send_notification(
        user=staff,
        message=(
            f"New report assigned to you: '{report.title}'. "
            f"Category: {report.category}. "
            f"Priority: {report.priority or 'unset'}. "
            f"Location: ({report.latitude}, {report.longitude})."
        ),
    )
    send_notification(
        user=report.created_by,
        message=f"Your report '{report.title}' has been assigned to a staff member.",
    )
    return True


def _reassign_pending_reports():
    """
    Called after a report is resolved/invalidated.
    Scans all pending (unassigned) reports ordered by priority and creation
    date, and tries to assign each one to a now-available staff member.

    Priority order: high → medium → low → unset
    """
    PRIORITY_ORDER = {"high": 0, "medium": 1, "low": 2, None: 3, "": 3}

    unassigned = list(
        Report.objects.filter(
            status="pending",
            assigned_to__isnull=True,
        ).order_by("created_at")   # secondary sort: oldest first
    )

    # Primary sort: by priority weight
    unassigned.sort(key=lambda r: PRIORITY_ORDER.get(r.priority, 3))

    for report in unassigned:
        _try_assign(report)


# ── ViewSet ───────────────────────────────────────────────────────────────

class ReportViewSet(viewsets.ModelViewSet):
    queryset = Report.objects.all()       # required for router basename
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "staff":
            # Staff see only reports assigned to them
            return Report.objects.filter(assigned_to=user)
        # Admin and students see everything
        return Report.objects.all()

    # ── CREATE ────────────────────────────────────────────────────────────
    def perform_create(self, serializer):
        report = serializer.save(created_by=self.request.user)

        # 1. Auto-classify category if student left it blank
        if not report.category:
            _auto_classify(report)
            report.save()

        # 2. Attempt auto-assignment
        assigned = _try_assign(report)

        # 3. Notify student of submission outcome
        if assigned:
            student_msg = (
                f"Your report '{report.title}' has been submitted "
                f"and assigned to a staff member."
            )
        else:
            # No available staff right now — stays pending
            student_msg = (
                f"Your report '{report.title}' has been submitted. "
                f"It will be assigned as soon as a staff member becomes available."
            )

        send_notification(user=self.request.user, message=student_msg)

    # ── UPDATE ────────────────────────────────────────────────────────────
    def perform_update(self, serializer):
        old_status = serializer.instance.status
        report     = serializer.save()
        new_status = report.status

        # Only act if status actually changed
        if old_status == new_status:
            return

        # Notify the student who filed the report
        send_notification(
            user=report.created_by,
            message=(
                f"Your report '{report.title}' status has been updated to: "
                f"{new_status.replace('_', ' ').title()}."
            ),
        )

        # When a report is resolved or invalidated, the staff member's slot
        # opens up — try to fill any pending/unassigned reports immediately
        if new_status in ("resolved", "invalidated"):
            _reassign_pending_reports()
@api_view(["GET"])
def reports_geojson(request):
    reports = Report.objects.all()

    features = []

    for report in reports:
        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [report.longitude, report.latitude],
            },
            "properties": {
                "id": report.id,
                "title": report.title,
                "status": report.status,
                "priority": report.priority,
                "building": report.building,
                "location_name": report.location_name,
                "image": report.image.url if report.image else None,
            }
        })

    return Response({
        "type": "FeatureCollection",
        "features": features
    })


#AI-POWERED ALERTS & INSIGHTS


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_ai_alerts(request):
    open_reports = Report.objects.filter(
        status__in=['pending', 'assigned', 'in_progress']
    ).order_by('-created_at')

    alerts = []

    # ── Rule 1: Fire reports → always urgent ──────────────────────────────
    fires = open_reports.filter(category='fire')
    for r in fires[:2]:
        loc = r.building or r.location_name or "campus"
        alerts.append({
            "icon": "🚨", "severity": "danger",
            "message": f"Fire hazard reported at {loc}. Avoid the area and follow staff instructions."
        })

    # ── Rule 2: Security reports ──────────────────────────────────────────
    security = open_reports.filter(category='security')
    for r in security[:2]:
        loc = r.building or r.location_name or "an area on campus"
        alerts.append({
            "icon": "🔒", "severity": "danger",
            "message": f"Security issue reported near {loc}. Stay alert and report anything suspicious."
        })

    # ── Rule 3: Drainage/flooding ─────────────────────────────────────────
    drainage = open_reports.filter(category='drainage')
    for r in drainage[:2]:
        loc = r.building or r.location_name or "campus grounds"
        alerts.append({
            "icon": "💧", "severity": "warning",
            "message": f"Flooding or drainage issue reported near {loc}. Consider using an alternative route."
        })

    # ── Rule 4: Electrical issues ─────────────────────────────────────────
    electrical = open_reports.filter(category='electrical')
    for r in electrical[:2]:
        loc = r.building or r.location_name or "a building"
        alerts.append({
            "icon": "⚡", "severity": "warning",
            "message": f"Electrical fault reported at {loc}. Avoid using lifts or electrical appliances nearby."
        })

    # ── Rule 5: Plumbing ──────────────────────────────────────────────────
    plumbing = open_reports.filter(category='plumbing')
    for r in plumbing[:1]:
        loc = r.building or r.location_name or "a building"
        alerts.append({
            "icon": "🔧", "severity": "info",
            "message": f"Plumbing issue at {loc} is being attended to. Some facilities may be temporarily unavailable."
        })

    # ── Rule 6: High priority cluster anywhere ────────────────────────────
    high = open_reports.filter(priority__iexact='high')
    if high.count() >= 3:
        alerts.append({
            "icon": "⚠️", "severity": "warning",
            "message": f"There are currently {high.count()} high-priority issues on campus. Exercise caution and follow posted notices."
        })

    # ── Fallback ──────────────────────────────────────────────────────────
    if not alerts:
        alerts.append({
            "icon": "✅", "severity": "info",
            "message": "No active issues affecting your safety right now. Campus is running normally."
        })

    return Response({"alerts": alerts[:5]})  # cap at 5


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_ai_insights(request):
    all_reports = Report.objects.order_by('-created_at')
    open_reports = all_reports.filter(status__in=['pending', 'assigned', 'in_progress'])
    resolved     = all_reports.filter(status='resolved')

    insights = []

    # ── Insight 1: Most affected building ────────────────────────────────
    bldg_counts = Counter(
        r.building for r in all_reports if r.building
    )
    if bldg_counts:
        top_bldg, top_count = bldg_counts.most_common(1)[0]
        insights.append({
            "icon": "🏢", "type": "hotspot",
            "title": f"Hotspot — {top_bldg}",
            "detail": f"{top_bldg} has the highest number of reports ({top_count}). Consider a full infrastructure inspection of this building.",
            "action": "Schedule building inspection"
        })

    # ── Insight 2: Repeated category ─────────────────────────────────────
    cat_counts = Counter(r.category for r in all_reports if r.category)
    if cat_counts:
        top_cat, top_cat_count = cat_counts.most_common(1)[0]
        suggestions = {
            'plumbing':    "Arrange a full plumbing audit. Persistent leaks may indicate aging pipe infrastructure.",
            'electrical':  "Commission an electrical systems review. Recurring faults suggest wiring or load capacity issues.",
            'drainage':    "Engage facilities management for a campus-wide drainage clearance programme.",
            'security':    "Review CCTV coverage and security patrol schedules for affected areas.",
            'fire':        "Conduct urgent fire safety audit and ensure all extinguishers and alarms are serviced.",
            'network':     "Request IT department audit of network infrastructure in affected buildings.",
        }
        detail = suggestions.get(top_cat, f"{top_cat_count} {top_cat} reports filed. Review root cause.")
        insights.append({
            "icon": "🔁", "type": "pattern",
            "title": f"Recurring Issue — {top_cat.capitalize()} ({top_cat_count} reports)",
            "detail": detail,
            "action": f"Initiate {top_cat} infrastructure review"
        })

    # ── Insight 3: Unresolved high-priority reports ───────────────────────
    high_open = open_reports.filter(priority__iexact='high')
    if high_open.count() > 0:
        insights.append({
            "icon": "🚨", "type": "urgent",
            "title": f"{high_open.count()} High-Priority Issues Unresolved",
            "detail": f"These reports need immediate attention: {', '.join(r.title for r in high_open[:3])}.",
            "action": "Assign senior staff immediately"
        })

    # ── Insight 4: Staff workload imbalance ───────────────────────────────
    from django.contrib.auth import get_user_model
    User = get_user_model()
    staff = User.objects.filter(role='staff')
    workloads = {
        s.full_name or s.email: open_reports.filter(assigned_to=s).count()
        for s in staff
    }
    if workloads:
        busiest_name  = max(workloads, key=workloads.get)
        busiest_count = workloads[busiest_name]
        unassigned    = open_reports.filter(assigned_to__isnull=True).count()
        if busiest_count >= 5 or unassigned >= 3:
            insights.append({
                "icon": "👥", "type": "suggest",
                "title": "Staff Workload Imbalance Detected",
                "detail": (
                    f"{busiest_name} has {busiest_count} open tasks. "
                    f"{unassigned} reports are currently unassigned. "
                    "Consider redistributing tasks or bringing in additional staff."
                ),
                "action": "Rebalance task assignments"
            })

    # ── Insight 5: Resolution rate ────────────────────────────────────────
    total    = all_reports.count()
    res_rate = round((resolved.count() / total) * 100) if total else 0
    if res_rate < 50 and total >= 5:
        insights.append({
            "icon": "💡", "type": "suggest",
            "title": f"Low Resolution Rate — {res_rate}%",
            "detail": "Less than half of reported issues have been resolved. Review staff capacity, assignment workflow, and response time targets.",
            "action": "Review resolution workflow"
        })
    elif res_rate >= 80:
        insights.append({
            "icon": "✅", "type": "suggest",
            "title": f"Strong Resolution Rate — {res_rate}%",
            "detail": "Campus maintenance is performing well. Maintain current response protocols and consider documenting best practices.",
            "action": "Document and share best practices"
        })

    # ── Fallback ──────────────────────────────────────────────────────────
    if not insights:
        insights.append({
            "icon": "📋", "type": "suggest",
            "title": "Not Enough Data Yet",
            "detail": "Submit and resolve more reports to unlock pattern analysis and infrastructure insights.",
            "action": "Encourage report submissions"
        })

    return Response({"insights": insights})                