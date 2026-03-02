import { useState } from "react";
import "./Login.css";

// ── Icon components (inline SVG to avoid external deps) ──────────────────────
const IconMap = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/>
  </svg>
);

const IconMail = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
  </svg>
);

const IconLock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
  </svg>
);

const IconEye = ({ off }) => off ? (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
  </svg>
) : (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
  </svg>
);

const IconGoogle = () => (
  <svg width="17" height="17" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const IconMicrosoft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path fill="#F25022" d="M1 1h10v10H1z"/>
    <path fill="#00A4EF" d="M13 1h10v10H13z"/>
    <path fill="#7FBA00" d="M1 13h10v10H1z"/>
    <path fill="#FFB900" d="M13 13h10v10H13z"/>
  </svg>
);

const IconCheck = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
  </svg>
);

const IconArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/>
  </svg>
);

// ── Component ────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const [role, setRole]           = useState("student");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [showPwd, setShowPwd]     = useState(false);
  const [remember, setRemember]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [success, setSuccess]     = useState(false);
  const [errors, setErrors]       = useState({});

  const roles = [
    { id: "student",     label: "Student" },
    { id: "admin",       label: "Admin" },
    { id: "maintenance", label: "Maintenance" },
  ];

  const features = [
    "Real-time map-based issue reporting",
    "Smart prioritization & heatmap analytics",
    "Optimized routing for maintenance teams",
    "Centralized campus safety dashboard",
  ];

  const validate = () => {
    const e = {};
    if (!email.trim())               e.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email address";
    if (!password)                   e.password = "Password is required";
    else if (password.length < 6)    e.password = "Password must be at least 6 characters";
    return e;
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    // Simulate async login
    await new Promise(r => setTimeout(r, 1800));
    setLoading(false);
    setSuccess(true);
  };

  return (
    <div className="login-page">

      {/* ── Background ── */}
      <div className="login-bg">
        <div className="bg-grid" />
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      {/* ── Left Panel ── */}
      <div className="login-left">
        <div className="brand-mark">
          <div className="brand-icon">
            <IconMap />
          </div>
          <span className="brand-name">Geo<span>Campus</span></span>
        </div>

        <h1 className="left-headline">
          Smart Campus.<br />
          <span className="highlight">Safer Future.</span>
        </h1>

        <p className="left-subtext">
          A data-driven infrastructure and safety management system
          that moves campuses from reactive fixes to proactive solutions.
        </p>

        <ul className="feature-list">
          {features.map((f, i) => (
            <li key={i} className="feature-item">
              <span className="feature-dot" />
              <span className="feature-text">{f}</span>
            </li>
          ))}
        </ul>

        <div className="sdg-strip">
          <span className="sdg-badge">SDG 4</span>
          <span className="sdg-badge">SDG 9</span>
          <span className="sdg-badge">SDG 11</span>
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="login-right">
        <div className="login-card">

          {success ? (
            /* ── Success State ── */
            <div className="success-overlay">
              <div className="success-icon"><IconCheck /></div>
              <p className="success-title">Welcome back!</p>
              <p className="success-sub">
                Signed in as <strong>{role}</strong>.<br />
                Redirecting to your dashboard…
              </p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="card-header">
                <p className="card-eyebrow">GeoCampus Portal</p>
                <h2 className="card-title">Sign in</h2>
                <p className="card-subtitle">Access your campus management dashboard</p>
              </div>

              {/* Role Selector */}
              <div className="role-selector" role="group" aria-label="Select role">
                {roles.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    className={`role-btn${role === r.id ? " active" : ""}`}
                    onClick={() => setRole(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Form */}
              <form className="login-form" onSubmit={handleSubmit} noValidate>

                {/* Email */}
                <div className="field-group">
                  <label className="field-label" htmlFor="email">Email address</label>
                  <div className="field-wrapper">
                    <span className="field-icon"><IconMail /></span>
                    <input
                      id="email"
                      type="email"
                      className="field-input"
                      placeholder="you@university.edu"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setErrors(v => ({ ...v, email: "" })); }}
                      autoComplete="email"
                      aria-describedby={errors.email ? "email-error" : undefined}
                    />
                  </div>
                  {errors.email && (
                    <span id="email-error" className="field-error">⚠ {errors.email}</span>
                  )}
                </div>

                {/* Password */}
                <div className="field-group">
                  <label className="field-label" htmlFor="password">Password</label>
                  <div className="field-wrapper">
                    <span className="field-icon"><IconLock /></span>
                    <input
                      id="password"
                      type={showPwd ? "text" : "password"}
                      className="field-input"
                      placeholder="••••••••"
                      value={password}
                      onChange={e => { setPassword(e.target.value); setErrors(v => ({ ...v, password: "" })); }}
                      autoComplete="current-password"
                      aria-describedby={errors.password ? "pwd-error" : undefined}
                    />
                    <button
                      type="button"
                      className="pwd-toggle"
                      onClick={() => setShowPwd(v => !v)}
                      aria-label={showPwd ? "Hide password" : "Show password"}
                    >
                      <IconEye off={showPwd} />
                    </button>
                  </div>
                  {errors.password && (
                    <span id="pwd-error" className="field-error">⚠ {errors.password}</span>
                  )}
                </div>

                {/* Extras row */}
                <div className="form-extras">
                  <label className="remember-label">
                    <input
                      type="checkbox"
                      className="remember-checkbox"
                      checked={remember}
                      onChange={e => setRemember(e.target.checked)}
                    />
                    <span className="remember-text">Remember me</span>
                  </label>
                  <a href="#" className="forgot-link">Forgot password?</a>
                </div>

                {/* Submit */}
                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? (
                    <><span className="spinner" /> Signing in…</>
                  ) : (
                    <>Sign in <IconArrow /></>
                  )}
                </button>

                {/* Divider */}
                <div className="divider">
                  <span className="divider-line" />
                  <span className="divider-text">or continue with</span>
                  <span className="divider-line" />
                </div>

                {/* OAuth */}
                <div className="oauth-row">
                  <button type="button" className="oauth-btn">
                    <span className="oauth-icon"><IconGoogle /></span>
                    Google
                  </button>
                  <button type="button" className="oauth-btn">
                    <span className="oauth-icon"><IconMicrosoft /></span>
                    Microsoft
                  </button>
                </div>
              </form>

              {/* Footer */}
              <p className="card-footer">
                New to GeoCampus?{" "}
                <a href="#" className="register-link">Create an account</a>
              </p>
            </>
          )}

        </div>
      </div>
    </div>
  );
}