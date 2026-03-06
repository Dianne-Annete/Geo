import { useState } from "react";
import "./Page.css";
export const FILTERS = ["All", "New", "In Progress", "Flagged", "Resolved"];

const ISSUES = [
  { id:1,  name:"Blocked Drainage",         cat:"Plumbing",     loc:"Parking Lot B",     rep:"amira@student.uni.ac.ke",  date:"Today 09:14",  sev:"sev-high", status:"badge-new",      statusLabel:"New",       desc:"Water is backing up near the entrance to Parking Lot B. The drain cover is completely submerged." },
  { id:2,  name:"Broken Street Light",       cat:"Electrical",   loc:"Parking Lot 3",     rep:"john@student.uni.ac.ke",   date:"Today 08:30",  sev:"sev-med",  status:"badge-progress", statusLabel:"In Progress",desc:"The lamp post at the north end of Parking Lot 3 has been out for three days." },
  { id:3,  name:"Graffiti on Library Wall",  cat:"Structural",   loc:"Main Library",      rep:"test@student.uni.ac.ke",   date:"Yesterday",    sev:"sev-low",  status:"badge-flagged",  statusLabel:"Flagged",   desc:"Someone spray-painted on the south-facing wall. Possibly just trolling, same content reported before." },
  { id:4,  name:"Leaking Tap – Engineering", cat:"Plumbing",     loc:"Engineering GF",    rep:"amira@student.uni.ac.ke",  date:"Yesterday",    sev:"sev-med",  status:"badge-progress", statusLabel:"In Progress",desc:"Tap in the ground floor washroom has been dripping for a week." },
  { id:5,  name:"Cracked Pavement",          cat:"Structural",   loc:"Gate 1 Approach",   rep:"peter@student.uni.ac.ke",  date:"2 days ago",   sev:"sev-low",  status:"badge-resolved", statusLabel:"Resolved",  desc:"Large crack forming on the pavement near the main gate." },
  { id:6,  name:"Suspicious Activity",       cat:"Security",     loc:"Block C",           rep:"test@student.uni.ac.ke",   date:"3 days ago",   sev:"sev-high", status:"badge-flagged",  statusLabel:"Flagged",   desc:"Third report from same user this week, each from a different block. Content seems fabricated." },
];

const INIT_USERS = [
  { email:"test@student.uni.ac.ke",  strikes:2, blocked:false },
  { email:"john@student.uni.ac.ke",  strikes:1, blocked:false },
  { email:"peter@student.uni.ac.ke", strikes:0, blocked:false },
  { email:"amira@student.uni.ac.ke", strikes:0, blocked:false },
];

