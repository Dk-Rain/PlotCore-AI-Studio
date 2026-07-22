"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import {
  User, Bell, Shield, CreditCard, Palette, Monitor, Moon, Sun,
  LogOut, Trash2, Camera, ChevronRight, Check, Eye, EyeOff,
  MonitorPlay, Zap, AlertCircle,
} from "lucide-react";
import { PLANS, FEATURED_PLAN } from "@/lib/plans";
import { usePabu } from "@/context/PabuContext";

const SECTIONS = [
  { id: "profile",       label: "Profile",        icon: User },
  { id: "appearance",    label: "Appearance",      icon: Palette },
  { id: "notifications", label: "Notifications",   icon: Bell },
  { id: "security",      label: "Security",        icon: Shield },
  { id: "billing",       label: "Plan & Billing",  icon: CreditCard },
  { id: "pabu-live",     label: "Pabu Live",        icon: MonitorPlay },
];

function SectionHeading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="stg-heading">
      <h2 className="stg-heading__title">{title}</h2>
      <p  className="stg-heading__sub">{sub}</p>
      <div className="stg-heading__rule" />
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="stg-field">
      <div className="stg-field__label-col">
        <span className="stg-field__label">{label}</span>
        {hint && <span className="stg-field__hint">{hint}</span>}
      </div>
      <div className="stg-field__control">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="stg-toggle" aria-label={label}>
      <input type="checkbox" className="stg-toggle__input" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span className="stg-toggle__track">
        <span className="stg-toggle__thumb" />
      </span>
    </label>
  );
}

