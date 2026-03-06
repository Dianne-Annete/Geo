import { useState, useEffect } from "react";
import {
  MapPin, Zap, Bell, BarChart2, Wrench, Building2,
  ArrowRight, ChevronRight, MapIcon
} from "lucide-react";
import "./Home.css";

const FEATURES = [
  { icon: MapPin,      title: "GIS-Powered Mapping",    desc: "Students pin exact issue locations on an interactive campus map. No more vague descriptions — just precise coordinates." },
  { icon: Zap,         title: "Smart Auto-Assignment",   desc: "Reports are instantly routed to the right staff based on category and skill match. Zero manual sorting." },
  { icon: Bell,        title: "Real-Time Notifications", desc: "Both students and staff get instant in-app alerts the moment a report is submitted or updated." },
  { icon: BarChart2,   title: "Live Status Tracking",    desc: "Follow every report from submission to resolution. Full transparency, every step of the way." },
  { icon: Wrench,      title: "Skill-Based Routing",     desc: "Plumbing goes to plumbers. Electrical goes to electricians. The right person, every time." },
  { icon: Building2,   title: "Campus-Wide Coverage",   desc: "From hostels to labs, every building on campus is mapped and monitored in one unified system." },
];

const STEPS = [
  { num: "01", title: "Student Reports Issue",    desc: "A student spots a problem, opens GeoCampus, pins the location on the map and submits a report with details." },
  { num: "02", title: "System Auto-Classifies",   desc: "The system reads the description, identifies the category and finds the best available staff match." },
  { num: "03", title: "Staff Gets Notified",      desc: "The assigned staff member receives an instant notification with the full report details and location." },
  { num: "04", title: "Issue Resolved",           desc: "Staff resolves the issue and marks it complete. The student gets notified. Campus stays running smoothly." },
];

