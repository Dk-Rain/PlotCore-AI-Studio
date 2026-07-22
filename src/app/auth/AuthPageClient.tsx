"use client";

import type { FormEvent } from "react";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Apple, Lock, Mail, User as UserIcon, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";

type AuthMode = "signin" | "signup";

/* ── Password strength ── */
type Strength = "empty" | "weak" | "medium" | "strong";

function getStrength(pw: string): Strength {
  if (!pw) return "empty";
  if (pw.length < 6) return "weak";
  let score = 0;
  if (pw.length >= 8)                    score++;
  if (/[A-Z]/.test(pw))                  score++;
  if (/[0-9]/.test(pw))                  score++;
  if (/[^A-Za-z0-9]/.test(pw))          score++;
  if (score <= 1) return "weak";
  if (score === 2) return "medium";
  return "strong";
}

const strengthConfig = {
  empty:  { label: "",        bars: 0, color: "#e5e7eb" },
  weak:   { label: "Weak",   bars: 1, color: "#ef4444" },
  medium: { label: "Medium", bars: 2, color: "#f59e0b" },
  strong: { label: "Strong", bars: 3, color: "#10b981" },
};

function PasswordStrengthBar({ password }: { password: string }) {
  const strength = getStrength(password);
  const cfg      = strengthConfig[strength];
  if (!password) return null;
  return (
    <div className="pw-strength">
      <div className="pw-strength__bars">
        {[1, 2, 3].map(n => (
          <div
            key={n}
            className="pw-strength__bar"
            style={{ background: n <= cfg.bars ? cfg.color : "var(--border2)" }}
          />
        ))}
      </div>
      {cfg.label && (
        <span className="pw-strength__label" style={{ color: cfg.color }}>
          {cfg.label}
        </span>
      )}
    </div>
  );
}

/* ── Requirements checklist (signup only) ── */
function PwRequirements({ password }: { password: string }) {
  const rules = [
    { label: "At least 6 characters",           pass: password.length >= 6 },
    { label: "At least one uppercase letter",    pass: /[A-Z]/.test(password) },
    { label: "At least one number",              pass: /[0-9]/.test(password) },
  ];
  return (
    <ul className="pw-rules">
      {rules.map(r => (
        <li key={r.label} className={`pw-rules__item${r.pass ? " pw-rules__item--ok" : ""}`}>
          {r.pass
            ? <CheckCircle2 size={12} />
            : <XCircle      size={12} />}
          {r.label}
        </li>
      ))}
    </ul>
  );
}

/* ── Logo ── */
function PlotCoreLogo({ size = 44, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <Link href="/" className="auth-logo" aria-label="PlotCore home">
      <span className={`auth-logo-mark ${size >= 56 ? "auth-logo-mark-lg" : "auth-logo-mark-md"}`}>
        <Image src="/plotcore-logo.png" alt="" width={size} height={size} priority />
      </span>
      {showText && (
        <span className="auth-logo-copy">
          <span className="auth-logo-title">PlotCore</span>
          <span className="auth-logo-subtitle">AI Storytelling Studio</span>
        </span>
      )}
    </Link>
  );
}

