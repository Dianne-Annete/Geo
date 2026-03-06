import { useState, useEffect, useCallback } from "react";
import "./Admin.css";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import {
  MapPin, LayoutDashboard, BarChart2, Users, ClipboardList,
  Sparkles, Bell, LogOut, RefreshCw, X, CheckCircle2,
  AlertTriangle, FileText, Building2, Flag, ShieldX, TriangleAlert
} from "lucide-react";

// ── Colour config ─────────────────────────────────────────────────────────
const CAT_COLORS = {
  plumbing: "#38bdf8", electrical: "#fbbf24", security: "#f87171",
  drainage: "#34d399", fire: "#fb923c", network: "#a78bfa", other: "#94a3b8",
};
const PRIO_COLORS = { high: "#f87171", medium: "#fbbf24", low: "#4ade80" };
const STATUS_META = {
  pending:     { label: "Pending",     color: "#fbbf24" },
  assigned:    { label: "Assigned",    color: "#60a5fa" },
  in_progress: { label: "In Progress", color: "#a78bfa" },
  resolved:    { label: "Resolved",    color: "#4ade80" },
  invalidated: { label: "Invalidated", color: "#f87171" },
};
const TYPE_COLORS = {
  pattern: "#a78bfa", hotspot: "#f87171", urgent: "#fb923c", suggest: "#4ade80",
};

// ── Chart helpers ─────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="ad-tooltip">
      <div className="ad-tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="ad-tooltip-row">
          <span className="ad-tooltip-dot" style={{ background: p.color || p.fill }} />
          <span>{p.name}: <b>{p.value}</b></span>
        </div>
      ))}
    </div>
  );
}

function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-(midAngle * Math.PI) / 180);
  const y = cy + r * Math.sin(-(midAngle * Math.PI) / 180);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      fontSize={11} fontFamily="'DM Sans',sans-serif" fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

