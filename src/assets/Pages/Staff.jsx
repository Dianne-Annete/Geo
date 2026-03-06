import { useState, useEffect } from "react";
import {
  MapPin, LayoutDashboard, ClipboardList, Bell, User, LogOut,
  Search, Wrench, Zap, ShieldCheck, FileText, CheckCircle2,
  AlertTriangle, X, ChevronRight, MapPinned, Clock, AlertCircle, MapIcon, ExternalLink
} from "lucide-react";
import "./Staff.css";

// ── Constants ──────────────────────────────────────────────────────────────

const STATUS_META = {
  pending:     { label: "Pending",     color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.3)"  },
  assigned:    { label: "Assigned",    color: "#60a5fa", bg: "rgba(96,165,250,0.1)",  border: "rgba(96,165,250,0.3)"  },
  in_progress: { label: "In Progress", color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.3)" },
  resolved:    { label: "Resolved",    color: "#4ade80", bg: "rgba(74,222,128,0.1)",  border: "rgba(74,222,128,0.3)"  },
};

const PRIORITY_META = {
  high:   { label: "High",   color: "#f87171", bg: "rgba(248,113,113,0.1)", border: "rgba(248,113,113,0.3)" },
  medium: { label: "Medium", color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.3)"  },
  low:    { label: "Low",    color: "#4ade80", bg: "rgba(74,222,128,0.1)",  border: "rgba(74,222,128,0.3)"  },
};

const CATEGORY_ICONS = {
  plumbing:   Wrench,
  electrical: Zap,
  security:   ShieldCheck,
  default:    FileText,
};

const NEXT_ACTION = {
  pending:     { label: "Accept",  next: "assigned"    },
  assigned:    { label: "Start",   next: "in_progress" },
  in_progress: { label: "Resolve", next: "resolved"    },
  resolved:    null,
};

// ── Main Component ─────────────────────────────────────────────────────────

