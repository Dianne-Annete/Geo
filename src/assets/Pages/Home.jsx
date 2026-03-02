
import { useState, useEffect, useRef } from "react";
import "./Home.css";

/* ─── Inline SVG Icons ──────────────────────────────────────────────────── */
const IconPin = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/>
  </svg>
);
const IconChart = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 7.97-4-4L2 17z"/>
  </svg>
);
const IconShield = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
  </svg>
);
const IconRoute = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 15.6c-1.9 0-3.6 1.1-4.4 2.7L11 15.6C11.5 14.5 12 13 12 12c0-1-.5-2.5-1-3.6L12.6 5C13.5 6.6 15.2 7.7 17 7.7c2.6 0 4.7-2.1 4.7-4.7S19.6-1.7 17-1.7 12.3.4 12.3 3c0 .8.2 1.6.6 2.3L11.3 8.7C10.5 7.1 8.8 6 7 6 4.4 6 2.3 8.1 2.3 10.7S4.4 15.3 7 15.3c1.8 0 3.5-1.1 4.3-2.7L13 15.3c-.5 1.1-1 2.6-1 3.7 0 2.6 2.1 4.7 4.7 4.7s4.7-2.1 4.7-4.7S19.6 14.3 17 14.3v1.3z"/>
  </svg>
);
const IconLeaf = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-8 2z"/>
  </svg>
);
const IconUsers = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
  </svg>
);
const IconTrend = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/>
  </svg>
);
const IconBolt = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 2v11h3v9l7-12h-4l4-8z"/>
  </svg>
);
const IconArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
  </svg>
);
const IconPlay = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z"/>
  </svg>
);
const IconMapBig = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/>
  </svg>
);

/* ─── useIntersectionObserver hook ─────────────────────────────────────── */
function useAnimateIn(threshold = 0.15) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("visible"); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return ref;
}

/* ─── AnimateIn wrapper ─────────────────────────────────────────────────── */
function FadeUp({ children, delay = 0, className = "" }) {
  const ref = useAnimateIn();
  return (
    <div
      ref={ref}
      className={`anim-fade-up ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── Navbar ────────────────────────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
      <div className="nav-inner">
        <div className="nav-brand">
          <div className="nav-logo-icon"><IconMapBig /></div>
          <span className="nav-logo-text">Geo<span>Campus</span></span>
        </div>
        <ul className="nav-links">
          {["Features", "How It Works", "Impact", "About"].map(link => (
            <li key={link}>
              <a href={`#${link.toLowerCase().replace(/ /g, "-")}`} className="nav-link">{link}</a>
            </li>
          ))}
        </ul>
        <div className="nav-actions">
          <button className="btn-ghost" onClick={() => window.location.href = "/login"}>Sign In</button>
          <button className="btn-primary" onClick={() => window.location.href = "/login"}>Get Started</button>
        </div>
        <button className="nav-mobile-toggle" aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}