const MOCK_FEEDBACK = [
  { id:1, issue:"Cracked Pavement",         reporter:"peter@student.uni.ac.ke", rating:4, comment:"Fixed quickly, thanks! Could be smoother next time.", date:"2 days ago" },
  { id:2, issue:"Flickering Corridor Light", reporter:"amira@student.uni.ac.ke", rating:5, comment:"Excellent response time, very satisfied.", date:"3 days ago" },
  { id:3, issue:"Blocked Drainage",          reporter:"john@student.uni.ac.ke",  rating:3, comment:"Took a while but eventually resolved.", date:"4 days ago" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch]       = useState("");
  const [issues, setIssues]       = useState(ISSUES);
  const [users, setUsers]         = useState(INIT_USERS);
  const [selected, setSelected]   = useState(null);
  const [navTab, setNavTab]       = useState("reports");

  const filtered = issues.filter(iss => {
    const matchFilter = activeTab === "All" || iss.statusLabel === activeTab;
    const matchSearch = iss.name.toLowerCase().includes(search.toLowerCase()) || iss.rep.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const flag    = (id) => setIssues(prev => prev.map(i => i.id===id ? {...i, status:"badge-flagged", statusLabel:"Flagged"} : i));
  const resolve = (id) => setIssues(prev => prev.map(i => i.id===id ? {...i, status:"badge-resolved", statusLabel:"Resolved"} : i));
  const assign  = (id) => setIssues(prev => prev.map(i => i.id===id ? {...i, status:"badge-progress", statusLabel:"In Progress"} : i));

  const addStrike = (email) => {
    setUsers(prev => prev.map(u => {
      if(u.email !== email) return u;
      const strikes = u.strikes + 1;
      const blocked = strikes >= 3;
      return {...u, strikes, blocked};
    }));
  };

  const blockUser = (email) => setUsers(prev => prev.map(u => u.email===email ? {...u, blocked:true} : u));
  const unblock   = (email) => setUsers(prev => prev.map(u => u.email===email ? {...u, blocked:false, strikes:0} : u));

  const flagged = issues.filter(i => i.statusLabel === "Flagged").length;
  const newCount = issues.filter(i => i.statusLabel === "New").length;
  const resolved = issues.filter(i => i.statusLabel === "Resolved").length;
  const inProg   = issues.filter(i => i.statusLabel === "In Progress").length;
  const blocked  = users.filter(u => u.blocked).length;

  return (
    <>
<div className="ad-wrap">
        {/* Sidebar */}
        <aside className="ad-sidebar">
          <div className="ad-logo">
            <div className="ad-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/></svg>
            </div>
            <span className="ad-logo-text">Geo<span>Campus</span></span>
          </div>
          <span className="ad-nav-label">Admin</span>
          {[
            { id:"dashboard", label:"Dashboard",    icon:"📊" },
            { id:"home",      label:"Back to Hub",  icon:"🏠" },
          ].map(n=>(
            <div key={n.id} className={`ad-nav-item${navTab === n.id ? " active" : ""}`} onClick={() => setNavTab(n.id)}>
              <span style={{ fontSize: "1rem", width: "20px", textAlign: "center" }}>{n.icon}</span>{n.label}
            </div>
          ))}
          {[
          ].map(n=>(
            <div key={n.id} className={`ad-nav-item${navTab===n.id?" active":""}`} onClick={()=>setNavTab(n.id)}>
              <span style={{fontSize:"1rem",width:"20px",textAlign:"center"}}>{n.icon}</span>{n.label}
            </div>
          ))}
          <div className="ad-sidebar-bottom">
            <div className="ad-user">
              <div className="ad-avatar">JM</div>
              <div>
                <div className="ad-user-name">James Mwangi</div>
                <div className="ad-user-role">Administrator</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="ad-main">
          <><div className="ad-topbar">
            <span className="ad-topbar-title">Admin Dashboard</span>
            <div className="ad-topbar-right">
              {flagged > 0 && <div className="ad-badge-pill">⚠️ {flagged} Flagged</div>}
              {newCount > 0 && <div className="ad-badge-pill" style={{ background: "rgba(99,102,241,.15)", color: "#818CF8", borderColor: "rgba(99,102,241,.25)" }}>🔔 {newCount} New</div>}
            </div>
          </div><div className="ad-content">
              {/* Stats */}
              <div className="ad-stats">
                <div className="ad-stat"><div className="ad-stat-label">Total Reports</div><div className="ad-stat-value" style={{ color: "var(--white)" }}>{issues.length}</div></div>
                <div className="ad-stat"><div className="ad-stat-label">New</div><div className="ad-stat-value" style={{ color: "#818CF8" }}>{newCount}</div></div>
                <div className="ad-stat"><div className="ad-stat-label">In Progress</div><div className="ad-stat-value" style={{ color: "var(--teal-light)" }}>{inProg}</div></div>
                <div className="ad-stat"><div className="ad-stat-label">Flagged</div><div className="ad-stat-value" style={{ color: "var(--red)" }}>{flagged}</div></div>
                <div className="ad-stat"><div className="ad-stat-label">Blocked Users</div><div className="ad-stat-value" style={{ color: "var(--amber)" }}>{blocked}</div></div>
              </div>

              {/* Reports section */}
              <div style={{ marginBottom: ".6rem", fontFamily: "var(--font-d)", fontWeight: 700, fontSize: "1rem" }}>Reports</div>

              {/* Filters */}
              <div className="ad-filter-row">
                <div className="ad-filter-tabs">
                  {FILTERS.map(f => (
                    <button key={f} className={`ad-filter-tab${activeTab === f ? " active" : ""}`} onClick={() => setActiveTab(f)}>{f}</button>
                  ))}
                </div>
                <input className="ad-search" placeholder="🔍  Search by issue or email…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>

              {/* Table */}
              <div className="ad-cols">
                <div>
                  <div className="ad-table-card">
                    <div className="ad-table-header">
                      <div />
                      <div>Issue</div>
                      <div>Reported By</div>
                      <div>Date</div>
                      <div>Status</div>
                      <div>Actions</div>
                    </div>
                    {filtered.map(iss => (
                      <div key={iss.id} className="ad-table-row" onClick={() => setSelected(iss)}>
                        <div className={`ad-sev ${iss.sev}`} />
                        <div>
                          <div className="ad-issue-name">{iss.name}</div>
                          <div className="ad-issue-sub">📍 {iss.loc} · {iss.cat}</div>
                        </div>
                        <div className="ad-cell-text">{iss.rep}</div>
                        <div className="ad-cell-text">{iss.date}</div>
                        <span className={`ad-badge ${iss.status}`}>{iss.statusLabel}</span>
                        <div className="ad-actions" onClick={e => e.stopPropagation()}>
                          <button className="ad-btn-sm ad-btn-assign" onClick={() => assign(iss.id)}>Assign</button>
                          <button className="ad-btn-sm ad-btn-flag" onClick={() => flag(iss.id)}>Flag</button>
                          <button className="ad-btn-sm ad-btn-resolve" onClick={() => resolve(iss.id)}>✓</button>
                        </div>
                      </div>
                    ))}
                    {filtered.length === 0 && (
                      <div style={{ padding: "2rem", textAlign: "center", color: "var(--muted)" }}>No reports match this filter.</div>
                    )}
                  </div>
                </div>

                {/* Troll / Strike Management */}
                <div className="ad-card">
                  <div className="ad-card-hdr">
                    <span className="ad-card-title">🚨 Strike System</span>
                  </div>
                  <div style={{ padding: ".4rem 0" }}>
                    {users.map(u => (
                      <div key={u.email} className="strike-row">
                        <div style={{ flex: 1 }}>
                          <div className="strike-email">{u.email.split("@")[0]}</div>
                          <div style={{ fontSize: ".7rem", color: "var(--muted)" }}>Strikes: {u.strikes}/3</div>
                        </div>
                        <div className="strike-dots">
                          {[0, 1, 2].map(i => (
                            <div key={i} className={`strike-dot ${i < u.strikes ? "dot-active" : "dot-empty"}`} />
                          ))}
                        </div>
                        {u.blocked ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-end" }}>
                            <span className="blocked-tag">Blocked</span>
                            <button className="strike-btn" style={{ fontSize: ".68rem", background: "rgba(224,64,251,.1)", color: "var(--mint)", borderColor: "rgba(224,64,251,.25)" }} onClick={() => unblock(u.email)}>Unblock</button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: "4px" }}>
                            <button className="strike-btn strike-btn-warn" onClick={() => addStrike(u.email)}>+Strike</button>
                            <button className="strike-btn strike-btn-block" onClick={() => blockUser(u.email)}>Block</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div style={{ padding: "1rem 1.3rem", borderTop: "1px solid var(--border)", fontSize: ".75rem", color: "var(--muted)" }}>
                    ℹ️ 3 strikes = automatic block on submission. Admins can unblock at any time.
                  </div>
                </div>
              </div>

              {/* ── STUDENT FEEDBACK PANEL ── */}
              <div className="fb-section">
                <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: "1rem", marginBottom: ".8rem" }}>💬 Student Feedback on Resolved Issues</div>
                <div className="ad-card">
                  <div className="ad-card-hdr">
                    <span className="ad-card-title">Submitted Reviews</span>
                    <span style={{ fontSize: ".75rem", color: "var(--muted)" }}>{MOCK_FEEDBACK.length} reviews</span>
                  </div>
                  {MOCK_FEEDBACK.length === 0 ? (
                    <div className="fb-empty">No feedback submitted yet.</div>
                  ) : MOCK_FEEDBACK.map(fb => (
                    <div key={fb.id} className="fb-row">
                      <div style={{ flex: 1 }}>
                        <div className="fb-issue-name">{fb.issue}</div>
                        <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>{fb.reporter} · {fb.date}</div>
                        {fb.comment && <div className="fb-comment">"{fb.comment}"</div>}
                      </div>
                      <div>
                        <div className="fb-stars">{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</div>
                        <div style={{ fontSize: ".7rem", color: "var(--muted)", textAlign: "right" }}>{fb.rating}/5</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div></>
        </main>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="ad-overlay" onClick={e=>e.target===e.currentTarget&&setSelected(null)}>
          <div className="ad-modal">
            <div className="ad-modal-title">Report Details #{selected.id}</div>
            <div className="ad-detail-grid">
              <div className="ad-detail-item"><label>Issue</label><p>{selected.name}</p></div>
              <div className="ad-detail-item"><label>Category</label><p>{selected.cat}</p></div>
              <div className="ad-detail-item"><label>Location</label><p>{selected.loc}</p></div>
              <div className="ad-detail-item"><label>Reported by</label><p>{selected.rep}</p></div>
              <div className="ad-detail-item"><label>Date</label><p>{selected.date}</p></div>
              <div className="ad-detail-item">
                <label>Status</label>
                <span className={`ad-badge ${selected.status}`}>{selected.statusLabel}</span>
              </div>
            </div>
            <div className="ad-detail-desc">
              <label>Description</label>
              <p>{selected.desc}</p>
            </div>
            <div className="ad-modal-footer">
              <button className="ad-mf-btn mf-assign" onClick={()=>{assign(selected.id);setSelected(null)}}>Assign to Maintenance</button>
              <button className="ad-mf-btn mf-flag"   onClick={()=>{flag(selected.id);addStrike(selected.rep);setSelected(null)}}>Flag + Strike</button>
              <button className="ad-mf-btn mf-resolve" onClick={()=>{resolve(selected.id);setSelected(null)}}>Mark Resolved</button>
              <button className="ad-mf-btn mf-close"  onClick={()=>setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}