export default function Staff() {
  const [reports,        setReports]        = useState([]);
  const [notifications,  setNotifications]  = useState([]);
  const [user,           setUser]           = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState("");
  const [filter,         setFilter]         = useState("all");
  const [search,         setSearch]         = useState("");
  const [showNotifs,     setShowNotifs]     = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("access")}` });

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchReports(), fetchUser(), fetchNotifications()]);
    setLoading(false);
  };

  const fetchUser = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/profile/", { headers: authHeader() });
      if (res.ok) setUser(await res.json());
    } catch {}
  };

  const fetchReports = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/reports/", { headers: authHeader() });
      if (res.ok) setReports(await res.json());
      else setError("Failed to load reports.");
    } catch { setError("Network error. Please try again."); }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/notifications/", { headers: authHeader() });
      if (res.ok) setNotifications(await res.json());
    } catch {}
  };

  const updateStatus = async (reportId, newStatus) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/reports/${reportId}/`, {
        method: "PATCH",
        headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus } : r));
        if (selectedReport?.id === reportId) {
          setSelectedReport(prev => ({ ...prev, status: newStatus }));
        }
      } else {
        alert("Failed to update report status. Please try again.");
      }
    } catch {
      alert("Network error. Could not update report.");
    }
  };

  const markNotifRead = async (id) => {
    try {
      await fetch(`http://127.0.0.1:8000/api/notifications/${id}/read/`, {
        method: "PUT", headers: authHeader(),
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const stats = [
    { label: "Assigned",    value: reports.length,                                        color: "#a78bfa", key: "all"         },
    { label: "Pending",     value: reports.filter(r => r.status === "pending").length,    color: "#fbbf24", key: "pending"     },
    { label: "In Progress", value: reports.filter(r => r.status === "in_progress").length,color: "#60a5fa", key: "in_progress" },
    { label: "Resolved",    value: reports.filter(r => r.status === "resolved").length,   color: "#4ade80", key: "resolved"    },
    { label: "Urgent",      value: reports.filter(r => r.priority === "high").length,     color: "#f87171", key: "urgent"      },
  ];

  const filtered = reports.filter(r => {
    const matchFilter =
      filter === "all"    ? true :
      filter === "urgent" ? r.priority === "high" :
      r.status === filter;
    const matchSearch =
      !search ||
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.created_by_name?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const initials = user?.full_name
    ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "SF";

  const NAV = [
    { icon: LayoutDashboard, label: "Dashboard",     active: true,  onClick: undefined              },
    { icon: ClipboardList,   label: "My Reports",    active: false, onClick: undefined              },
    { icon: Bell,            label: "Notifications", active: false, onClick: () => setShowNotifs(true), badge: unreadCount },
    { icon: User,            label: "Profile",       active: false, onClick: undefined              },
  ];

  const FILTER_TABS = [
    { key: "all",         label: "All"         },
    { key: "pending",     label: "Pending"     },
    { key: "in_progress", label: "In Progress" },
    { key: "resolved",    label: "Resolved"    },
    { key: "urgent",      label: "Urgent"      },
  ];

  return (
    <div className="sfd-root">

      {/* ── Sidebar ── */}
      <aside className="sfd-sidebar">
        <div className="sfd-brand">
          <span className="sfd-logo"><MapPin size={16} strokeWidth={2.5} /></span>
          <span className="sfd-brand-name">Geo<span>Campus</span></span>
        </div>

        <nav className="sfd-nav">
          {NAV.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i}
                className={`sfd-nav-item ${item.active ? "sfd-nav-item--active" : ""}`}
                onClick={item.onClick}
              >
                <Icon size={16} strokeWidth={1.8} />
                {item.label}
                {item.badge > 0 && (
                  <span className="sfd-nav-badge">{item.badge}</span>
                )}
              </div>
            );
          })}
        </nav>

        <div className="sfd-sidebar-footer">
          <div className="sfd-user-row">
            <div className="sfd-avatar">{initials}</div>
            <div>
              <div className="sfd-user-name">{user?.full_name || "Staff"}</div>
              <div className="sfd-user-role">Staff Member</div>
            </div>
          </div>
          <button className="sfd-logout" onClick={() => { localStorage.clear(); window.location.href = "/login"; }}>
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="sfd-main">

        {/* Topbar */}
        <div className="sfd-topbar">
          <div>
            <h1 className="sfd-topbar-title">Staff Dashboard</h1>
            <p className="sfd-topbar-sub">
              Hello, {user?.full_name?.split(" ")[0] || "Staff"} — here's your workload today
            </p>
          </div>
          <div className="sfd-topbar-right">
            <div className="sfd-search-wrap">
              <Search size={15} className="sfd-search-icon" />
              <input
                className="sfd-search"
                type="text"
                placeholder="Search reports or students…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="sfd-notif-btn" onClick={() => setShowNotifs(true)}>
              <Bell size={18} strokeWidth={1.8} />
              {unreadCount > 0 && <span className="sfd-notif-count">{unreadCount}</span>}
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="sfd-stats">
          {stats.map((s, i) => (
            <div
              key={i}
              className={`sfd-stat-card ${filter === s.key ? "sfd-stat-card--active" : ""}`}
              style={{ "--accent": s.color, animationDelay: `${i * 0.07}s` }}
              onClick={() => setFilter(s.key)}
            >
              <div className="sfd-stat-val" style={{ color: s.color }}>{s.value}</div>
              <div className="sfd-stat-label">{s.label}</div>
              <div className="sfd-stat-bar">
                <div
                  className="sfd-stat-bar-fill"
                  style={{ width: reports.length ? `${(s.value / reports.length) * 100}%` : "0%", background: s.color }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Reports panel */}
        <div className="sfd-panel">
          <div className="sfd-panel-head">
            <div className="sfd-filter-tabs">
              {FILTER_TABS.map(f => (
                <button
                  key={f.key}
                  className={`sfd-filter-tab ${filter === f.key ? "active" : ""}`}
                  onClick={() => setFilter(f.key)}
                >
                  {f.key === "urgent" && <AlertCircle size={12} />}
                  {f.label}
                </button>
              ))}
            </div>
            <span className="sfd-report-count">
              {filtered.length} report{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {loading && (
            <div className="sfd-empty">
              <div className="sfd-spinner" />
              <p>Loading your reports…</p>
            </div>
          )}

          {!loading && error && (
            <div className="sfd-empty">
              <AlertTriangle size={26} strokeWidth={1.5} style={{ color: "#f87171" }} />
              <p style={{ color: "#fca5a5" }}>{error}</p>
              <button className="sfd-action-btn" style={{ marginTop: "0.5rem" }} onClick={fetchAll}>Retry</button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="sfd-empty">
              <FileText size={32} strokeWidth={1.3} style={{ color: "var(--muted)" }} />
              <p>No reports match this filter.</p>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="sfd-report-grid">
              {filtered.map((r, i) => {
                const sm     = STATUS_META[r.status]     || STATUS_META.pending;
                const pm     = PRIORITY_META[r.priority] || PRIORITY_META.medium;
                const action = NEXT_ACTION[r.status];
                const Icon   = CATEGORY_ICONS[r.category] || CATEGORY_ICONS.default;

                return (
                  <div key={r.id || i} className="sfd-report-card" style={{ animationDelay: `${i * 0.05}s` }}>

                    <div className="sfd-card-head">
                      <div className="sfd-card-icon">
                        <Icon size={17} strokeWidth={1.8} />
                      </div>
                      <div className="sfd-card-badges">
                        <span className="sfd-badge" style={{ color: sm.color, background: sm.bg, border: `1px solid ${sm.border}` }}>
                          {sm.label}
                        </span>
                        <span className="sfd-badge" style={{ color: pm.color, background: pm.bg, border: `1px solid ${pm.border}` }}>
                          {pm.label}
                        </span>
                      </div>
                    </div>

                    <h3 className="sfd-card-title">{r.title}</h3>

                    <div className="sfd-card-meta">
                      <span className="sfd-card-cat">{r.category || "General"}</span>
                      {r.created_by_name && <span>{r.created_by_name}</span>}
                      <span>{new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                    </div>

                    {r.latitude && r.longitude && (
                      <a
                        className="sfd-card-location sfd-map-link"
                        href={`/map?lat=${r.latitude}&lng=${r.longitude}&report=${r.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                      >
                        <MapPinned size={12} />
                        <span>View on Map</span>
                        <ExternalLink size={11} className="sfd-map-link-icon" />
                      </a>
                    )}

                    {r.description && (
                      <p className="sfd-card-desc">
                        {r.description.slice(0, 100)}{r.description.length > 100 ? "…" : ""}
                      </p>
                    )}

                    <div className="sfd-card-actions">
                      <button className="sfd-view-btn" onClick={() => setSelectedReport(r)}>
                        View Details
                      </button>
                      {action && (
                        <button className="sfd-action-btn" onClick={() => updateStatus(r.id, action.next)}>
                          {action.label}
                        </button>
                      )}
                      {r.status === "resolved" && (
                        <span className="sfd-resolved-tag">
                          <CheckCircle2 size={13} /> Resolved
                        </span>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ── Notifications Panel ── */}
      {showNotifs && (
        <div className="sfd-overlay" onClick={() => setShowNotifs(false)}>
          <div className="sfd-notif-panel" onClick={e => e.stopPropagation()}>
            <div className="sfd-notif-head">
              <h2 className="sfd-notif-title">Notifications</h2>
              <button className="sfd-close-btn" onClick={() => setShowNotifs(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="sfd-notif-list">
              {notifications.length === 0 && (
                <div className="sfd-notif-empty">
                  <Bell size={24} strokeWidth={1.3} style={{ color: "var(--muted)", marginBottom: "0.5rem" }} />
                  <p>No notifications yet.</p>
                </div>
              )}
              {notifications.map(n => (
                <div
                  key={n.id}
                  className={`sfd-notif-item ${!n.is_read ? "sfd-notif-item--unread" : ""}`}
                  onClick={() => markNotifRead(n.id)}
                >
                  <div className="sfd-notif-dot" />
                  <div className="sfd-notif-body">
                    <p className="sfd-notif-msg">{n.message}</p>
                    <span className="sfd-notif-time">
                      {new Date(n.created_at).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Report Detail Modal ── */}
      {selectedReport && (
        <ReportDetailModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onStatusChange={updateStatus}
        />
      )}

    </div>
  );
}

// ── Report Detail Modal ────────────────────────────────────────────────────

function ReportDetailModal({ report: r, onClose, onStatusChange }) {
  const sm     = STATUS_META[r.status]     || STATUS_META.pending;
  const pm     = PRIORITY_META[r.priority] || PRIORITY_META.medium;
  const action = NEXT_ACTION[r.status];
  const Icon   = CATEGORY_ICONS[r.category] || CATEGORY_ICONS.default;

  return (
    <div className="sfd-overlay" onClick={onClose}>
      <div className="sfd-detail-modal" onClick={e => e.stopPropagation()}>

        <div className="sfd-notif-head">
          <div className="sfd-detail-modal-title-row">
            <div className="sfd-card-icon"><Icon size={16} strokeWidth={1.8} /></div>
            <h2 className="sfd-notif-title">Report Details</h2>
          </div>
          <button className="sfd-close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="sfd-detail-body">
          <h3 className="sfd-detail-title">{r.title}</h3>

          <div className="sfd-detail-badges">
            <span className="sfd-badge" style={{ color: sm.color, background: sm.bg, border: `1px solid ${sm.border}` }}>
              {sm.label}
            </span>
            <span className="sfd-badge" style={{ color: pm.color, background: pm.bg, border: `1px solid ${pm.border}` }}>
              {pm.label} Priority
            </span>
          </div>

          <div className="sfd-detail-grid">
            <div className="sfd-detail-field">
              <span className="sfd-detail-label">Category</span>
              <span className="sfd-detail-val">{r.category || "—"}</span>
            </div>
            <div className="sfd-detail-field">
              <span className="sfd-detail-label">Reported By</span>
              <span className="sfd-detail-val">{r.created_by_name || "Student"}</span>
            </div>
            <div className="sfd-detail-field">
              <span className="sfd-detail-label">Date Submitted</span>
              <span className="sfd-detail-val">
                {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </span>
            </div>
            <div className="sfd-detail-field">
              <span className="sfd-detail-label">Location</span>
              {r.latitude && r.longitude ? (
                <a
                  className="sfd-detail-map-link"
                  href={`/map?lat=${r.latitude}&lng=${r.longitude}&report=${r.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPinned size={13} />
                  View on Map
                  <ExternalLink size={11} />
                </a>
              ) : (
                <span className="sfd-detail-val">—</span>
              )}
            </div>
          </div>

          <div className="sfd-detail-field" style={{ marginTop: "1.2rem" }}>
            <span className="sfd-detail-label">Description</span>
            <p className="sfd-detail-desc">{r.description || "No description provided."}</p>
          </div>

          {r.image && (
            <div className="sfd-detail-field" style={{ marginTop: "1rem" }}>
              <span className="sfd-detail-label">Attached Image</span>
              <img src={r.image} alt="Report" className="sfd-detail-img" />
            </div>
          )}
        </div>

        <div className="sfd-detail-foot">
          <button className="sfd-view-btn" onClick={onClose}>Close</button>
          {action && (
            <button
              className="sfd-action-btn"
              onClick={() => { onStatusChange(r.id, action.next); onClose(); }}
            >
              {action.label} Report
            </button>
          )}
        </div>

      </div>
    </div>
  );
}