/* ─── Hero Mockup ───────────────────────────────────────────────────────── */
function HeroMockup() {
  const issues = [
    { sev: "sev-high",   name: "Drainage Blockage",  loc: "Block A – East Wing",  badge: "badge-new",      badgeLabel: "New" },
    { sev: "sev-med",    name: "Broken Street Light", loc: "Parking Lot 3",        badge: "badge-progress", badgeLabel: "In Progress" },
    { sev: "sev-low",    name: "Leaking Tap",         loc: "Science Lab – Floor 2",badge: "badge-resolved", badgeLabel: "Resolved" },
  ];

  return (
    <div className="hero-mockup">
      {/* Window chrome */}
      <div className="mockup-header">
        <div className="mockup-dots">
          <span className="mockup-dot" />
          <span className="mockup-dot" />
          <span className="mockup-dot" />
        </div>
        <span className="mockup-title">GeoCampus — Live Map</span>
        <div className="mockup-status">
          <span className="mockup-status-dot" />
          Live
        </div>
      </div>

      {/* Fake map */}
      <div className="mockup-map">
        {/* Roads */}
        <div className="map-road" style={{ top: "40%", left: 0, right: 0, height: "3px" }} />
        <div className="map-road" style={{ top: 0, bottom: 0, left: "35%", width: "3px" }} />
        <div className="map-road" style={{ top: 0, bottom: 0, left: "65%", width: "2px" }} />
        <div className="map-road" style={{ top: "70%", left: 0, right: 0, height: "2px" }} />

        {/* Heatmap blobs */}
        <div className="map-heatmap" style={{ width: 120, height: 120, background: "rgba(239,68,68,0.6)", top: "10%", left: "20%" }} />
        <div className="map-heatmap" style={{ width: 80, height: 80, background: "rgba(245,158,11,0.5)", top: "55%", left: "58%" }} />

        {/* Pins */}
        <div className="map-pin pin-urgent"   style={{ top: "12%", left: "22%" }}>
          <div className="pin-marker pin-urgent"><span>⚠</span></div>
        </div>
        <div className="map-pin pin-moderate" style={{ top: "50%", left: "60%" }}>
          <div className="pin-marker pin-moderate"><span>💡</span></div>
        </div>
        <div className="map-pin pin-low"      style={{ top: "25%", left: "75%" }}>
          <div className="pin-marker pin-low"><span>💧</span></div>
        </div>
        <div className="map-pin pin-moderate" style={{ top: "68%", left: "28%" }}>
          <div className="pin-marker pin-moderate"><span>🔧</span></div>
        </div>
      </div>

      {/* Stats row */}
      <div className="mockup-stats-row">
        <div className="mockup-stat">
          <div className="mockup-stat-value">24</div>
          <div className="mockup-stat-label">Active Issues</div>
        </div>
        <div className="mockup-stat">
          <div className="mockup-stat-value">87%</div>
          <div className="mockup-stat-label">Resolved This Week</div>
        </div>
        <div className="mockup-stat">
          <div className="mockup-stat-value">2.4h</div>
          <div className="mockup-stat-label">Avg. Response</div>
        </div>
      </div>

      {/* Issue list */}
      <div className="mockup-issue-list">
        {issues.map((iss, i) => (
          <div key={i} className="mockup-issue">
            <span className={`issue-severity ${iss.sev}`} />
            <div className="issue-info">
              <div className="issue-name">{iss.name}</div>
              <div className="issue-location">{iss.loc}</div>
            </div>
            <span className={`issue-badge ${iss.badge}`}>{iss.badgeLabel}</span>
          </div>
        ))}
      </div>

      {/* Floating tag */}
      <div className="hero-float-tag">
        <div className="float-tag-icon">📍</div>
        <div className="float-tag-text">
          <strong>+3 Reports</strong>
          Just now · Block C
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────── */
export default function Home() {
  const [activeRole, setActiveRole] = useState("Student");

  const stats = [
    { value: "95%",   label: "Issue Resolution Rate" },
    { value: "2.4h",  label: "Average Response Time" },
    { value: "10K+",  label: "Reports Processed" },
    { value: "40%",   label: "Reduction in Costs" },
  ];

  const roles = ["Student", "Admin", "Maintenance", "Security"];

  const roleSteps = {
    Student: [
      { icon: "📱", title: "Open the App", desc: "Access GeoCampus on web or mobile, from anywhere on campus." },
      { icon: "📍", title: "Pin the Issue", desc: "Tap the exact location on the live map and add a photo and category." },
      { icon: "🔔", title: "Track Progress", desc: "Receive real-time status updates as your report moves from verified to resolved." },
    ],
    Admin: [
      { icon: "🗺️", title: "View All Reports", desc: "Monitor every active issue on the live campus map, filtered by severity or zone." },
      { icon: "✅", title: "Verify & Assign", desc: "Review incoming reports, confirm their validity, and assign them to the right team." },
      { icon: "📊", title: "Analyse Trends", desc: "Use the dashboard to spot hotspots, track KPIs, and generate performance reports." },
    ],
    Maintenance: [
      { icon: "📋", title: "View Assigned Tasks", desc: "See your prioritized work queue, sorted by urgency and proximity." },
      { icon: "🚗", title: "Optimized Route", desc: "Get a route that covers all your tasks in the most efficient order possible." },
      { icon: "✔️", title: "Update Status", desc: "Mark issues as in-progress or resolved directly from your device." },
    ],
    Security: [
      { icon: "🚨", title: "Receive Alerts", desc: "Get instant notifications when security incidents are reported in your zone." },
      { icon: "🔍", title: "Investigate Reports", desc: "View geotagged photos and descriptions of flagged suspicious activities." },
      { icon: "🛡️", title: "Identify Risk Zones", desc: "Use heatmap data to spot high-frequency incident areas and plan patrols." },
    ],
  };

  const features = [
    {
      icon: <IconPin size={22} />,
      title: "Map-Based Reporting",
      desc: "Pin the exact location of any issue on a live digital map with photos, descriptions, and category tags.",
      color: "#028090",
      bg: "rgba(2,128,144,0.12)",
    },
    {
      icon: <IconChart size={22} />,
      title: "Heatmap & Hotspot Analysis",
      desc: "Identify recurring problem areas with heatmap overlays to support long-term infrastructure planning.",
      color: "#02C39A",
      bg: "rgba(2,195,154,0.1)",
    },
    {
      icon: <IconBolt size={22} />,
      title: "Smart Prioritization",
      desc: "AI-assisted ranking of issues by severity, frequency, and location importance so critical problems are never missed.",
      color: "#F59E0B",
      bg: "rgba(245,158,11,0.1)",
    },
    {
      icon: <IconRoute size={22} />,
      title: "Route Optimization",
      desc: "Generate the most efficient maintenance routes, saving time, fuel, and resources on every shift.",
      color: "#6366F1",
      bg: "rgba(99,102,241,0.1)",
    },
    {
      icon: <IconShield size={22} />,
      title: "Security Reporting",
      desc: "Flag unsafe areas, suspicious activity, and security threats. Identify high-risk zones through incident mapping.",
      color: "#EF4444",
      bg: "rgba(239,68,68,0.1)",
    },
    {
      icon: <IconTrend size={22} />,
      title: "Status Tracking",
      desc: "Full transparency from report to resolution: Reported → Verified → In Progress → Resolved with timestamps.",
      color: "#02A5B5",
      bg: "rgba(2,165,181,0.1)",
    },
  ];

  const priorityItems = [
    { name: "Drainage Blockage — Block A", score: "9.2", width: 92 },
    { name: "Broken Lighting — Parking 3", score: "7.8", width: 78 },
    { name: "Water Leak — Lab Floor 2",    score: "6.5", width: 65 },
    { name: "Cracked Pavement — Gate 1",   score: "4.1", width: 41 },
  ];

  const impacts = [
    {
      cls: "env",
      icon: "🌱",
      title: "Environmental Impact",
      points: ["Reduces undetected water leaks", "Prevents energy waste from broken lighting", "Supports sustainable campus infrastructure"],
    },
    {
      cls: "soc",
      icon: "🤝",
      title: "Social Impact",
      points: ["Improves safety for all campus users", "Empowers students to participate actively", "Enhances accessibility and inclusivity"],
    },
    {
      cls: "econ",
      icon: "💰",
      title: "Economic Impact",
      points: ["Reduces maintenance operational costs", "Prevents costly repeated repairs", "Optimises staff time and resources"],
    },
  ];

  const sdgs = [
    { num: "SDG 4",  label: "Quality Education — Better learning environments" },
    { num: "SDG 9",  label: "Industry, Innovation & Infrastructure" },
    { num: "SDG 11", label: "Sustainable Cities & Communities" },
  ];

  const testimonials = [
    {
      text: "GeoCampus completely changed how we handle maintenance requests. Issues that used to take days to reach us now come in real time with exact locations.",
      name: "James Mwangi",
      role: "Head of Facilities, KU",
      initials: "JM",
      color: "#028090",
    },
    {
      text: "As a student, I love being able to report a problem and actually track whether it gets fixed. It makes you feel like your voice matters on campus.",
      name: "Amira Hassan",
      role: "3rd Year Engineering Student",
      initials: "AH",
      color: "#02C39A",
    },
    {
      text: "The route optimisation feature alone saves my team at least two hours every day. We get more done with less effort and less fuel.",
      name: "Peter Okonkwo",
      role: "Maintenance Supervisor",
      initials: "PO",
      color: "#6366F1",
    },
  ];

  return (
    <>
      <Navbar />

      {/* ── HERO ── */}
      <section className="hero" id="hero">
        <div className="hero-bg">
          <div className="hero-bg-grid" />
          <div className="hero-bg-orb hero-orb-1" />
          <div className="hero-bg-orb hero-orb-2" />
          <div className="hero-bg-orb hero-orb-3" />
          <div className="hero-stripe" />
        </div>

        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Now live on campus
            </div>

            <h1 className="hero-headline">
              Smarter Campus.<br />
              <span className="line-accent">Safer Community.</span>
            </h1>

            <p className="hero-description">
              GeoCampus is a data-driven infrastructure and safety management system
              that lets students report issues in real time, while giving teams the
              tools to respond faster and smarter.
            </p>

            <div className="hero-cta-group">
              <button className="btn-hero-primary" onClick={() => window.location.href = "/login"}>
                Get Started <span className="btn-arrow"><IconArrow /></span>
              </button>
              <button className="btn-hero-secondary">
                <IconPlay /> Watch Demo
              </button>
            </div>
          </div>

          <div className="hero-right">
            <HeroMockup />
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <div className="stats-strip">
        <div className="container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <FadeUp key={i} delay={i * 80} className="stat-item">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="section how-it-works" id="how-it-works">
        <div className="container">
          <FadeUp>
            <div className="how-header">
              <span className="section-eyebrow">Workflow</span>
              <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
              <p className="section-sub">
                Three user types. One unified platform. Every role has a clear, streamlined experience.
              </p>
            </div>
          </FadeUp>

          <FadeUp delay={100}>
            <div className="role-tabs-row">
              {roles.map(r => (
                <button
                  key={r}
                  className={`role-tab${activeRole === r ? " active" : ""}`}
                  onClick={() => setActiveRole(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </FadeUp>

          <div className="steps-grid">
            {(roleSteps[activeRole] || []).map((step, i) => (
              <FadeUp key={`${activeRole}-${i}`} delay={i * 120}>
                <div className="step-card">
                  <div className="step-number-row">
                    <span className="step-num">STEP {String(i + 1).padStart(2, "0")}</span>
                    <div className="step-icon-wrap">{step.icon}</div>
                  </div>
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-desc">{step.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="section features" id="features">
        <div className="container">
          <div className="features-layout">

            {/* Sticky left */}
            <div className="features-left">
              <FadeUp>
                <span className="section-eyebrow">Platform</span>
                <h2 className="section-title">
                  Built for Every<br />
                  <span className="gradient-text">Campus Challenge</span>
                </h2>
                <p className="section-sub">
                  From real-time reporting to predictive analytics, GeoCampus brings all your
                  infrastructure management tools under one intelligent roof.
                </p>
              </FadeUp>

              <FadeUp delay={150}>
                <div className="features-visual">
                  <div className="feature-preview-card">
                    <div className="preview-header">
                      <span className="preview-header-dot" />
                      <span className="preview-header-dot" />
                      <span className="preview-header-dot" />
                      <span className="preview-title" style={{ marginLeft: 8 }}>Smart Prioritization Engine</span>
                    </div>
                    <div className="preview-body">
                      <div className="priority-list">
                        {priorityItems.map((p, i) => (
                          <div key={i} className="priority-item">
                            <span className="priority-rank">#{i + 1}</span>
                            <div className="priority-bar">
                              <div className="priority-bar-label">
                                <span>{p.name}</span>
                              </div>
                              <div className="priority-bar-track">
                                <div
                                  className="priority-bar-fill"
                                  style={{ width: `${p.width}%` }}
                                />
                              </div>
                            </div>
                            <span className="priority-score">{p.score}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </FadeUp>
            </div>

            {/* Feature cards */}
            <div className="features-right">
              {features.map((f, i) => (
                <FadeUp key={i} delay={i * 80}>
                  <div className="feature-card">
                    <div
                      className="feature-icon-box"
                      style={{ background: f.bg, color: f.color }}
                    >
                      {f.icon}
                    </div>
                    <div>
                      <h3 className="feature-card-title">{f.title}</h3>
                      <p className="feature-card-desc">{f.desc}</p>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── IMPACT ── */}
      <section className="section impact" id="impact">
        <div className="container">
          <FadeUp>
            <div className="impact-header">
              <span className="section-eyebrow">Why It Matters</span>
              <h2 className="section-title">Real <span className="gradient-text">Impact</span>, Measurable Change</h2>
              <p className="section-sub">
                GeoCampus doesn't just fix individual problems — it transforms the
                way entire campuses are managed, making them safer, greener, and more efficient.
              </p>
            </div>
          </FadeUp>

          <div className="impact-grid">
            {impacts.map((imp, i) => (
              <FadeUp key={i} delay={i * 120}>
                <div className={`impact-card ${imp.cls}`}>
                  <div className="impact-card-icon">{imp.icon}</div>
                  <h3 className="impact-card-title">{imp.title}</h3>
                  {imp.points.map((pt, j) => (
                    <div key={j} className="impact-point">
                      <span className="impact-point-dot" />
                      {pt}
                    </div>
                  ))}
                </div>
              </FadeUp>
            ))}
          </div>

          {/* SDG alignment */}
          <FadeUp delay={200}>
            <div className="sdg-row" style={{ marginTop: "3rem" }}>
              {sdgs.map((s, i) => (
                <div key={i} className="sdg-card">
                  <span className="sdg-num">{s.num}</span>
                  <span className="sdg-label">{s.label}</span>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section testimonials">
        <div className="container">
          <FadeUp>
            <div className="test-header">
              <span className="section-eyebrow">Testimonials</span>
              <h2 className="section-title">Trusted by the <span className="gradient-text">Campus Community</span></h2>
            </div>
          </FadeUp>

          <div className="test-grid">
            {testimonials.map((t, i) => (
              <FadeUp key={i} delay={i * 120}>
                <div className="test-card">
                  <div className="test-quote-mark">"</div>
                  <p className="test-text">{t.text}</p>
                  <div className="test-divider" />
                  <div className="test-author">
                    <div className="test-avatar" style={{ background: t.color }}>{t.initials}</div>
                    <div>
                      <div className="test-author-name">{t.name}</div>
                      <div className="test-author-role">{t.role}</div>
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-bg" />
        <FadeUp>
          <div className="cta-inner">
            <h2 className="cta-title">
              Ready to transform<br />
              <span className="gradient-text">your campus?</span>
            </h2>
            <p className="cta-sub">
              Join universities already using GeoCampus to resolve issues faster,
              cut costs, and build safer, more sustainable campuses.
            </p>
            <div className="cta-buttons">
              <button className="btn-cta-primary" onClick={() => window.location.href = "/login"}>
                Start for Free <IconArrow />
              </button>
              <button className="btn-cta-secondary">
                Request a Demo
              </button>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <div className="footer-brand">
              <div className="footer-brand-row">
                <div className="footer-logo-icon"><IconMapBig /></div>
                <span className="footer-logo-text">Geo<span>Campus</span></span>
              </div>
              <p className="footer-tagline">
                Smart infrastructure and safety management for modern campuses.
              </p>
            </div>

            <div>
              <p className="footer-col-title">Product</p>
              <ul className="footer-links">
                {["Features", "How It Works", "Pricing", "Changelog"].map(l => (
                  <li key={l}><a href="#" className="footer-link">{l}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <p className="footer-col-title">Company</p>
              <ul className="footer-links">
                {["About Us", "Blog", "Careers", "Contact"].map(l => (
                  <li key={l}><a href="#" className="footer-link">{l}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <p className="footer-col-title">Legal</p>
              <ul className="footer-links">
                {["Privacy Policy", "Terms of Use", "Cookie Policy", "Security"].map(l => (
                  <li key={l}><a href="#" className="footer-link">{l}</a></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-copy">© 2026 <span>GeoCampus</span>. All rights reserved.</p>
            <div className="footer-sdgs">
              <span className="footer-sdg">SDG 4</span>
              <span className="footer-sdg">SDG 9</span>
              <span className="footer-sdg">SDG 11</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}