function ThemeCard({ id, icon: Icon, label, sub, active, onClick }: {
  id: string; icon: React.ElementType; label: string; sub: string; active: boolean; onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`stg-theme-card${active ? " stg-theme-card--active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      <div className={`stg-theme-card__preview stg-theme-card__preview--${id}`}>
        <div className="stg-theme-card__preview-sidebar" />
        <div className="stg-theme-card__preview-body">
          <div className="stg-theme-card__preview-bar" />
          <div className="stg-theme-card__preview-bar stg-theme-card__preview-bar--short" />
        </div>
      </div>
      <div className="stg-theme-card__footer">
        <Icon size={13} />
        <span>{label}</span>
        {active && <Check size={13} className="stg-theme-card__check" />}
      </div>
      <p className="stg-theme-card__sub">{sub}</p>
    </button>
  );
}

export default function SettingsPage() {
  const router          = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { pabuLiveEnabled, setPabuLiveEnabled } = usePabu();
  const [section, setSection]  = useState("profile");
  const [showPw, setShowPw]    = useState(false);

  const [notifs, setNotifs] = useState({
    renders:   true,
    aiDirector: true,
    exports:   false,
    marketing: false,
    digest:    true,
  });

  function handleSignOut() {
    localStorage.removeItem("pc_user");
    router.replace("/auth");
  }

  return (
    <div className="stg-page">

      {/* ── Sidebar nav ── */}
      <nav className="stg-nav card">
        <p className="stg-nav__heading">Settings</p>
        {SECTIONS.map(s => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              className={`stg-nav__item${section === s.id ? " stg-nav__item--active" : ""}`}
              onClick={() => setSection(s.id)}
            >
              <Icon size={15} />
              <span>{s.label}</span>
              <ChevronRight size={13} className="stg-nav__chevron" />
            </button>
          );
        })}
        <div className="stg-nav__rule" />
        <button type="button" className="stg-nav__signout" onClick={handleSignOut}>
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </nav>

      {/* ── Main panel ── */}
      <main className="stg-main">

        {/* ── PROFILE ── */}
        {section === "profile" && (
          <div className="stg-panel">
            <SectionHeading title="Profile" sub="Manage your public identity and creator info." />

            <Field label="Avatar">
              <div className="stg-avatar-row">
                <div className="stg-avatar">JC</div>
                <button type="button" className="btn btn-sm btn-outline stg-avatar-btn">
                  <Camera size={13} /> Change photo
                </button>
              </div>
            </Field>
            <Field label="Display name" hint="Shown across your projects and exports.">
              <input className="input" defaultValue="John Creator" />
            </Field>
            <Field label="Email address" hint="Used for sign-in and notifications.">
              <input className="input" type="email" defaultValue="john@example.com" />
            </Field>
            <Field label="Bio" hint="Short blurb shown on your public profile.">
              <textarea className="input stg-textarea" rows={3} defaultValue="Indie animator and storyteller." />
            </Field>
            <Field label="Studio name" hint="Your team or studio branding name.">
              <input className="input" defaultValue="Lone Wolf Studios" />
            </Field>

            <div className="stg-actions">
              <button type="button" className="btn btn-primary">Save changes</button>
              <button type="button" className="btn btn-outline">Cancel</button>
            </div>
          </div>
        )}

        {/* ── APPEARANCE ── */}
        {section === "appearance" && (
          <div className="stg-panel">
            <SectionHeading title="Appearance" sub="Choose how PlotCore looks for you. Your preference is saved per-device." />

            <Field label="Theme">
              <div className="stg-theme-grid">
                <ThemeCard
                  id="light" icon={Sun} label="Light" sub="Clean white interface"
                  active={theme === "light"} onClick={() => theme === "dark" && toggleTheme()}
                />
                <ThemeCard
                  id="dark" icon={Moon} label="Dark" sub="Easy on the eyes"
                  active={theme === "dark"} onClick={() => theme === "light" && toggleTheme()}
                />
                <ThemeCard
                  id="system" icon={Monitor} label="System" sub="Follows your OS"
                  active={false} onClick={() => {}}
                />
              </div>
            </Field>

            <Field label="Sidebar density" hint="Controls how compact the navigation items appear.">
              <select className="input stg-select">
                <option>Comfortable (default)</option>
                <option>Compact</option>
              </select>
            </Field>

            <Field label="Font size" hint="Base text size across the app.">
              <select className="input stg-select">
                <option>Default (14px)</option>
                <option>Large (16px)</option>
                <option>Small (13px)</option>
              </select>
            </Field>
          </div>
        )}

        {/* ── NOTIFICATIONS ── */}
        {section === "notifications" && (
          <div className="stg-panel">
            <SectionHeading title="Notifications" sub="Choose which activity emails and in-app alerts you receive." />

            <div className="stg-notif-list">
              {([
                { key: "renders",    label: "Render completions",     sub: "When a generation finishes." },
                { key: "aiDirector", label: "PABU AI Director alerts", sub: "Consistency warnings and reviews." },
                { key: "exports",    label: "Export ready",           sub: "When a file is ready to download." },
                { key: "digest",     label: "Weekly digest",          sub: "Summary of your studio activity." },
                { key: "marketing",  label: "Tips & promotions",      sub: "Product news and feature spotlights." },
              ] as const).map(n => (
                <div key={n.key} className="stg-notif-row">
                  <div>
                    <div className="stg-notif-row__label">{n.label}</div>
                    <div className="stg-notif-row__sub">{n.sub}</div>
                  </div>
                  <Toggle
                    checked={notifs[n.key]}
                    onChange={v => setNotifs(p => ({ ...p, [n.key]: v }))}
                    label={n.label}
                  />
                </div>
              ))}
            </div>

            <div className="stg-actions">
              <button type="button" className="btn btn-primary">Save preferences</button>
            </div>
          </div>
        )}

        {/* ── SECURITY ── */}
        {section === "security" && (
          <div className="stg-panel">
            <SectionHeading title="Security" sub="Keep your account protected." />

            <Field label="Current password">
              <div className="stg-pw-wrap">
                <input className="input" type={showPw ? "text" : "password"} placeholder="Enter current password" />
                <button type="button" className="stg-pw-eye" onClick={() => setShowPw(p => !p)}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            <Field label="New password" hint="Minimum 8 characters.">
              <input className="input" type="password" placeholder="New password" />
            </Field>
            <Field label="Confirm password">
              <input className="input" type="password" placeholder="Confirm new password" />
            </Field>

            <div className="stg-actions">
              <button type="button" className="btn btn-primary">Update password</button>
            </div>

            <div className="stg-danger-zone">
              <h3 className="stg-danger-zone__title">Danger zone</h3>
              <p className="stg-danger-zone__desc">
                Permanently delete your account and all associated projects. This cannot be undone.
              </p>
              <button type="button" className="btn btn-danger">
                <Trash2 size={14} /> Delete account
              </button>
            </div>
          </div>
        )}

        {/* ── BILLING ── */}
        {section === "billing" && (
          <div className="stg-panel">
            <SectionHeading title="Plan & Billing" sub="Manage your subscription and payment details." />

            {/* Current plan — always shows Starter (free tier) */}
            {(() => {
              const starter = PLANS[0];
              return (
                <div className="stg-plan-card card">
                  <div className="stg-plan-card__head">
                    <div>
                      <div className="stg-plan-card__name">{starter.name} Plan</div>
                      <div className="stg-plan-card__price">Free forever</div>
                    </div>
                    <span className="stg-plan-badge">Active</span>
                  </div>
                  <ul className="stg-plan-features">
                    {starter.features.map((f) => (
                      <li key={f}><Check size={13} /> {f}</li>
                    ))}
                  </ul>
                  <button type="button" className="btn btn-primary btn-full" style={{ marginTop: 18 }}>
                    Upgrade to {FEATURED_PLAN.name} — {FEATURED_PLAN.mo}{FEATURED_PLAN.period}
                  </button>
                </div>
              );
            })()}

            {/* All available plans */}
            <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
              {PLANS.slice(1).map((plan) => (
                <div key={plan.name} className="stg-plan-card card" style={{ opacity: 0.85 }}>
                  <div className="stg-plan-card__head">
                    <div>
                      <div className="stg-plan-card__name">{plan.name}</div>
                      <div className="stg-plan-card__price">
                        {plan.mo}{plan.period}
                        {plan.yrNote && <span style={{ marginLeft: 8, fontSize: 11, color: "var(--muted)" }}>· {plan.yrNote} if billed yearly</span>}
                      </div>
                    </div>
                    {plan.highlight && <span className="stg-plan-badge" style={{ background: "rgba(124,92,216,.12)", color: "#7c5cd8" }}>Popular</span>}
                  </div>
                  <ul className="stg-plan-features">
                    {plan.features.map((f) => (
                      <li key={f}><Check size={13} /> {f}</li>
                    ))}
                  </ul>
                  <button type="button" className="btn btn-primary btn-full" style={{ marginTop: 14 }}>
                    {plan.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PABU LIVE ── */}
        {section === "pabu-live" && (
          <div className="stg-panel">
            <SectionHeading
              title="Pabu Live"
              sub="Talk with Pabu hands-free and follow the conversation through live captions. Pabu Live uses your microphone only — it never records or shares your screen."
            />

            {/* Hero activation card */}
            <div className={`live-hero${pabuLiveEnabled ? " live-hero--on" : ""}`}>
              <div className="live-hero__inner">
                <div className="live-hero__icon-wrap">
                  <MonitorPlay size={28} className="live-hero__icon" />
                  {pabuLiveEnabled && <span className="live-hero__pulse" />}
                </div>
                <div className="live-hero__copy">
                  <div className="live-hero__title">
                    Pabu Live
                    {pabuLiveEnabled && <span className="live-hero__badge">● ACTIVE</span>}
                  </div>
                  <div className="live-hero__sub">
                    {pabuLiveEnabled
                      ? "Live captions are active. Tap the multicolour wave in the bottom-right corner to talk with Pabu."
                      : "When active, Pabu opens a live caption panel for your voice conversation — no screen-sharing permission required."}
                  </div>
                </div>
                <button
                  type="button"
                  className={`live-hero__btn${pabuLiveEnabled ? " live-hero__btn--stop" : ""}`}
                  onClick={() => {
                    const next = !pabuLiveEnabled;
                    setPabuLiveEnabled(next);
                    // Belt-and-suspenders: also write directly to localStorage
                    if (typeof window !== "undefined") {
                      window.localStorage.setItem("pc_pabu_live_enabled", String(next));
                    }
                  }}
                >
                  {pabuLiveEnabled ? "Stop Pabu Live" : "Activate Pabu Live"}
                </button>
              </div>
            </div>

            {/* How it works */}
            <div className="live-steps">
              {[
                { icon: MonitorPlay,  n: "1", title: "Activate Pabu Live",                   sub: "One click opens the live caption wave. Your screen stays private." },
                { icon: Eye,          n: "2", title: "Speak naturally",                      sub: "Tap the wave, allow microphone access, and say what you need help with." },
                { icon: Zap,          n: "3", title: "Read and hear Pabu's answer",          sub: "Your words and Pabu's response appear as live captions while she responds aloud." },
              ].map(({ icon: Icon, n, title, sub }) => (
                <div key={n} className="live-step">
                  <div className="live-step__num">{n}</div>
                  <div className="live-step__body">
                    <div className="live-step__title"><Icon size={13} /> {title}</div>
                    <div className="live-step__sub">{sub}</div>
                  </div>
                </div>
              ))}
            </div>

            <Field label="Spoken responses" hint="Pabu reads her live caption responses aloud when this is on.">
              <Toggle
                checked={notifs.aiDirector}
                onChange={v => setNotifs(p => ({ ...p, aiDirector: v }))}
                label="Voice insights"
              />
            </Field>

            {/* Privacy note */}
            <div className="live-privacy">
              <AlertCircle size={13} className="live-privacy__icon" />
              <div className="live-privacy__body">
                <strong>Your privacy:</strong> Pabu Live does not record or share your screen. Speech recognition runs through your browser; only the message you choose to send is shared with the Pabu AI service to generate a reply. You can stop at any time.
              </div>
            </div>
          </div>
        )}

      </main>

      <style>{`
        .stg-page {
          display: grid;
          grid-template-columns: 220px 1fr;
          gap: 24px;
          padding: 28px 28px 48px;
          max-inline-size: 960px;
          margin-inline: auto;
          align-items: start;
        }

        /* ── Nav ── */
        .stg-nav {
          padding: 14px 10px;
          display: flex; flex-direction: column; gap: 2px;
          position: sticky; top: calc(var(--header-h) + 16px);
        }
        .stg-nav__heading {
          font-size: 11px; font-weight: 800; letter-spacing: 0.1em;
          text-transform: uppercase; color: var(--muted2);
          padding: 4px 10px 10px;
        }
        .stg-nav__item {
          display: flex; align-items: center; gap: 9px;
          width: 100%; padding: 9px 10px;
          border-radius: var(--r-md);
          border: 1px solid transparent;
          background: none;
          color: var(--muted);
          font-size: 13.5px; font-weight: 500;
          cursor: pointer; text-align: left;
          transition: background 0.14s, color 0.14s, border-color 0.14s;
        }
        .stg-nav__item:hover {
          background: var(--surface2); color: var(--text);
        }
        .stg-nav__item--active {
          background: var(--brand-subtle);
          color: var(--brand);
          border-color: rgba(109,40,217,0.18);
          font-weight: 700;
        }
        .stg-nav__chevron { margin-left: auto; color: var(--muted2); }
        .stg-nav__rule { height: 1px; background: var(--border); margin: 8px 6px; }
        .stg-nav__signout {
          display: flex; align-items: center; gap: 9px;
          width: 100%; padding: 9px 10px;
          border-radius: var(--r-md);
          border: 1px solid transparent;
          background: none;
          color: var(--danger);
          font-size: 13px; font-weight: 600;
          cursor: pointer;
          transition: background 0.14s, border-color 0.14s;
        }
        .stg-nav__signout:hover {
          background: var(--danger-bg);
          border-color: rgba(220,38,38,0.18);
        }

        /* ── Main panel ── */
        .stg-panel {
          display: flex; flex-direction: column; gap: 0;
        }

        /* ── Heading ── */
        .stg-heading { margin-bottom: 24px; }
        .stg-heading__title { font-size: 20px; font-weight: 800; color: var(--text); }
        .stg-heading__sub { font-size: 13px; color: var(--muted); margin-top: 4px; line-height: 1.6; }
        .stg-heading__rule { height: 1px; background: var(--border); margin-top: 18px; }

        /* ── Field ── */
        .stg-field {
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 12px 24px;
          align-items: start;
          padding: 18px 0;
          border-bottom: 1px solid var(--border);
        }
        .stg-field:last-of-type { border-bottom: none; }
        .stg-field__label-col { display: flex; flex-direction: column; gap: 4px; padding-top: 10px; }
        .stg-field__label { font-size: 13.5px; font-weight: 700; color: var(--text); }
        .stg-field__hint { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .stg-field__control { max-inline-size: 380px; }

        /* ── Avatar ── */
        .stg-avatar-row { display: flex; align-items: center; gap: 14px; }
        .stg-avatar {
          width: 56px; height: 56px; border-radius: 50%;
          background: linear-gradient(135deg, var(--brand), #ec4899);
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 16px; font-weight: 700;
          flex-shrink: 0;
        }

        /* ── Textarea ── */
        .stg-textarea { resize: vertical; min-height: 80px; }

        /* ── Select ── */
        .stg-select { appearance: none; cursor: pointer; }

        /* ── Theme grid ── */
        .stg-theme-grid {
          display: flex; gap: 12px; flex-wrap: wrap;
        }
        .stg-theme-card {
          display: flex; flex-direction: column; gap: 8px;
          padding: 12px;
          border-radius: var(--r-lg);
          border: 1.5px solid var(--border);
          background: var(--surface);
          cursor: pointer;
          transition: border-color 0.15s, box-shadow 0.15s;
          min-inline-size: 110px;
          text-align: left;
        }
        .stg-theme-card:hover { border-color: var(--brand-mid); }
        .stg-theme-card--active {
          border-color: var(--brand);
          box-shadow: 0 0 0 3px rgba(109,40,217,0.12);
        }
        .stg-theme-card__preview {
          height: 56px; border-radius: var(--r-sm);
          overflow: hidden; display: flex; gap: 3px;
        }
        .stg-theme-card__preview--light { background: #f5f4fc; }
        .stg-theme-card__preview--dark  { background: #0f0c1d; }
        .stg-theme-card__preview--system{ background: linear-gradient(135deg,#f5f4fc 50%,#0f0c1d 50%); }
        .stg-theme-card__preview-sidebar {
          width: 22px; height: 100%;
          background: rgba(109,40,217,0.12); border-radius: 2px 0 0 2px;
        }
        .stg-theme-card__preview--dark .stg-theme-card__preview-sidebar { background: rgba(139,92,246,0.22); }
        .stg-theme-card__preview-body {
          flex: 1; display: flex; flex-direction: column;
          justify-content: center; gap: 4px; padding: 6px 4px;
        }
        .stg-theme-card__preview-bar {
          height: 6px; border-radius: 3px;
          background: rgba(109,40,217,0.18);
        }
        .stg-theme-card__preview--dark .stg-theme-card__preview-bar { background: rgba(139,92,246,0.28); }
        .stg-theme-card__preview-bar--short { width: 60%; }
        .stg-theme-card__footer {
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 700; color: var(--text);
        }
        .stg-theme-card__check { margin-left: auto; color: var(--brand); }
        .stg-theme-card__sub { font-size: 11px; color: var(--muted); margin-top: -4px; }

        /* ── Toggle ── */
        .stg-toggle { display: inline-flex; cursor: pointer; }
        .stg-toggle__input { position: absolute; opacity: 0; pointer-events: none; }
        .stg-toggle__track {
          position: relative; width: 40px; height: 22px;
          border-radius: 11px;
          background: var(--border2);
          transition: background 0.18s;
        }
        .stg-toggle__input:checked + .stg-toggle__track { background: var(--brand); }
        .stg-toggle__thumb {
          position: absolute; top: 3px; left: 3px;
          width: 16px; height: 16px; border-radius: 50%;
          background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.18);
          transition: transform 0.18s;
        }
        .stg-toggle__input:checked + .stg-toggle__track .stg-toggle__thumb { transform: translateX(18px); }

        /* ── Notif rows ── */
        .stg-notif-list { display: flex; flex-direction: column; gap: 0; margin-bottom: 24px; }
        .stg-notif-row {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; padding: 16px 0;
          border-bottom: 1px solid var(--border);
        }
        .stg-notif-row:last-child { border-bottom: none; }
        .stg-notif-row__label { font-size: 13.5px; font-weight: 600; color: var(--text); }
        .stg-notif-row__sub   { font-size: 12px; color: var(--muted); margin-top: 3px; }

        /* ── Password input ── */
        .stg-pw-wrap { position: relative; }
        .stg-pw-eye {
          position: absolute; right: 10px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; color: var(--muted);
          cursor: pointer; display: flex; align-items: center;
        }
        .stg-pw-eye:hover { color: var(--text); }

        /* ── Actions bar ── */
        .stg-actions {
          display: flex; gap: 10px; align-items: center;
          padding-top: 20px; flex-wrap: wrap;
        }

        /* ── Danger zone ── */
        .stg-danger-zone {
          margin-top: 36px; padding: 20px 22px;
          border: 1.5px solid rgba(220,38,38,0.3);
          border-radius: var(--r-lg);
          background: var(--danger-bg);
        }
        .stg-danger-zone__title { font-size: 14px; font-weight: 700; color: var(--danger); margin-bottom: 6px; }
        .stg-danger-zone__desc  { font-size: 13px; color: var(--muted); line-height: 1.6; margin-bottom: 14px; }

        /* ── Plan card ── */
        .stg-plan-card { padding: 22px; }
        .stg-plan-card__head {
          display: flex; align-items: flex-start;
          justify-content: space-between; gap: 12px;
          margin-bottom: 16px;
        }
        .stg-plan-card__name  { font-size: 15px; font-weight: 800; color: var(--text); }
        .stg-plan-card__price { font-size: 13px; color: var(--muted); margin-top: 3px; }
        .stg-plan-badge {
          padding: 3px 10px; border-radius: var(--r-full);
          background: var(--success-bg); color: var(--success);
          font-size: 11px; font-weight: 700; flex-shrink: 0;
        }
        .stg-plan-features {
          list-style: none; display: flex; flex-direction: column; gap: 8px;
        }
        .stg-plan-features li {
          display: flex; align-items: center; gap: 8px;
          font-size: 13px; color: var(--text);
        }
        .stg-plan-features li svg { color: var(--success); flex-shrink: 0; }

        /* ── Pabu Live section ── */
        .live-hero {
          border: 1.5px solid var(--border);
          border-radius: var(--r-lg);
          padding: 22px;
          margin-bottom: 24px;
          background: var(--surface);
          transition: border-color 0.2s, background 0.2s;
        }
        .live-hero--on {
          border-color: rgba(109,40,217,0.4);
          background: linear-gradient(135deg, rgba(109,40,217,0.05), transparent);
        }
        .live-hero__inner {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          flex-wrap: wrap;
        }
        .live-hero__icon-wrap {
          position: relative;
          width: 52px; height: 52px;
          border-radius: var(--r-lg);
          background: rgba(109,40,217,0.1);
          border: 1px solid rgba(109,40,217,0.2);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .live-hero--on .live-hero__icon-wrap {
          background: rgba(109,40,217,0.15);
        }
        .live-hero__icon { color: var(--brand); }
        .live-hero__pulse {
          position: absolute;
          inset: -4px;
          border-radius: inherit;
          border: 2px solid rgba(109,40,217,0.3);
          animation: live-ring 2s ease-in-out infinite;
        }
        @keyframes live-ring {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50%       { opacity: 0.2; transform: scale(1.12); }
        }
        .live-hero__copy { flex: 1; min-width: 0; }
        .live-hero__title {
          font-size: 15px; font-weight: 800; color: var(--text);
          display: flex; align-items: center; gap: 8px;
          margin-bottom: 6px;
        }
        .live-hero__badge {
          font-size: 10px; font-weight: 800;
          padding: 2px 8px; border-radius: var(--r-full);
          background: rgba(34,197,94,0.12);
          color: #16a34a;
          border: 1px solid rgba(34,197,94,0.25);
          letter-spacing: 0.05em;
        }
        .live-hero__sub {
          font-size: 13px; color: var(--muted); line-height: 1.6;
        }
        .live-hero__btn {
          margin-top: 14px;
          padding: 9px 20px;
          border-radius: var(--r-md);
          border: none;
          background: var(--brand);
          color: #fff;
          font-size: 13px; font-weight: 700;
          cursor: pointer;
          transition: opacity 0.15s;
          white-space: nowrap;
        }
        .live-hero__btn:hover { opacity: 0.88; }
        .live-hero__btn--stop {
          background: var(--danger);
        }

        .live-steps {
          display: flex; flex-direction: column; gap: 0;
          margin-bottom: 24px;
        }
        .live-step {
          display: flex; gap: 14px;
          padding: 16px 0;
          border-bottom: 1px solid var(--border);
        }
        .live-step:last-child { border-bottom: none; }
        .live-step__num {
          width: 26px; height: 26px;
          border-radius: 50%;
          background: var(--brand-subtle);
          color: var(--brand);
          font-size: 12px; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          border: 1px solid rgba(109,40,217,0.18);
        }
        .live-step__title {
          display: flex; align-items: center; gap: 6px;
          font-size: 13.5px; font-weight: 700; color: var(--text);
          margin-bottom: 4px;
        }
        .live-step__title svg { color: var(--brand); }
        .live-step__sub { font-size: 12.5px; color: var(--muted); line-height: 1.55; }

        .live-privacy {
          display: flex; gap: 10px; align-items: flex-start;
          margin-top: 12px;
          padding: 14px 16px;
          background: var(--info-bg);
          border: 1px solid rgba(37,99,235,0.18);
          border-radius: var(--r-md);
          font-size: 12.5px; color: var(--muted); line-height: 1.6;
        }
        .live-privacy__icon { color: var(--info); flex-shrink: 0; margin-top: 2px; }
        .live-privacy__body strong { color: var(--text); }

        /* ── Responsive ── */
        @media (max-width: 720px) {
          .stg-page {
            grid-template-columns: 1fr;
            padding: 20px 16px 48px;
          }
          .stg-nav { position: static; flex-direction: row; flex-wrap: wrap; gap: 4px; padding: 10px 8px; }
          .stg-nav__heading { display: none; }
          .stg-nav__rule { display: none; }
          .stg-nav__signout { order: 99; }
          .stg-field { grid-template-columns: 1fr; }
          .stg-field__label-col { padding-top: 0; }
          .stg-field__control { max-inline-size: 100%; }
        }
      `}</style>
    </div>
  );
}