export default function Homepage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="hp-root">
      <nav className={`hp-nav ${scrolled ? "hp-nav--scrolled" : ""}`}>
        <div className="hp-nav__inner">
          <div className="hp-nav__brand">
            <span className="hp-logo-icon">
              <MapPin size={20} strokeWidth={2.5} />
            </span>
            <a href="/" className="hp-brand-name">Geo<span>Campus</span></a>
          </div>
          <div className="hp-nav__links">
            <a href="#features" className="hp-nav__link">Features</a>
            <a href="#how" className="hp-nav__link">How It Works</a>
            <a href="/login" className="hp-btn hp-btn--ghost">Login</a>
            <a href="/login" className="hp-btn hp-btn--solid">Get Started</a>
          </div>
        </div>
      </nav>

      <section className="hp-hero">
        <div className="hp-hero__grid" />
        <div className="hp-glow hp-glow--1" />
        <div className="hp-glow hp-glow--2" />
        <div className="hp-glow hp-glow--3" />

        <div className="hp-hero__content">
          <div className="hp-badge">
            <span className="hp-badge__dot" />
            GeoCampus Issue Reporting
          </div>
          <h1 className="hp-hero__title">
            Campus Hub<br />
            <span className="hp-accent">Command Centre</span>
          </h1>
          <p className="hp-hero__sub">
            Report campus issues, track progress in real time, and keep your campus
            running smoothly. Smart auto-assignment gets the right person on the job instantly.
          </p>
          <div className="hp-hero__cta">
            <a href="/login" className="hp-btn hp-btn--solid hp-btn--lg">
              <MapPin size={16} />
              Report an Issue
            </a>
            <a href="/student" className="hp-btn hp-btn--ghost hp-btn--lg">
              View My Dashboard
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className="hp-hero__visual">
          <div className="hp-live-card">
            <div className="hp-live-card__header">
              <span className="hp-live-dot" />
              <span className="hp-live-label">Campus Live Stats</span>
            </div>
            <div className="hp-live-grid">
              <div className="hp-live-stat">
                <div className="hp-live-stat__dots">
                  <span style={{ background: "#f472b6" }} />
                  <span style={{ background: "#ec4899" }} />
                  <span style={{ background: "#db2777" }} />
                </div>
                <div className="hp-live-stat__label">Open Issues</div>
              </div>
              <div className="hp-live-stat">
                <div className="hp-live-stat__dots">
                  <span style={{ background: "#facc15" }} />
                  <span style={{ background: "#eab308" }} />
                  <span style={{ background: "#ca8a04" }} />
                </div>
                <div className="hp-live-stat__label">Resolution Rate</div>
              </div>
              <div className="hp-live-stat">
                <div className="hp-live-stat__dots">
                  <span style={{ background: "#22d3ee" }} />
                  <span style={{ background: "#06b6d4" }} />
                  <span style={{ background: "#0891b2" }} />
                </div>
                <div className="hp-live-stat__label">Avg Response</div>
              </div>
              <div className="hp-live-stat">
                <div className="hp-live-stat__dots">
                  <span style={{ background: "#fb923c" }} />
                  <span style={{ background: "#f97316" }} />
                  <span style={{ background: "#ea580c" }} />
                </div>
                <div className="hp-live-stat__label">Flagged</div>
              </div>
            </div>
            <div className="hp-map-card">
              <div className="hp-map-card__bar"><span /><span /><span /></div>
              <svg viewBox="0 0 300 180" className="hp-map-card__svg">
                <rect width="300" height="180" fill="#0d0d1a" />
                <rect x="0" y="80" width="300" height="8" fill="#13132a" />
                <rect x="0" y="130" width="300" height="8" fill="#13132a" />
                <rect x="90" y="0" width="8" height="180" fill="#13132a" />
                <rect x="200" y="0" width="8" height="180" fill="#13132a" />
                {[
                  { x:10, y:10, w:72, h:62, c:"#110d2a", s:"#a855f7" },
                  { x:98, y:10, w:94, h:62, c:"#0f1a2e", s:"#3b82f6" },
                  { x:208, y:10, w:82, h:62, c:"#1a0d2e", s:"#ec4899" },
                  { x:10, y:94, w:72, h:28, c:"#1a1200", s:"#facc15" },
                  { x:98, y:94, w:94, h:28, c:"#0d1a1a", s:"#22d3ee" },
                  { x:208, y:94, w:82, h:28, c:"#1a0d0d", s:"#ef4444" },
                  { x:10, y:138, w:72, h:32, c:"#0f1a2e", s:"#60a5fa" },
                  { x:98, y:138, w:94, h:32, c:"#1a0d2e", s:"#f472b6" },
                  { x:208, y:138, w:82, h:32, c:"#0d1520", s:"#00c9ff" },
                ].map((b, i) => (
                  <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill={b.c} stroke={b.s} strokeWidth="1" />
                ))}
                <circle cx="145" cy="41" r="12" fill="rgba(168,85,247,0.15)" />
                <circle cx="145" cy="41" r="6" fill="#a855f7" />
                <circle cx="145" cy="41" r="2.5" fill="#fff" />
              </svg>
              <div className="hp-map-card__alert">
                <span className="hp-map-card__dot" />
                <span>New report assigned — Science Block</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hp-section" id="features">
        <div className="hp-section__inner">
          <div className="hp-section__label">Features</div>
          <h2 className="hp-section__title">Everything your campus needs</h2>
          <p className="hp-section__sub">Built for speed, accuracy, and transparency — from first report to final fix.</p>
          <div className="hp-feat-grid">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="hp-feat-card" style={{ animationDelay: `${i * 0.07}s` }}>
                  <div className="hp-feat-card__icon">
                    <Icon size={22} strokeWidth={1.8} />
                  </div>
                  <h3 className="hp-feat-card__title">{f.title}</h3>
                  <p className="hp-feat-card__desc">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="hp-section hp-how" id="how">
        <div className="hp-how__glow" />
        <div className="hp-section__inner">
          <div className="hp-section__label">Process</div>
          <h2 className="hp-section__title">How it works</h2>
          <p className="hp-section__sub">Four simple steps from problem to resolution.</p>
          <div className="hp-steps">
            {STEPS.map((s, i) => (
              <div key={i} className="hp-step">
                <div className="hp-step__num">{s.num}</div>
                <div className="hp-step__body">
                  <h3 className="hp-step__title">{s.title}</h3>
                  <p className="hp-step__desc">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="hp-cta">
        <div className="hp-cta__glow" />
        <div className="hp-cta__inner">
          <h2 className="hp-cta__title">Ready to fix your campus?</h2>
          <p className="hp-cta__sub">Join GeoCampus and make every report count.</p>
          <div className="hp-hero__cta">
            <a href="/login" className="hp-btn hp-btn--solid hp-btn--lg">
              <MapPin size={16} />
              Create an Account
            </a>
            <a href="/login" className="hp-btn hp-btn--ghost hp-btn--lg">
              Sign In
              <ChevronRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <footer className="hp-footer">
        <div className="hp-footer__inner">
          <div className="hp-nav__brand">
            <span className="hp-logo-icon">
              <MapPin size={18} strokeWidth={2.5} />
            </span>
            <span className="hp-brand-name">Geo<span>Campus</span></span>
          </div>
          <p className="hp-footer__copy">© {new Date().getFullYear()} GeoCampus · Built for smarter campuses.</p>
          <div className="hp-footer__links">
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
            <a href="/login">Login</a>
            <a href="/register">Register</a>
          </div>
        </div>
      </footer>
    </div>
  );
}