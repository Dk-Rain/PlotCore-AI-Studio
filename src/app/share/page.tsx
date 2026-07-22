"use client";

import { useState } from "react";
import {
  Globe, Copy, Check, Share2, Link2, Eye, Download,
  Users, Lock, QrCode, ChevronRight, ExternalLink,
  PlayCircle, Tv2, Megaphone, MessageSquare, Code2,
} from "lucide-react";

type Privacy = "public" | "team" | "private";

const PLATFORMS = [
  {
    id: "youtube",  label: "YouTube",         sub: "Long-form channel",   color: "#ef4444",
    icon: PlayCircle, status: "ready",
    desc: "Publish the full story with title, description, and thumbnail package.",
  },
  {
    id: "tiktok",   label: "TikTok",           sub: "Short vertical",      color: "#111827",
    icon: Tv2,      status: "ready",
    desc: "Send a short export with platform-safe framing and duration.",
  },
  {
    id: "reels",    label: "Instagram Reels",  sub: "Social clip",         color: "#e1306c",
    icon: Megaphone,status: "ready",
    desc: "Publish a vertical teaser or full reel version of your story.",
  },
  {
    id: "discord",  label: "Discord",          sub: "Community share",     color: "#5865f2",
    icon: MessageSquare, status: "ready",
    desc: "Share preview links with team or audience communities.",
  },
  {
    id: "embed",    label: "Embed Player",     sub: "Website / portfolio", color: "#0ea5e9",
    icon: Code2,    status: "enabled",
    desc: "Use an iframe embed for a portfolio, landing page, or client review.",
  },
  {
    id: "review",   label: "Private Review",   sub: "Team-only link",      color: "#f59e0b",
    icon: Users,    status: "optional",
    desc: "Collect internal notes before wider publishing.",
  },
];

const PRIVACY_CONFIG: Record<Privacy, { label: string; color: string; bg: string; icon: React.ElementType; desc: string }> = {
  public:  { label: "Public",    color: "#10b981", bg: "rgba(16,185,129,.12)", icon: Globe,  desc: "Anyone with the link can view" },
  team:    { label: "Team Only", color: "#f59e0b", bg: "rgba(245,158,11,.12)", icon: Users,  desc: "Only invited team members" },
  private: { label: "Private",   color: "#8b5cf6", bg: "rgba(139,92,246,.12)", icon: Lock,   desc: "Only you can see this" },
};

const STATUS_BADGE: Record<string, { label: string; color: string; bg: string }> = {
  ready:    { label: "Ready",    color: "#10b981", bg: "rgba(16,185,129,.12)" },
  enabled:  { label: "Enabled",  color: "#0ea5e9", bg: "rgba(14,165,233,.12)" },
  optional: { label: "Optional", color: "#f59e0b", bg: "rgba(245,158,11,.12)" },
};

