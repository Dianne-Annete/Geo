import { useState, useEffect } from "react";
import {
  MapPin, LayoutDashboard, BellRing, Bell, User, LogOut,
  Plus, RefreshCw, Wrench, Zap, ShieldCheck, Droplets,
  Flame, Wifi, FileText, CheckCircle2, Clock, Loader2,
  AlertTriangle, ChevronRight, X, LocateFixed, Sparkles,
  ChevronsUp, ChevronUp, Minus, House, MapIcon
} from "lucide-react";
import "./Student.css";

// ── Constants ─────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  pending:     { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.3)"  },
  assigned:    { color: "#60a5fa", bg: "rgba(96,165,250,0.1)",  border: "rgba(96,165,250,0.3)"  },
  in_progress: { color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.3)" },
  resolved:    { color: "#4ade80", bg: "rgba(74,222,128,0.1)",  border: "rgba(74,222,128,0.3)"  },
};
const STATUS_LABELS = {
  pending: "Pending", assigned: "Assigned",
  in_progress: "In Progress", resolved: "Resolved",
};
const CATEGORY_ICONS = {
  plumbing:    Wrench,
  electrical:  Zap,
  security:    ShieldCheck,
  drainage:    Droplets,
  fire:        Flame,
  network:     Wifi,
  hospitality: House,
  other:       FileText,
};
const SEVERITY_STYLE = {
  danger:  { bg: "rgba(248,113,113,0.07)", border: "rgba(248,113,113,0.35)", color: "#fca5a5", accent: "#f87171" },
  warning: { bg: "rgba(251,191,36,0.07)",  border: "rgba(251,191,36,0.35)",  color: "#fcd34d", accent: "#fbbf24" },
  info:    { bg: "rgba(96,165,250,0.07)",  border: "rgba(96,165,250,0.35)",  color: "#93c5fd", accent: "#60a5fa" },
};
const PRIORITY_OPTIONS = [
  { value: "high",   label: "High",   desc: "Immediate danger or campus disruption", icon: ChevronsUp, color: "#f87171" },
  { value: "medium", label: "Medium", desc: "Needs attention but not urgent",         icon: ChevronUp,  color: "#fbbf24" },
  { value: "low",    label: "Low",    desc: "Minor issue, can be scheduled",          icon: Minus,      color: "#4ade80" },
];

