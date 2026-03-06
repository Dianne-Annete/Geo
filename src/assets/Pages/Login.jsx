import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
  MapPin, GraduationCap, Wrench, ShieldCheck,
  CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft,
  Loader2
} from "lucide-react";
import "./Login.css";

const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default function Login() {
  const [mode,         setMode]         = useState("login");
  const [name,         setName]         = useState("");
  const [email,        setEmail]        = useState("");
  const [password,     setPassword]     = useState("");
  const [confirm,      setConfirm]      = useState("");
  const [role,         setRole]         = useState("student");
  const [skills,       setSkills]       = useState([]);
  const [skillOptions, setSkillOptions] = useState([]);
  const [error,        setError]        = useState("");
  const [success,      setSuccess]      = useState(false);
  const [loading,      setLoading]      = useState(false);

  const navigate = useNavigate();

  const emailOk        = isValidEmail(email);
  const passwordsMatch = password === confirm;

  const canSubmit = mode === "login"
    ? email && password
    : name && email && password && confirm && role;

  const switchMode = (m) => { setMode(m); setError(""); };

  // Fetch skills from backend
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/auth/skills/")
      .then(res => res.json())
      .then(data => setSkillOptions(data))
      .catch(() => setError("Failed to load skills."));
  }, []);

  const toggleSkill = (skillId) => {
    setSkills(prev =>
      prev.includes(skillId)
        ? prev.filter(id => id !== skillId)
        : [...prev, skillId]
    );
  };

  const submit = async () => {
    setError("");
    if (!emailOk) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (mode === "signup") {
      if (!name.trim()) return setError("Please enter your full name.");
      if (!passwordsMatch) return setError("Passwords do not match.");
      if (role === "staff" && skills.length === 0)
        return setError("Please select at least one skill.");
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const res = await fetch("http://127.0.0.1:8000/api/login/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email, password }),
        });
        const data = await res.json();
        if (!res.ok) return setError(data.detail || "Invalid credentials. Please try again.");

        localStorage.setItem("access",  data.access);
        localStorage.setItem("refresh", data.refresh);

        const decoded = jwtDecode(data.access);
        const r = decoded.role;
        if (r === "staff") return navigate("/staff");
        if (r === "admin") return navigate("/admin");
        return navigate("/student");
      } else {
        const res = await fetch("http://localhost:8000/api/auth/register/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email, password, confirm_password: confirm,
            full_name: name, role,
            ...(role === "staff" && { skills }),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          const msg =
            data.email?.[0] || data.username?.[0] || data.password?.[0] ||
            data.confirm_password?.[0] || data.role?.[0] || data.skills?.[0] ||
            data.non_field_errors?.[0] || data.detail || "Registration failed.";
          return setError(msg);
        }

        // Auto-login after registration
        const loginRes = await fetch("http://127.0.0.1:8000/api/login/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: email, password }),
        });
        const loginData = await loginRes.json();
        if (loginRes.ok) {
          localStorage.setItem("access",  loginData.access);
          localStorage.setItem("refresh", loginData.refresh);
        }
      }
      setSuccess(true);
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const ROLES = [
    { key: "student", label: "Student", icon: GraduationCap },
    { key: "staff",   label: "Staff",   icon: Wrench        },
    { key: "admin",   label: "Admin",   icon: ShieldCheck   },
  ];

  // ── Success screen ──────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="auth-page">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />
        <div className="auth-grid" />
        <div className="auth-card success-card">
          <div className="success-icon-wrap">
            <CheckCircle2 size={30} strokeWidth={1.8} />
          </div>
          <h2 className="success-title">
            {mode === "login" ? "Welcome back!" : "Account created!"}
          </h2>
          <p className="success-sub">
            {mode === "login" ? `Signed in as ${email}` : `Welcome, ${name}!`}
          </p>
          <button
            className="auth-btn"
            onClick={() => {
              setSuccess(false);
              setName(""); setEmail(""); setPassword("");
              setConfirm(""); setRole("student"); setSkills([]);
            }}
          >
            <ArrowLeft size={15} />
            Back
          </button>
        </div>
      </div>
    );
  }

  // ── Main form ───────────────────────────────────────────────────────────
  return (
    <div className="auth-page">
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />
      <div className="auth-grid" />

      <div className="auth-card">

        {/* Logo */}
        <div className="logo-row">
          <div className="logo-icon">
            <MapPin size={17} strokeWidth={2.5} />
          </div>
          <span className="logo-text">Geo<span>Campus</span></span>
        </div>

        <h1 className="auth-title">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Welcome back — enter your details below."
            : "Get started with your campus portal."}
        </p>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`tab-btn ${mode === "login"  ? "active" : ""}`} onClick={() => switchMode("login")}>Login</button>
          <button className={`tab-btn ${mode === "signup" ? "active" : ""}`} onClick={() => switchMode("signup")}>Sign Up</button>
        </div>

        {/* Error */}
        {error && (
          <div className="error-box">
            <AlertTriangle size={13} />
            {error}
          </div>
        )}

        {/* Sign-up extras */}
        {mode === "signup" && (
          <>
            <div className="field">
              <label className="field-label">Full Name</label>
              <input className="field-input" type="text" placeholder="Jane Mwangi"
                value={name} onChange={e => setName(e.target.value)} />
            </div>

            <div className="field">
              <label className="field-label">I am a</label>
              <div className="role-toggle">
                {ROLES.map(r => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      className={`role-btn ${role === r.key ? "active" : ""}`}
                      onClick={() => { setRole(r.key); setSkills([]); }}
                    >
                      <Icon size={13} strokeWidth={1.8} />
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {role === "staff" && (
              <div className="field">
                <label className="field-label">Skills</label>
                <div className="skills-row">
                  {skillOptions.map(skill => (
                    <button
                      key={skill.id}
                      type="button"
                      className={`skill-chip ${skills.includes(skill.id) ? "active" : ""}`}
                      onClick={() => toggleSkill(skill.id)}
                    >
                      {skill.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Email */}
        <div className="field">
          <label className="field-label">Email Address</label>
          <input className="field-input" type="email" placeholder="you@example.com"
            value={email} onChange={e => setEmail(e.target.value)} />
          {email && (
            <span className={`field-hint ${emailOk ? "hint-ok" : "hint-bad"}`}>
              {emailOk ? "Valid email" : "Invalid email format"}
            </span>
          )}
        </div>

        {/* Password */}
        <div className="field">
          <label className="field-label">Password</label>
          <input
            className="field-input" type="password" placeholder="Min. 6 characters"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit()}
          />
        </div>

        {/* Confirm password */}
        {mode === "signup" && (
          <div className="field">
            <label className="field-label">Confirm Password</label>
            <input className="field-input" type="password" placeholder="Repeat password"
              value={confirm} onChange={e => setConfirm(e.target.value)} />
            {confirm && (
              <span className={`field-hint ${passwordsMatch ? "hint-ok" : "hint-bad"}`}>
                {passwordsMatch ? "Passwords match" : "Passwords do not match"}
              </span>
            )}
          </div>
        )}

        {/* Submit */}
        <button
          className={`auth-btn ${!canSubmit || loading ? "btn-disabled" : ""}`}
          onClick={submit}
          disabled={!canSubmit || loading}
        >
          {loading ? (
            <><Loader2 size={15} className="auth-spin" /> Please wait…</>
          ) : mode === "login" ? (
            <>Sign In <ArrowRight size={15} /></>
          ) : (
            <>Create Account <ArrowRight size={15} /></>
          )}
        </button>

        <p className="auth-footer">
          {mode === "login" ? (
            <>No account? <span className="auth-link" onClick={() => switchMode("signup")}>Sign up</span></>
          ) : (
            <>Already registered? <span className="auth-link" onClick={() => switchMode("login")}>Sign in</span></>
          )}
        </p>

      </div>
    </div>
  );
}