export default function SharePage() {
  const [privacy, setPrivacy]     = useState<Privacy>("public");
  const [copied, setCopied]       = useState(false);
  const [published, setPublished] = useState(true);

  function handleCopy() {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const pc = PRIVACY_CONFIG[privacy];
  const PrivacyIcon = pc.icon;

  return (
    <div className="sp-page">

      {/* Hero */}
      <div className="sp-hero">
        <div className="sp-hero__glow" />
        <div className="sp-hero__left">
          <div className="sp-eyebrow"><Share2 size={10} /> Distribute · Share &amp; Publish</div>
          <h1 className="sp-h1">Share &amp; <span className="sp-h1-accent">Publish</span></h1>
          <p className="sp-sub">Control privacy, copy share links, embed the player, and push exports to social platforms.</p>
        </div>
        <div className="sp-hero__right">
          <button className="sp-btn sp-btn--ghost" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy Link"}
          </button>
          <button className="sp-btn sp-btn--primary" onClick={() => setPublished(v => !v)}>
            <Globe size={14} />
            {published ? "Unpublish" : "Publish Now"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="sp-stats">
        {[
          { label: "Views",     value: "1,284", detail: "+12% this week", color: "#d946ef" },
          { label: "Shares",    value: "89",    detail: "+24% this week",  color: "#0ea5e9" },
          { label: "Downloads", value: "342",   detail: "+8% this week",   color: "#22c55e" },
          { label: "Embeds",    value: "14",    detail: "Active sites",     color: "#f59e0b" },
          { label: "Status",    value: published ? "Live" : "Draft", detail: "Current state", color: published ? "#10b981" : "#8b5cf6" },
        ].map(s => (
          <div key={s.label} className="sp-stat" style={{ "--spc": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="sp-layout">

        {/* Main */}
        <div className="sp-main">

          {/* Link card */}
          <div className="sp-link-card">
            <div className="sp-link-card__top">
              <div className="sp-link-card__left">
                <div className="sp-link-card__dot" style={{ background: published ? "#10b981" : "#8b5cf6" }} />
                <span className="sp-link-card__status" style={{ color: published ? "#10b981" : "#8b5cf6" }}>
                  {published ? "Published & Live" : "Draft — not published"}
                </span>
              </div>
              <div className="sp-link-card__badges">
                <span className="sp-badge" style={{ color: "#10b981", background: "rgba(16,185,129,.12)", border: "1px solid rgba(16,185,129,.25)" }}>
                  <QrCode size={10} /> QR Ready
                </span>
                <span className="sp-badge" style={{ color: "#0ea5e9", background: "rgba(14,165,233,.12)", border: "1px solid rgba(14,165,233,.25)" }}>
                  <Code2 size={10} /> Embed On
                </span>
              </div>
            </div>
            <div className="sp-link-row">
              <div className="sp-link-input">
                <Link2 size={13} className="sp-link-icon" />
                <span className="sp-link-url">plotcore.app/watch/the-lost-kingdom</span>
              </div>
              <button className="sp-copy-btn" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button className="sp-open-btn" title="Open in new tab">
                <ExternalLink size={14} />
              </button>
            </div>
            <div className="sp-link-meta">
              <Eye size={11} /> 1,284 views since publishing
              <span className="sp-link-sep" />
              <Download size={11} /> 342 downloads
            </div>
          </div>

          {/* Platforms */}
          <div className="sp-section-head">
            <h2>Publishing Destinations</h2>
            <span className="sp-section-note">{PLATFORMS.length} platforms available</span>
          </div>
          <div className="sp-platforms">
            {PLATFORMS.map(p => {
              const PIcon = p.icon;
              const badge = STATUS_BADGE[p.status];
              return (
                <div key={p.id} className="sp-platform" style={{ "--plc": p.color } as React.CSSProperties}>
                  <div className="sp-platform__icon-wrap">
                    <PIcon size={18} />
                  </div>
                  <div className="sp-platform__body">
                    <div className="sp-platform__row">
                      <h3>{p.label}</h3>
                      <span className="sp-platform__badge"
                        style={{ color: badge.color, background: badge.bg, border: `1px solid ${badge.color}35` }}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="sp-platform__sub">{p.sub}</p>
                    <p className="sp-platform__desc">{p.desc}</p>
                  </div>
                  <button className="sp-platform__action">
                    <ChevronRight size={15} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aside */}
        <aside className="sp-aside">

          {/* Privacy control */}
          <div className="sp-panel">
            <div className="sp-panel__head">
              <PrivacyIcon size={14} style={{ color: pc.color }} />
              <h3>Privacy</h3>
            </div>
            <div className="sp-privacy-opts">
              {(Object.entries(PRIVACY_CONFIG) as [Privacy, typeof PRIVACY_CONFIG[Privacy]][]).map(([key, cfg]) => {
                const Ic = cfg.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setPrivacy(key)}
                    className={`sp-privacy-opt ${privacy === key ? "sp-privacy-opt--on" : ""}`}
                    style={{ "--pvc": cfg.color } as React.CSSProperties}
                  >
                    <div className="sp-privacy-opt__icon">
                      <Ic size={14} />
                    </div>
                    <div className="sp-privacy-opt__copy">
                      <strong>{cfg.label}</strong>
                      <span>{cfg.desc}</span>
                    </div>
                    {privacy === key && (
                      <div className="sp-privacy-opt__check"><Check size={12} /></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Share stats */}
          <div className="sp-panel">
            <div className="sp-panel__head" style={{ marginBottom: 14 }}>
              <h3>Link Stats</h3>
            </div>
            {[
              { label: "Status",       value: published ? "Published" : "Draft", color: published ? "#10b981" : "#8b5cf6" },
              { label: "Views",        value: "1,284",  color: "#d946ef" },
              { label: "Unique visits",value: "892",    color: undefined },
              { label: "Shares",       value: "89",     color: "#0ea5e9" },
              { label: "Downloads",    value: "342",    color: "#22c55e" },
            ].map(r => (
              <div key={r.label} className="sp-row">
                <span>{r.label}</span>
                <strong style={{ color: r.color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          {/* Embed snippet */}
          <div className="sp-panel sp-panel--embed">
            <div className="sp-panel__head" style={{ marginBottom: 10 }}>
              <Code2 size={14} style={{ color: "#0ea5e9" }} />
              <h3>Embed Code</h3>
            </div>
            <div className="sp-embed-code">
              {`<iframe src="plotcore.app/embed/the-lost-kingdom" width="640" height="360" />`}
            </div>
            <button className="sp-embed-copy" onClick={handleCopy}>
              {copied ? <Check size={12} /> : <Copy size={12} />}
              Copy embed code
            </button>
          </div>

          {/* Next step */}
          <div className="sp-panel sp-panel--cta">
            <div className="sp-panel__cta-icon"><Eye size={17} /></div>
            <strong>Track performance</strong>
            <p>See how your story is performing across all platforms and links.</p>
            <button className="sp-cta-btn">
              Open Analytics <ChevronRight size={13} />
            </button>
          </div>

        </aside>
      </div>

      <style>{`
        .sp-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        .sp-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(217,70,239,.07), rgba(14,165,233,.04) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .sp-hero__glow {
          position: absolute; top: -50px; right: 60px;
          width: 200px; height: 140px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(217,70,239,.16), transparent 70%);
          pointer-events: none;
        }
        .sp-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #d946ef; margin-bottom: 6px;
        }
        .sp-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; line-height: 1.15; }
        .sp-h1-accent {
          background: linear-gradient(90deg, #d946ef, #0ea5e9);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .sp-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .sp-hero__left { flex: 1; min-width: 0; }
        .sp-hero__right { display: flex; gap: 10px; flex-shrink: 0; }
        .sp-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .sp-btn:hover { opacity: .88; transform: translateY(-1px); }
        .sp-btn--primary { background: linear-gradient(135deg,#d946ef,#0ea5e9); color: #fff; box-shadow: 0 4px 14px rgba(217,70,239,.3); }
        .sp-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }

        .sp-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .sp-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface); border-left: 3px solid var(--spc);
          display: flex; flex-direction: column; gap: 2px;
        }
        .sp-stat strong { font-size: 22px; font-weight: 800; color: var(--spc); line-height: 1.1; }
        .sp-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .sp-stat small  { font-size: 10px; color: var(--muted2); }

        .sp-layout { display: grid; grid-template-columns: minmax(0,1fr) 296px; gap: 18px; align-items: start; }
        .sp-main { display: flex; flex-direction: column; gap: 16px; }

        /* Link card */
        .sp-link-card {
          padding: 18px 20px; border-radius: 16px;
          border: 1px solid var(--border); background: var(--surface);
        }
        .sp-link-card__top {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 14px; gap: 10px; flex-wrap: wrap;
        }
        .sp-link-card__left { display: flex; align-items: center; gap: 8px; }
        .sp-link-card__dot { width: 8px; height: 8px; border-radius: 50%; animation: sp-pulse 2s ease infinite; }
        @keyframes sp-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(1.3)} }
        .sp-link-card__status { font-size: 12px; font-weight: 700; }
        .sp-link-card__badges { display: flex; gap: 6px; flex-wrap: wrap; }
        .sp-badge {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 10.5px; font-weight: 700; padding: 3px 8px; border-radius: 999px;
        }
        .sp-link-row {
          display: flex; align-items: center; gap: 8px; margin-bottom: 10px;
        }
        .sp-link-input {
          flex: 1; display: flex; align-items: center; gap: 8px;
          padding: 9px 12px; border-radius: 10px;
          background: var(--surface2); border: 1px solid var(--border);
          min-width: 0;
        }
        .sp-link-icon { color: var(--muted2); flex-shrink: 0; }
        .sp-link-url {
          font-size: 12.5px; font-weight: 600; color: var(--muted);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .sp-copy-btn {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 9px 14px; border-radius: 10px; font-size: 12.5px; font-weight: 700;
          background: rgba(217,70,239,.1); border: 1px solid rgba(217,70,239,.3);
          color: #d946ef; cursor: pointer; transition: background .15s; flex-shrink: 0;
        }
        .sp-copy-btn:hover { background: rgba(217,70,239,.18); }
        .sp-open-btn {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          background: var(--surface2); border: 1px solid var(--border);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background .15s, color .15s;
        }
        .sp-open-btn:hover { background: var(--surface3, var(--border)); color: var(--text); }
        .sp-link-meta {
          display: flex; align-items: center; gap: 8px;
          font-size: 11.5px; color: var(--muted);
        }
        .sp-link-sep { width: 1px; height: 12px; background: var(--border); }

        /* Platforms */
        .sp-section-head { display: flex; align-items: center; justify-content: space-between; }
        .sp-section-head h2 { font-size: 15px; font-weight: 700; }
        .sp-section-note { font-size: 11px; color: var(--muted); }
        .sp-platforms { display: flex; flex-direction: column; gap: 8px; }
        .sp-platform {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border-radius: 14px;
          border: 1px solid var(--border); background: var(--surface);
          transition: border-color .18s;
        }
        .sp-platform:hover { border-color: var(--plc); }
        .sp-platform__icon-wrap {
          width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--plc) 14%, var(--surface2));
          color: var(--plc);
        }
        .sp-platform__body { flex: 1; min-width: 0; }
        .sp-platform__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 1px; }
        .sp-platform__row h3 { font-size: 13.5px; font-weight: 700; }
        .sp-platform__badge {
          font-size: 10px; font-weight: 700; padding: 2px 7px;
          border-radius: 999px; flex-shrink: 0;
        }
        .sp-platform__sub  { font-size: 10.5px; color: var(--muted2); margin-bottom: 3px; }
        .sp-platform__desc { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .sp-platform__action {
          width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
          background: var(--surface2); border: 1px solid var(--border);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background .15s, color .15s, border-color .15s;
        }
        .sp-platform:hover .sp-platform__action {
          background: color-mix(in srgb, var(--plc) 12%, var(--surface2));
          color: var(--plc); border-color: color-mix(in srgb, var(--plc) 30%, transparent);
        }

        /* Aside */
        .sp-aside { display: flex; flex-direction: column; gap: 14px; }
        .sp-panel {
          padding: 16px; border: 1px solid var(--border);
          border-radius: 16px; background: var(--surface);
        }
        .sp-panel__head {
          display: flex; align-items: center; gap: 7px; margin-bottom: 12px; color: var(--muted);
        }
        .sp-panel__head h3 { font-size: 13px; font-weight: 700; color: var(--text); }
        .sp-privacy-opts { display: flex; flex-direction: column; gap: 6px; }
        .sp-privacy-opt {
          display: flex; align-items: center; gap: 10px; width: 100%;
          padding: 10px 11px; border-radius: 10px; text-align: left;
          border: 1.5px solid var(--border); background: var(--surface2);
          cursor: pointer; transition: border-color .15s, background .15s;
        }
        .sp-privacy-opt:hover { border-color: var(--pvc); }
        .sp-privacy-opt--on {
          border-color: var(--pvc);
          background: color-mix(in srgb, var(--pvc) 8%, var(--surface));
        }
        .sp-privacy-opt__icon {
          width: 30px; height: 30px; border-radius: 8px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--pvc) 14%, var(--surface2));
          color: var(--pvc);
        }
        .sp-privacy-opt__copy { flex: 1; min-width: 0; }
        .sp-privacy-opt__copy strong { display: block; font-size: 12.5px; font-weight: 700; color: var(--text); }
        .sp-privacy-opt__copy span { font-size: 10.5px; color: var(--muted); }
        .sp-privacy-opt__check {
          width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: var(--pvc); color: #fff;
        }
        .sp-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .sp-row:last-child { border-bottom: none; }
        .sp-row span { color: var(--muted); }
        .sp-row strong { font-weight: 700; }
        .sp-panel--embed { }
        .sp-embed-code {
          padding: 10px 12px; border-radius: 8px;
          background: var(--surface2); border: 1px solid var(--border);
          font-family: monospace; font-size: 10.5px; color: var(--muted);
          line-height: 1.6; word-break: break-all; margin-bottom: 10px;
        }
        .sp-embed-copy {
          display: flex; align-items: center; gap: 5px; width: 100%;
          padding: 7px; border-radius: 8px; font-size: 12px; font-weight: 600;
          background: rgba(14,165,233,.1); border: 1px solid rgba(14,165,233,.3);
          color: #0ea5e9; cursor: pointer; justify-content: center;
          transition: background .15s;
        }
        .sp-embed-copy:hover { background: rgba(14,165,233,.18); }
        .sp-panel--cta {
          background: linear-gradient(135deg, rgba(217,70,239,.08), rgba(14,165,233,.05));
          border-color: rgba(217,70,239,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .sp-panel__cta-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 2px;
          background: rgba(217,70,239,.15); color: #d946ef;
          display: flex; align-items: center; justify-content: center;
        }
        .sp-panel--cta strong { font-size: 13px; font-weight: 700; }
        .sp-panel--cta p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .sp-cta-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 6px; padding: 9px; border-radius: 10px;
          border: none; cursor: pointer; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #d946ef, #0ea5e9); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(217,70,239,.25);
        }
        .sp-cta-btn:hover { opacity: .88; }

        @media (max-width: 1024px) {
          .sp-layout { grid-template-columns: 1fr; }
          .sp-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .sp-panel--cta { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .sp-stats { grid-template-columns: repeat(3, 1fr); }
          .sp-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .sp-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