/* ════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════ */
export function AuthPageClient({ initialMode }: { initialMode: AuthMode }) {
  const [mode,     setMode]     = useState<AuthMode>(initialMode);
  const [loading,  setLoading]  = useState(false);
  const [message,  setMessage]  = useState<{ text: string; ok: boolean } | null>(null);
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  /* Reset password state when switching modes */
  useEffect(() => {
    if (mode) {
      setPassword("");
      setMessage(null);
    }
  }, [mode]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data  = new FormData(e.currentTarget);
    const email = String(data.get("email") || "").trim();
    const pw    = String(data.get("password") || "");
    const name  = String(data.get("name") || email.split("@")[0] || "Creator").trim();

    /* ── Client validation ── */
    if (!email) {
      setMessage({ text: "Please enter your email.", ok: false });
      return;
    }
    if (pw.length < 6) {
      setMessage({ text: "Password must be at least 6 characters.", ok: false });
      return;
    }

    setLoading(true);
    setMessage(null);

    /* ── Fake async auth (localStorage) ── */
    setTimeout(() => {
      if (mode === "signup") {
        /* Store new account */
        localStorage.setItem("pc_user", JSON.stringify({ name, email, password: pw }));
        localStorage.setItem("pc_onboarding_pending", "true");
        setMessage({ text: "Account created! Redirecting…", ok: true });
      } else {
        /* Validate against stored account */
        const stored = localStorage.getItem("pc_user");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (parsed.email !== email || parsed.password !== pw) {
              setLoading(false);
              setMessage({ text: "Incorrect email or password.", ok: false });
              return;
            }
          } catch {
            /* corrupted entry — allow sign-in and overwrite */
          }
        } else {
          /* No account yet — auto-create so demo always works */
          localStorage.setItem("pc_user", JSON.stringify({ name, email, password: pw }));
        }
        setMessage({ text: "Welcome back! Redirecting…", ok: true });
      }

      /* Hard navigate — works reliably in all Next.js App Router versions */
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 600);
    }, 700);
  };

  return (
    <main className="auth-page">
      {/* ── Hero panel ── */}
      <section className="auth-hero" aria-label="PlotCore studio preview">
        <Image
          src="/hero-panda.jpg"
          alt="PlotCore studio"
          fill priority sizes="50vw"
          className="auth-hero-image"
        />
        <div className="auth-hero-shade" />
        <div className="auth-hero-content">
          <PlotCoreLogo size={44} />
          <div className="auth-hero-copy">
            <h1>
              From imagination to <span className="gradient-text">animation.</span>
            </h1>
            <p>
              Join creators building animated stories with AI: characters, voices,
              worlds and scenes in one studio.
            </p>
          </div>
        </div>
      </section>

      {/* ── Form panel ── */}
      <section className="auth-form-panel" aria-label="Authentication form">
        <div className="auth-mobile-logo">
          <PlotCoreLogo size={56} showText={false} />
        </div>

        <div className="auth-card">
          <h2>{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
          <p className="auth-subtitle">
            {mode === "signin"
              ? "Sign in to continue your stories."
              : "Start your AI storytelling journey."}
          </p>

          <div className="auth-social-grid">
            <button type="button" className="btn btn-outline auth-social-button">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>
            <button type="button" className="btn btn-outline auth-social-button">
              <Apple size={16} />
              Apple
            </button>
          </div>

          <div className="auth-divider">
            <span /><p>or continue with email</p><span />
          </div>

          <form onSubmit={submit} className="auth-form" noValidate>

            {/* Name — signup only */}
            {mode === "signup" && (
              <label className="auth-field">
                <span>Full name</span>
                <span className="auth-input-wrap">
                  <UserIcon size={16} />
                  <input
                    className="input"
                    name="name"
                    placeholder="John Creator"
                    autoComplete="name"
                  />
                </span>
              </label>
            )}

            {/* Email */}
            <label className="auth-field">
              <span>Email</span>
              <span className="auth-input-wrap">
                <Mail size={16} />
                <input
                  className="input"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </span>
            </label>

            {/* Password */}
            <label className="auth-field">
              <span>Password</span>
              <span className="auth-input-wrap auth-input-wrap--pw">
                <Lock size={16} />
                <input
                  className="input"
                  name="password"
                  type={showPw ? "text" : "password"}
                  required
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                />
                <button
                  type="button"
                  className="auth-pw-eye"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>

              {/* Strength bar — always shown while typing */}
              <PasswordStrengthBar password={password} />

              {/* Requirements — signup only */}
              {mode === "signup" && password.length > 0 && (
                <PwRequirements password={password} />
              )}
            </label>

            {/* Message */}
            {message && (
              <p className={`auth-message${message.ok ? " auth-message--ok" : ""}`}>
                {message.text}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-lg btn-primary btn-full"
              disabled={loading}
            >
              {loading
                ? "Please wait…"
                : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="auth-mode-copy">
            {mode === "signin" ? "New to PlotCore?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>

        <Link href="/" className="auth-back-link">Back to intro</Link>
      </section>

      <style>{`
        /* ── Password strength bar ── */
        .pw-strength {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-block-start: 8px;
        }
        .pw-strength__bars {
          display: flex;
          gap: 4px;
          flex: 1;
        }
        .pw-strength__bar {
          block-size: 4px;
          flex: 1;
          border-radius: 99px;
          transition: background 0.25s ease;
        }
        .pw-strength__label {
          font-size: 11px;
          font-weight: 700;
          min-inline-size: 44px;
          text-align: end;
          transition: color 0.25s ease;
        }

        /* ── Password requirements list ── */
        .pw-rules {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-block-start: 8px;
        }
        .pw-rules__item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11.5px;
          color: var(--muted);
        }
        .pw-rules__item svg { color: var(--muted2); flex-shrink: 0; }
        .pw-rules__item--ok { color: #10b981; }
        .pw-rules__item--ok svg { color: #10b981; }

        /* ── Eye toggle inside password field ── */
        .auth-input-wrap--pw { position: relative; }
        .auth-pw-eye {
          position: absolute;
          inset-inline-end: 10px;
          inset-block-start: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--muted2);
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 2px;
        }
        .auth-pw-eye:hover { color: var(--text); }

        /* ── Success message variant ── */
        .auth-message--ok {
          color: #059669 !important;
          background: rgba(5,150,105,0.08) !important;
          border-color: rgba(5,150,105,0.2) !important;
        }
      `}</style>
    </main>
  );
}