// ── Agent Notifications Tab ───────────────────────────────────────────────
function AgentTab() {
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(false);
  const [tick,    setTick]    = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(false);
    fetch("http://127.0.0.1:8000/api/ai/student-alerts/", {
      headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
    })
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d  => { setAlerts(d.alerts || []); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [tick]);

  const severityLabel = {
    danger: "High Priority",
    warning: "Medium Priority",
    info: "Info",
  };

  return (
    <div className="sd-agent-page">
      <div className="sd-agent-header">
        <div className="sd-agent-header__left">
          <div className="sd-agent-icon">
            <Sparkles size={16} />
          </div>
          <div>
            <h2 className="sd-agent-title">Agent Notifications</h2>
            <p className="sd-agent-sub">AI-generated from live campus reports</p>
          </div>
          <span className="sd-ai-pill">AI</span>
        </div>
        <button className="sd-refresh-btn" onClick={() => setTick(t => t + 1)}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <div className="sd-agent-body">
        {loading && (
          <div className="sd-center-state">
            <div className="sd-spinner" />
            <span>Analysing campus reports…</span>
          </div>
        )}

        {!loading && error && (
          <div className="sd-center-state">
            <AlertTriangle size={28} strokeWidth={1.5} style={{ color: "#f87171" }} />
            <span style={{ color: "#fca5a5" }}>Could not load alerts. Check backend connection.</span>
            <button className="sd-refresh-btn" onClick={() => setTick(t => t + 1)}>
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        )}

        {!loading && !error && alerts.length === 0 && (
          <div className="sd-center-state">
            <CheckCircle2 size={32} strokeWidth={1.5} style={{ color: "#4ade80" }} />
            <span style={{ fontWeight: 600, color: "#f0f0ff" }}>All Clear</span>
            <span>No active safety alerts. Campus is running normally.</span>
          </div>
        )}

        {!loading && !error && alerts.length > 0 && (
          <>
            <div className="sd-agent-count">
              {alerts.length} active alert{alerts.length !== 1 ? "s" : ""}
            </div>
            <div className="sd-notif-list">
              {alerts.map((alert, i) => {
                const s = SEVERITY_STYLE[alert.severity] || SEVERITY_STYLE.info;
                return (
                  <div key={i} className="sd-notif-item"
                    style={{
                      background: s.bg,
                      borderLeft: `3px solid ${s.accent}`,
                      animationDelay: `${i * 0.06}s`,
                    }}>
                    <div className="sd-notif-item__top">
                      <span className="sd-notif-severity"
                        style={{ color: s.accent, background: `${s.accent}15`, border: `1px solid ${s.accent}30` }}>
                        {severityLabel[alert.severity] || "Info"}
                      </span>
                      <span className="sd-notif-time">
                        {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="sd-notif-msg" style={{ color: s.color }}>
                      {alert.message}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="sd-agent-footer">
              Last updated at {new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
              &nbsp;· {alerts.length} insight{alerts.length !== 1 ? "s" : ""}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Student Dashboard ────────────────────────────────────────────────
export default function Student() {
  const [reports,      setReports]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [showModal,    setShowModal]    = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab,    setActiveTab]    = useState("dashboard");
  const [user,         setUser]         = useState(null);

  useEffect(() => { fetchReports(); fetchUser(); }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/auth/profile/", {
        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
      });
      if (res.ok) setUser(await res.json());
    } catch {}
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/reports/", {
        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
      });
      if (res.ok) setReports(await res.json());
      else setError("Failed to load reports.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: "Total",       value: reports.length,                                         key: "all",         color: "#a78bfa" },
    { label: "Pending",     value: reports.filter(r => r.status === "pending").length,     key: "pending",     color: "#fbbf24" },
    { label: "In Progress", value: reports.filter(r => r.status === "in_progress").length, key: "in_progress", color: "#60a5fa" },
    { label: "Resolved",    value: reports.filter(r => r.status === "resolved").length,    key: "resolved",    color: "#4ade80" },
  ];

  const filtered = filterStatus === "all"
    ? reports
    : reports.filter(r => r.status === filterStatus);

  const initials = user?.full_name
    ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "ST";

  const NAV = [
    { key: "dashboard", icon: LayoutDashboard, label: "Dashboard"            },
    { key: "agent",     icon: Sparkles,        label: "Agent Notifications", ai: true },
    { key: "notifs",    icon: Bell,            label: "Notifications"        },
    { key: "map",       icon: MapIcon,         label: "View Map",            external: true },
    { key: "profile",   icon: User,            label: "Profile"              },
  ];

  const PAGE_TITLES = {
    dashboard: "Dashboard",
    agent:     "Agent Notifications",
    notifs:    "Notifications",
    profile:   "Profile",
  };

  return (
    <div className="sd-root">

      {/* ── Sidebar ── */}
      <aside className="sd-sidebar">
        <div className="sd-sidebar__brand">
          <span className="sd-logo-icon"><MapPin size={16} strokeWidth={2.5} /></span>
          <span className="sd-brand-name">Geo<span>Campus</span></span>
        </div>

        <nav className="sd-nav">
          {NAV.map(t => {
            const Icon = t.icon;
            return (
              <div key={t.key}
                className={`sd-nav-item ${activeTab === t.key ? "sd-nav-item--active" : ""} ${t.ai ? "sd-nav-item--ai" : ""} ${t.external ? "sd-nav-item--map" : ""}`}
                onClick={() => {
                  if (t.external) window.location.href = "/map";
                  else setActiveTab(t.key);
                }}
              >
                <Icon size={16} strokeWidth={1.8} />
                {t.label}
                {t.ai && <span className="sd-nav-ai-badge">AI</span>}
                {t.external && <ChevronRight size={12} className="sd-nav-external-icon" />}
              </div>
            );
          })}
        </nav>

        <div className="sd-sidebar__footer">
          <div className="sd-user-chip">
            <div className="sd-avatar">{initials}</div>
            <div className="sd-user-info">
              <div className="sd-user-name">{user?.full_name || "Student"}</div>
              <div className="sd-user-role">Student</div>
            </div>
          </div>
          <button className="sd-logout-btn"
            onClick={() => { localStorage.clear(); window.location.href = "/login"; }}>
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="sd-main">

        {/* Topbar */}
        <div className="sd-topbar">
          <div>
            <h1 className="sd-topbar__title">{PAGE_TITLES[activeTab]}</h1>
            <p className="sd-topbar__sub">
              Welcome back, {user?.full_name?.split(" ")[0] || "Student"}
            </p>
          </div>
          {activeTab === "dashboard" && (
            <button className="sd-create-btn" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              New Report
            </button>
          )}
        </div>

        {/* ══ DASHBOARD ══ */}
        {activeTab === "dashboard" && (
          <>
            <div className="sd-stats">
              {stats.map((s, i) => (
                <div key={i}
                  className={`sd-stat-card ${filterStatus === s.key ? "sd-stat-card--active" : ""}`}
                  onClick={() => setFilterStatus(s.key)}
                  style={{ animationDelay: `${i * 0.08}s`, "--stat-color": s.color }}
                >
                  <div className="sd-stat-card__val" style={{ color: s.color }}>{s.value}</div>
                  <div className="sd-stat-card__label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="sd-panel">
              <div className="sd-panel__head">
                <h2 className="sd-panel__title">
                  {filterStatus === "all" ? "All Reports" : `${STATUS_LABELS[filterStatus]} Reports`}
                </h2>
                <div className="sd-filter-tabs">
                  {["all", "pending", "in_progress", "resolved"].map(f => (
                    <button key={f}
                      className={`sd-filter-tab ${filterStatus === f ? "active" : ""}`}
                      onClick={() => setFilterStatus(f)}
                    >
                      {f === "all" ? "All" : STATUS_LABELS[f]}
                    </button>
                  ))}
                </div>
              </div>

              {loading && (
                <div className="sd-empty">
                  <div className="sd-spinner" />
                  <p>Loading reports…</p>
                </div>
              )}
              {!loading && error && (
                <div className="sd-empty">
                  <AlertTriangle size={24} style={{ color: "#f87171" }} />
                  <p style={{ color: "#fca5a5" }}>{error}</p>
                  <button className="sd-create-btn" style={{ marginTop: "0.5rem" }} onClick={fetchReports}>
                    Retry
                  </button>
                </div>
              )}
              {!loading && !error && filtered.length === 0 && (
                <div className="sd-empty">
                  <FileText size={30} strokeWidth={1.3} style={{ color: "var(--muted)" }} />
                  <p>No {filterStatus !== "all" ? STATUS_LABELS[filterStatus].toLowerCase() + " " : ""}reports yet.</p>
                  <button className="sd-create-btn" style={{ marginTop: "0.5rem" }} onClick={() => setShowModal(true)}>
                    <Plus size={15} /> Submit your first report
                  </button>
                </div>
              )}
              {!loading && !error && filtered.length > 0 && (
                <div className="sd-report-list">
                  {filtered.map((r, i) => {
                    const s = STATUS_COLORS[r.status] || STATUS_COLORS.pending;
                    const Icon = CATEGORY_ICONS[r.category] || FileText;
                    return (
                      <div key={r.id || i} className="sd-report-item">
                        <div className="sd-report-item__icon">
                          <Icon size={17} strokeWidth={1.8} />
                        </div>
                        <div className="sd-report-item__body">
                          <div className="sd-report-item__title">{r.title}</div>
                          <div className="sd-report-item__meta">
                            {r.category && <span className="sd-report-item__cat">{r.category}</span>}
                            <span>
                              {new Date(r.created_at).toLocaleDateString("en-GB", {
                                day: "numeric", month: "short", year: "numeric",
                              })}
                            </span>
                            {r.assigned_to && <span>Assigned to staff</span>}
                          </div>
                        </div>
                        <span className="sd-badge"
                          style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>
                          {STATUS_LABELS[r.status] || r.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* ══ AGENT NOTIFICATIONS ══ */}
        {activeTab === "agent" && <AgentTab />}

        {/* ══ NOTIFICATIONS ══ */}
        {activeTab === "notifs" && (
          <div className="sd-panel">
            <div className="sd-panel__head">
              <h2 className="sd-panel__title">Notifications</h2>
            </div>
            <div className="sd-empty">
              <Bell size={28} strokeWidth={1.3} style={{ color: "var(--muted)" }} />
              <p>No notifications yet.</p>
            </div>
          </div>
        )}

        {/* ══ PROFILE ══ */}
        {activeTab === "profile" && (
          <div className="sd-panel" style={{ maxWidth: 460 }}>
            <div className="sd-panel__head">
              <h2 className="sd-panel__title">Profile</h2>
            </div>
            <div className="sd-profile-body">
              <div className="sd-profile-row"><span>Full Name</span><b>{user?.full_name || "—"}</b></div>
              <div className="sd-profile-row"><span>Email</span><b>{user?.email || "—"}</b></div>
              <div className="sd-profile-row">
                <span>Role</span>
                <b style={{ textTransform: "capitalize" }}>{user?.role || "student"}</b>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ── Create Report Modal ── */}
      {showModal && (
        <CreateReportModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); fetchReports(); }}
        />
      )}
    </div>
  );
}

// ── Create Report Modal ───────────────────────────────────────────────────
function CreateReportModal({ onClose, onCreated }) {
  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [category,    setCategory]    = useState("");
  const [priority,    setPriority]    = useState("medium");
  const [latitude,    setLatitude]    = useState("");
  const [longitude,   setLongitude]   = useState("");
  const [image,       setImage]       = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");

  const getLocation = () => {
    if (!navigator.geolocation) return setError("Geolocation not supported.");
    navigator.geolocation.getCurrentPosition(
      pos => { setLatitude(pos.coords.latitude); setLongitude(pos.coords.longitude); },
      ()   => setError("Could not get location. Enter coordinates manually.")
    );
  };

  const submit = async () => {
    if (!title.trim())           return setError("Title is required.");
    if (!description.trim())     return setError("Description is required.");
    if (!latitude || !longitude) return setError("Location is required.");
    setLoading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("title",       title);
      fd.append("description", description);
      fd.append("latitude",    latitude);
      fd.append("longitude",   longitude);
      fd.append("priority",    priority);
      if (category) fd.append("category", category);
      if (image)    fd.append("image", image);

      const res = await fetch("http://127.0.0.1:8000/api/reports/", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("access")}` },
        body: fd,
      });
      if (!res.ok) {
        const data = await res.json();
        return setError(data.detail || "Failed to submit report.");
      }
      onCreated();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sd-overlay" onClick={onClose}>
      <div className="sd-modal" onClick={e => e.stopPropagation()}>
        <div className="sd-modal__head">
          <h2 className="sd-modal__title">New Report</h2>
          <button className="sd-modal__close" onClick={onClose}><X size={18} /></button>
        </div>
        {error && (
          <div className="sd-modal__error">
            <AlertTriangle size={14} />
            {error}
          </div>
        )}
        <div className="sd-modal__body">
          <div className="sd-field">
            <label className="sd-label">Title *</label>
            <input className="sd-input" type="text" placeholder="e.g. Broken pipe in Science Block"
              value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="sd-field">
            <label className="sd-label">Category</label>
            <select className="sd-input" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Auto-detect from description</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="security">Security</option>
              <option value="drainage">Drainage</option>
              <option value="fire">Fire</option>
              <option value="network">Network</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* ── Priority picker ── */}
          <div className="sd-field">
            <label className="sd-label">Priority *</label>
            <div className="sd-priority-row">
              {PRIORITY_OPTIONS.map(opt => {
                const Icon   = opt.icon;
                const active = priority === opt.value;
                return (
                  <button key={opt.value} type="button"
                    className={`sd-priority-btn ${active ? "sd-priority-btn--on" : ""}`}
                    style={active ? {
                      borderColor: opt.color,
                      background:  `${opt.color}14`,
                      color:        opt.color,
                    } : {}}
                    onClick={() => setPriority(opt.value)}
                  >
                    <span className="sd-priority-icon"
                      style={active ? { background: `${opt.color}20`, color: opt.color } : {}}>
                      <Icon size={13} strokeWidth={2.2} />
                    </span>
                    <span className="sd-priority-label">{opt.label}</span>
                    <span className="sd-priority-desc">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sd-field">
            <label className="sd-label">Description *</label>
            <textarea className="sd-input sd-textarea"
              placeholder="Describe the issue in detail — what, where, when…"
              value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="sd-field">
            <label className="sd-label">Location *</label>
            <div className="sd-location-row">
              <input className="sd-input" type="number" placeholder="Latitude"
                value={latitude} onChange={e => setLatitude(e.target.value)} />
              <input className="sd-input" type="number" placeholder="Longitude"
                value={longitude} onChange={e => setLongitude(e.target.value)} />
              <button className="sd-locate-btn" onClick={getLocation} title="Use my location">
                <LocateFixed size={16} />
              </button>
            </div>
            {latitude && longitude && (
              <span className="sd-location-ok">
                Location set ({parseFloat(latitude).toFixed(4)}, {parseFloat(longitude).toFixed(4)})
              </span>
            )}
          </div>
          <div className="sd-field">
            <label className="sd-label">Image (optional)</label>
            <input className="sd-input" type="file" accept="image/*"
              onChange={e => setImage(e.target.files[0])} />
          </div>
        </div>
        <div className="sd-modal__foot">
          <button className="sd-cancel-btn" onClick={onClose}>Cancel</button>
          <button className="sd-submit-btn" onClick={submit} disabled={loading}>
            {loading ? <><Loader2 size={15} className="sd-spin" /> Submitting…</> : "Submit Report"}
          </button>
        </div>
      </div>
    </div>
  );
}