function StaffBarChart({ data }) {
  if (!data.length) return <div className="ad-empty">No staff data yet.</div>;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 16, left: -10, bottom: 24 }} barGap={4}>
        <XAxis dataKey="name"
          tick={{ fill: "#6060a0", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}
          axisLine={{ stroke: "rgba(139,92,246,0.1)" }} tickLine={false}
          angle={-25} textAnchor="end" interval={0} />
        <YAxis tick={{ fill: "#6060a0", fontSize: 11 }}
          axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(139,92,246,0.05)" }} />
        <Legend wrapperStyle={{ paddingTop: "12px", fontSize: "0.78rem", fontFamily: "'DM Sans',sans-serif", color: "#6060a0" }} />
        <Bar dataKey="assigned"    name="Assigned"    fill="#60a5fa" radius={[4,4,0,0]} maxBarSize={28} />
        <Bar dataKey="in_progress" name="In Progress" fill="#a78bfa" radius={[4,4,0,0]} maxBarSize={28} />
        <Bar dataKey="resolved"    name="Resolved"    fill="#4ade80" radius={[4,4,0,0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Agent Notifications Tab ───────────────────────────────────────────────
function AgentTab() {
  const [insights, setInsights] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(false);
  const [tick,     setTick]     = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch("http://127.0.0.1:8000/api/ai/admin-insights/", {
      headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
    })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d  => { setInsights(d.insights || []); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [tick]);

  const typeLabel = { pattern: "Pattern", hotspot: "Hotspot", urgent: "Urgent", suggest: "Suggestion" };

  return (
    <div className="ad-agent-page">
      <div className="ad-agent-header">
        <div className="ad-agent-header__left">
          <div className="ad-agent-icon">
            <Sparkles size={16} />
          </div>
          <div>
            <h2 className="ad-agent-title">Agent Notifications</h2>
            <p className="ad-agent-sub">Pattern analysis and fix suggestions from live report data</p>
          </div>
          <span className="ad-ai-pill">AI</span>
        </div>
        <button className="ad-refresh-btn" onClick={() => setTick(t => t + 1)}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <div className="ad-agent-body">
        {loading && (
          <div className="ad-center-state">
            <div className="ad-spinner" />
            <span>Analysing infrastructure data…</span>
          </div>
        )}

        {!loading && error && (
          <div className="ad-center-state">
            <AlertTriangle size={28} strokeWidth={1.5} style={{ color: "#f87171" }} />
            <span style={{ color: "#fca5a5" }}>Could not load insights. Check backend connection.</span>
            <button className="ad-refresh-btn" onClick={() => setTick(t => t + 1)}>
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        )}

        {!loading && !error && insights.length === 0 && (
          <div className="ad-center-state">
            <FileText size={32} strokeWidth={1.3} style={{ color: "var(--muted)" }} />
            <span style={{ fontWeight: 600, color: "#f0f0ff" }}>Not Enough Data Yet</span>
            <span>Submit and resolve more reports to unlock pattern analysis.</span>
          </div>
        )}

        {!loading && !error && insights.length > 0 && (
          <>
            <div className="ad-agent-count">
              {insights.length} insight{insights.length !== 1 ? "s" : ""} from current report data
            </div>
            <div className="ad-insight-list">
              {insights.map((item, i) => {
                const color = TYPE_COLORS[item.type] || "#60a5fa";
                return (
                  <div key={i} className="ad-insight-item"
                    style={{ borderLeft: `3px solid ${color}`, animationDelay: `${i * 0.06}s` }}>
                    <div className="ad-insight-item__top">
                      <div className="ad-insight-item__left">
                        <span className="ad-insight-type"
                          style={{ color, background: `${color}15`, border: `1px solid ${color}30` }}>
                          {typeLabel[item.type] || item.type}
                        </span>
                        <span className="ad-insight-title">{item.title}</span>
                      </div>
                      <span className="ad-insight-time">
                        {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="ad-insight-detail">{item.detail}</p>
                    {item.action && (
                      <div className="ad-insight-action" style={{ color }}>
                        {item.action}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="ad-agent-footer">
              Last updated at {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              &nbsp;· {insights.length} insight{insights.length !== 1 ? "s" : ""}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Flag confirmation modal ───────────────────────────────────────────────
function FlagModal({ report, onClose, onFlagged }) {
  const [reason,  setReason]  = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const REASONS = [
    "Trolling or spam",
    "Duplicate report",
    "Outside campus / wrong location",
    "False or fabricated information",
    "Inappropriate content",
    "Other",
  ];

  const submit = async () => {
    if (!reason) return setError("Please select a reason.");
    setLoading(true); setError("");
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/reports/${report.id}/invalidate/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access")}`,
        },
        body: JSON.stringify({ reason }),
      });
      if (!res.ok) {
        const d = await res.json();
        return setError(d.detail || "Failed to flag report.");
      }
      onFlagged();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ad-overlay" onClick={onClose}>
      <div className="ad-flag-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="ad-flag-head">
          <div className="ad-flag-head-left">
            <div className="ad-flag-icon-box">
              <ShieldX size={16} strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="ad-flag-title">Flag as Invalid</h2>
              <p className="ad-flag-sub">This report will be marked as invalidated</p>
            </div>
          </div>
          <button className="ad-flag-close" onClick={onClose}><X size={17} /></button>
        </div>

        {/* Report preview */}
        <div className="ad-flag-preview">
          <div className="ad-flag-preview-title">{report.title}</div>
          <div className="ad-flag-preview-meta">
            {report.category} · {report.building || "—"} · submitted by {report.created_by_name || "unknown"}
          </div>
        </div>

        {/* Reason */}
        <div className="ad-flag-body">
          <div className="ad-flag-label">Select reason *</div>
          <div className="ad-flag-reasons">
            {REASONS.map(r => (
              <button
                key={r}
                type="button"
                className={`ad-flag-reason ${reason === r ? "ad-flag-reason--on" : ""}`}
                onClick={() => setReason(r)}
              >
                {reason === r && <Flag size={11} strokeWidth={2} />}
                {r}
              </button>
            ))}
          </div>

          {error && (
            <div className="ad-flag-error">
              <TriangleAlert size={13} />
              {error}
            </div>
          )}

          <div className="ad-flag-warn">
            <AlertTriangle size={13} />
            The report author will be notified. Repeated invalid submissions may result in account restrictions.
          </div>
        </div>

        {/* Footer */}
        <div className="ad-flag-foot">
          <button className="ad-flag-cancel" onClick={onClose}>Cancel</button>
          <button className="ad-flag-submit" onClick={submit} disabled={loading || !reason}>
            {loading
              ? <><div className="ad-flag-spin" /> Processing…</>
              : <><Flag size={13} /> Confirm Flag</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Reports table ─────────────────────────────────────────────────────────
function ReportsTable({ reports, loading, full, onReportsChanged }) {
  const [flagTarget,   setFlagTarget]   = useState(null);
  const [flagSuccess,  setFlagSuccess]  = useState(null);

  const handleFlagged = () => {
    setFlagSuccess(flagTarget?.title);
    setFlagTarget(null);
    if (onReportsChanged) onReportsChanged();
    setTimeout(() => setFlagSuccess(null), 4000);
  };

  return (
    <>
      {flagSuccess && (
        <div className="ad-flag-toast">
          <CheckCircle2 size={15} />
          "{flagSuccess}" has been flagged and invalidated.
        </div>
      )}

      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              {full && <th>#</th>}
              <th>Title</th><th>Category</th><th>Status</th><th>Priority</th>
              {full && <th>Reported By</th>}
              {full && <th>Assigned To</th>}
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r, i) => {
              const sm         = STATUS_META[r.status] || STATUS_META.pending;
              const pc         = PRIO_COLORS[r.priority] || "#94a3b8";
              const isInvalid  = r.status === "invalidated";
              return (
                <tr key={r.id} className={isInvalid ? "ad-row-invalid" : ""}>
                  {full && <td className="ad-td-num">{i + 1}</td>}
                  <td className="ad-td-title">
                    {isInvalid && <ShieldX size={11} className="ad-invalid-icon" />}
                    {r.title}
                  </td>
                  <td><span className="ad-cat-badge">{r.category}</span></td>
                  <td>
                    <span className="ad-status-badge"
                      style={{ color: sm.color, background: `${sm.color}14`, border: `1px solid ${sm.color}30` }}>
                      {sm.label}
                    </span>
                  </td>
                  <td>
                    <span className="ad-prio-badge"
                      style={{ color: pc, background: `${pc}14`, border: `1px solid ${pc}30` }}>
                      {r.priority || "—"}
                    </span>
                  </td>
                  {full && <td className="ad-td-muted">{r.created_by_name || "—"}</td>}
                  {full && <td className="ad-td-muted">{r.assigned_to_name || "Unassigned"}</td>}
                  <td className="ad-td-date">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString("en-GB", {
                          day: "numeric", month: "short", year: full ? "numeric" : undefined,
                        })
                      : "—"}
                  </td>
                  <td>
                    {isInvalid ? (
                      <span className="ad-flagged-label">
                        <ShieldX size={11} /> Flagged
                      </span>
                    ) : (
                      <button
                        className="ad-flag-btn"
                        title="Flag as invalid"
                        onClick={() => setFlagTarget(r)}
                      >
                        <Flag size={13} strokeWidth={1.8} />
                        Flag
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {reports.length === 0 && !loading && <div className="ad-empty">No reports yet.</div>}
      </div>

      {flagTarget && (
        <FlagModal
          report={flagTarget}
          onClose={() => setFlagTarget(null)}
          onFlagged={handleFlagged}
        />
      )}
    </>
  );
}

// ── Main Admin ────────────────────────────────────────────────────────────
export default function Admin() {
  const [reports,       setReports]       = useState([]);
  const [staffList,     setStaffList]     = useState([]);
  const [user,          setUser]          = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [activeTab,     setActiveTab]     = useState("overview");
  const [showNotifs,    setShowNotifs]    = useState(false);
  const [notifications, setNotifications] = useState([]);

  const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("access")}` });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rRes, sRes, uRes, nRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/api/reports/",               { headers: auth() }),
        fetch("http://127.0.0.1:8000/api/auth/users/?role=staff", { headers: auth() }),
        fetch("http://127.0.0.1:8000/api/auth/profile/",          { headers: auth() }),
        fetch("http://127.0.0.1:8000/api/notifications/",         { headers: auth() }),
      ]);
      if (rRes.ok) setReports(await rRes.json());
      if (sRes.ok) setStaffList(await sRes.json());
      if (uRes.ok) setUser(await uRes.json());
      if (nRes.ok) setNotifications(await nRes.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Derived
  const total    = reports.length;
  const open     = reports.filter(r => r.status !== "resolved").length;
  const highPrio = reports.filter(r => r.priority === "high").length;
  const unread   = notifications.filter(n => !n.is_read).length;
  const resolved = reports.filter(r => r.status === "resolved").length;
  const resRate  = total ? Math.round((resolved / total) * 100) : 0;

  const bldgCounts = {};
  reports.forEach(r => { const b = r.building || "Unknown"; bldgCounts[b] = (bldgCounts[b]||0)+1; });
  const topBuilding = Object.entries(bldgCounts).sort((a,b)=>b[1]-a[1])[0]?.[0] || "—";

  const catCounts = {};
  reports.forEach(r => { if (r.category) catCounts[r.category] = (catCounts[r.category]||0)+1; });
  const catBarData = Object.entries(catCounts).sort((a,b)=>b[1]-a[1])
    .map(([key, value]) => ({ name: key.charAt(0).toUpperCase()+key.slice(1), value, key }));
  const catPieData = catBarData.map(d => ({ name: d.name, value: d.value, color: CAT_COLORS[d.key]||"#94a3b8" }));

  const statusCounts = {};
  reports.forEach(r => { statusCounts[r.status] = (statusCounts[r.status]||0)+1; });
  const statusPieData = Object.entries(statusCounts).map(([key, value]) => ({
    name: STATUS_META[key]?.label || key, value, color: STATUS_META[key]?.color || "#94a3b8",
  }));

  const staffPerf = staffList.map(s => {
    const sr          = reports.filter(r => r.assigned_to === s.id);
    const assigned    = sr.length;
    const in_progress = sr.filter(r => r.status === "in_progress").length;
    const res         = sr.filter(r => r.status === "resolved").length;
    const rate        = assigned ? Math.round((res / assigned) * 100) : 0;
    return {
      id: s.id,
      name:     (s.full_name || s.username || "Staff").split(" ")[0],
      fullName:  s.full_name || s.username || "Staff",
      skills:    s.skills?.map(sk => typeof sk === "string" ? sk : sk.name) || [],
      assigned, in_progress, resolved: res, rate,
      perf:      rate >= 75 ? "On Track" : rate >= 40 ? "Moderate" : "Delayed",
      perfColor: rate >= 75 ? "#4ade80"  : rate >= 40 ? "#fbbf24"  : "#f87171",
    };
  });

  const kpis = [
    { label: "Total Reports",  value: total,       icon: ClipboardList, color: "#60a5fa", sub: "All time"              },
    { label: "Open / Pending", value: open,        icon: AlertTriangle, color: "#fbbf24", sub: `${resRate}% resolved`  },
    { label: "High Priority",  value: highPrio,    icon: AlertTriangle, color: "#f87171", sub: "Needs attention"       },
    { label: "Most Affected",  value: topBuilding, icon: Building2,     color: "#a78bfa", sub: `${bldgCounts[topBuilding]||0} reports` },
  ];

  const initials = user?.full_name
    ? user.full_name.split(" ").map(n=>n[0]).join("").toUpperCase().slice(0,2) : "AD";

  const NAV = [
    { key: "overview",  icon: LayoutDashboard, label: "Overview"            },
    { key: "analytics", icon: BarChart2,       label: "Analytics"           },
    { key: "staff",     icon: Users,           label: "Staff"               },
    { key: "reports",   icon: ClipboardList,   label: "All Reports"         },
    { key: "agent",     icon: Sparkles,        label: "Agent Notifications", ai: true },
  ];

  const PAGE_TITLES = {
    overview: "Overview", analytics: "Analytics",
    staff: "Staff Performance", reports: "All Reports",
    agent: "Agent Notifications",
  };

  return (
    <div className="ad-root">

      {/* ── Sidebar ── */}
      <aside className="ad-sidebar">
        <div className="ad-brand">
          <span className="ad-logo"><MapPin size={16} strokeWidth={2.5} /></span>
          <a href="/" className="ad-brand-name">Geo<span>Campus</span></a>
        </div>

        <nav className="ad-nav">
          {NAV.map(t => {
            const Icon = t.icon;
            return (
              <div key={t.key}
                className={`ad-nav-item ${activeTab === t.key ? "ad-nav-item--active" : ""} ${t.ai ? "ad-nav-item--ai" : ""}`}
                onClick={() => setActiveTab(t.key)}
              >
                <Icon size={16} strokeWidth={1.8} />
                {t.label}
                {t.ai && <span className="ad-nav-ai-badge">AI</span>}
              </div>
            );
          })}

          <div className="ad-nav-item" onClick={() => setShowNotifs(true)}>
            <Bell size={16} strokeWidth={1.8} />
            Notifications
            {unread > 0 && <span className="ad-nav-badge">{unread}</span>}
          </div>
        </nav>

        <div className="ad-sidebar-footer">
          <div className="ad-user-row">
            <div className="ad-avatar">{initials}</div>
            <div>
              <div className="ad-user-name">{user?.full_name || "Admin"}</div>
              <div className="ad-user-role">Administrator</div>
            </div>
          </div>
          <button className="ad-logout"
            onClick={() => { localStorage.clear(); window.location.href = "/login"; }}>
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="ad-main">

        {/* Topbar */}
        <div className="ad-topbar">
          <div>
            <h1 className="ad-topbar-title">{PAGE_TITLES[activeTab]}</h1>
            <p className="ad-topbar-sub">JKUAT GeoCampus — Admin Control Panel</p>
          </div>
          <div className="ad-topbar-actions">
            <button className="ad-refresh-btn" onClick={fetchAll}>
              <RefreshCw size={14} />
              Refresh
            </button>
            <button className="ad-notif-btn" onClick={() => setShowNotifs(true)}>
              <Bell size={17} strokeWidth={1.8} />
              {unread > 0 && <span className="ad-notif-count">{unread}</span>}
            </button>
          </div>
        </div>

        {loading && <div className="ad-loading-bar"><div className="ad-loading-fill" /></div>}

        {/* ══ OVERVIEW ══ */}
        {activeTab === "overview" && (
          <>
            <div className="ad-kpis">
              {kpis.map((k, i) => {
                const Icon = k.icon;
                return (
                  <div key={i} className="ad-kpi-card"
                    style={{ "--accent": k.color, animationDelay: `${i * 0.07}s` }}>
                    <div className="ad-kpi-top">
                      <div className="ad-kpi-icon-wrap" style={{ color: k.color, background: `${k.color}12` }}>
                        <Icon size={18} strokeWidth={1.8} />
                      </div>
                      <div className="ad-kpi-accent-line" style={{ background: k.color }} />
                    </div>
                    <div className="ad-kpi-val" style={{ color: k.color }}>{k.value}</div>
                    <div className="ad-kpi-label">{k.label}</div>
                    <div className="ad-kpi-sub">{k.sub}</div>
                  </div>
                );
              })}
            </div>

            <div className="ad-section-label">Status Breakdown</div>
            <div className="ad-status-row">
              {Object.entries(STATUS_META).map(([key, meta]) => {
                const count = statusCounts[key] || 0;
                const pct   = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={key} className="ad-status-card">
                    <div className="ad-status-pill"
                      style={{ color: meta.color, background: `${meta.color}18`, border: `1px solid ${meta.color}40` }}>
                      {meta.label}
                    </div>
                    <div className="ad-status-val">{count}</div>
                    <div className="ad-status-pct">{pct}%</div>
                    <div className="ad-status-track">
                      <div className="ad-status-fill" style={{ width: `${pct}%`, background: meta.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="ad-section-label">Recent Reports</div>
            <ReportsTable reports={reports.slice(0, 10)} loading={loading} onReportsChanged={fetchAll} />
          </>
        )}

        {/* ══ ANALYTICS ══ */}
        {activeTab === "analytics" && (
          <div className="ad-analytics-grid">
            <div className="ad-chart-card ad-chart-card--wide">
              <div className="ad-chart-title">Reports by Category</div>
              <div className="ad-chart-sub">Number of reports per issue type</div>
              {catBarData.length === 0 ? <div className="ad-empty">No data yet.</div> : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={catBarData} margin={{ top: 8, right: 16, left: -10, bottom: 8 }}>
                    <XAxis dataKey="name" tick={{ fill: "#6060a0", fontSize: 12, fontFamily: "'DM Sans',sans-serif" }} axisLine={{ stroke: "rgba(139,92,246,0.1)" }} tickLine={false} />
                    <YAxis tick={{ fill: "#6060a0", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(139,92,246,0.05)" }} />
                    <Bar dataKey="value" name="Reports" radius={[6,6,0,0]} maxBarSize={52}>
                      {catBarData.map((d, i) => <Cell key={i} fill={CAT_COLORS[d.key]||"#a855f7"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="ad-chart-card">
              <div className="ad-chart-title">Category Distribution</div>
              <div className="ad-chart-sub">Proportion of each issue type</div>
              {catPieData.length === 0 ? <div className="ad-empty">No data yet.</div> : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={catPieData} cx="50%" cy="45%" outerRadius={95} dataKey="value" labelLine={false} label={PieLabel}>
                      {catPieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: "0.76rem", fontFamily: "'DM Sans',sans-serif", color: "#6060a0", paddingTop: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="ad-chart-card">
              <div className="ad-chart-title">Status Distribution</div>
              <div className="ad-chart-sub">Current state of all reports</div>
              {statusPieData.length === 0 ? <div className="ad-empty">No data yet.</div> : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={statusPieData} cx="50%" cy="45%" outerRadius={95} dataKey="value" labelLine={false} label={PieLabel}>
                      {statusPieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" iconSize={9} wrapperStyle={{ fontSize: "0.76rem", fontFamily: "'DM Sans',sans-serif", color: "#6060a0", paddingTop: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="ad-chart-card ad-chart-card--accent">
              <div className="ad-chart-title">Resolution Rate</div>
              <div className="ad-chart-sub">Overall campus issue resolution</div>
              <div className="ad-big-stat" style={{ color: "#4ade80" }}>{resRate}%</div>
              <div className="ad-big-sub">{resolved} of {total} reports resolved</div>
              <div className="ad-res-track"><div className="ad-res-fill" style={{ width: `${resRate}%` }} /></div>
              <div className="ad-res-labels"><span>0%</span><span>50%</span><span>100%</span></div>
            </div>
          </div>
        )}

        {/* ══ STAFF ══ */}
        {activeTab === "staff" && (
          <>
            <div className="ad-staff-summary">
              {[
                { label: "Total Staff", value: staffPerf.length,                                    color: "#f0f0ff" },
                { label: "On Track",    value: staffPerf.filter(s=>s.rate>=75).length,              color: "#4ade80" },
                { label: "Moderate",    value: staffPerf.filter(s=>s.rate>=40&&s.rate<75).length,   color: "#fbbf24" },
                { label: "Delayed",     value: staffPerf.filter(s=>s.assigned>0&&s.rate<40).length, color: "#f87171" },
              ].map((k, i) => (
                <div key={i} className="ad-staff-kpi">
                  <span style={{ color: k.color }}>{k.value}</span>
                  <small>{k.label}</small>
                </div>
              ))}
            </div>
            <div className="ad-chart-card" style={{ marginBottom: "1.5rem" }}>
              <div className="ad-chart-title">Staff Report Activity</div>
              <div className="ad-chart-sub">Assigned vs In Progress vs Resolved per staff member</div>
              {staffPerf.length === 0
                ? <div className="ad-empty">No staff data. Ensure staff are registered and reports are assigned.</div>
                : <StaffBarChart data={staffPerf} />}
            </div>
            <div className="ad-chart-card">
              <div className="ad-chart-title">Performance Details</div>
              <div className="ad-chart-sub">Completion rate and status per staff member</div>
              <div className="ad-staff-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>Staff Member</th><th>Skills</th><th>Assigned</th>
                      <th>In Progress</th><th>Resolved</th><th>Rate</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffPerf.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div className="ad-staff-cell">
                            <div className="ad-staff-avatar-sm">
                              {s.fullName.split(" ").map(n=>n[0]).join("").toUpperCase().slice(0,2)}
                            </div>
                            {s.fullName}
                          </div>
                        </td>
                        <td className="ad-td-muted" style={{ textTransform: "capitalize" }}>{s.skills.join(", ")||"—"}</td>
                        <td><b style={{ color: "#60a5fa" }}>{s.assigned}</b></td>
                        <td><b style={{ color: "#a78bfa" }}>{s.in_progress}</b></td>
                        <td><b style={{ color: "#4ade80" }}>{s.resolved}</b></td>
                        <td>
                          <div className="ad-rate-wrap">
                            <div className="ad-rate-track">
                              <div className="ad-rate-fill" style={{ width: `${s.rate}%`, background: s.perfColor }} />
                            </div>
                            <span className="ad-rate-pct" style={{ color: s.perfColor }}>{s.rate}%</span>
                          </div>
                        </td>
                        <td>
                          <span className="ad-perf-badge"
                            style={{ color: s.perfColor, background: `${s.perfColor}14`, border: `1px solid ${s.perfColor}35` }}>
                            {s.perf}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {staffPerf.length === 0 && !loading && <div className="ad-empty">No staff found.</div>}
              </div>
            </div>
          </>
        )}

        {/* ══ ALL REPORTS ══ */}
        {activeTab === "reports" && <ReportsTable reports={reports} loading={loading} full onReportsChanged={fetchAll} />}

        {/* ══ AGENT NOTIFICATIONS ══ */}
        {activeTab === "agent" && <AgentTab />}

      </main>

      {/* ── Notifications modal ── */}
      {showNotifs && (
        <div className="ad-overlay" onClick={() => setShowNotifs(false)}>
          <div className="ad-notif-panel" onClick={e => e.stopPropagation()}>
            <div className="ad-notif-head">
              <h2>Notifications</h2>
              <button onClick={() => setShowNotifs(false)}><X size={18} /></button>
            </div>
            <div className="ad-notif-list">
              {notifications.length === 0 && (
                <div className="ad-empty">
                  <Bell size={24} strokeWidth={1.3} style={{ color: "var(--muted)", marginBottom: "0.5rem" }} />
                  <p>No notifications.</p>
                </div>
              )}
              {notifications.map(n => (
                <div key={n.id} className={`ad-notif-item ${!n.is_read ? "ad-notif-item--unread" : ""}`}>
                  <div className="ad-notif-dot" />
                  <div>
                    <p className="ad-notif-msg">{n.message}</p>
                    <span className="ad-notif-time">
                      {new Date(n.created_at).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}