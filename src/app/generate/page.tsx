"use client";

import { useState } from "react";
import {
  Sparkles, RotateCcw, Zap, CheckCircle2, Loader2,
  Clock, HardDrive, Film, ChevronRight, Play, Settings2,
  Layers, Wand2, X,
} from "lucide-react";
import { markActiveProjectStep } from "@/lib/project-store";

const PIPELINE = [
  { id: "p1", label: "Generate Visuals",   sub: "Scene artwork & composition",  time: "2m 14s",  status: "done",    color: "#10b981" },
  { id: "p2", label: "Animate Characters", sub: "Motion applied to frames",      time: "4m 32s",  status: "done",    color: "#10b981" },
  { id: "p3", label: "Sync Lip Movement",  sub: "Dialogue → mouth alignment",    time: "1m 58s",  status: "done",    color: "#10b981" },
  { id: "p4", label: "Apply Voices",       sub: "Voice tracks into each scene",  time: "Running", status: "active",  color: "#8b5cf6" },
  { id: "p5", label: "Music & SFX",        sub: "Background mix & effects",      time: "Queued",  status: "pending", color: "#f59e0b" },
  { id: "p6", label: "Final Encode",       sub: "Output at selected quality",    time: "Queued",  status: "pending", color: "#0ea5e9" },
];

const PRESETS = [
  { id: "preview",  label: "Preview",  res: "720p",  speed: "Fast",    color: "#64748b", desc: "Quick review for timing checks" },
  { id: "standard", label: "Standard", res: "1080p", speed: "Balanced",color: "#10b981", desc: "Best for most published stories", recommended: true },
  { id: "high",     label: "High",     res: "1440p", speed: "Quality", color: "#8b5cf6", desc: "Premium output for key releases" },
  { id: "ultra",    label: "Ultra",    res: "4K",    speed: "Slow",    color: "#ec4899", desc: "Cinematic final master", pro: true },
];

const SCENES = [
  { n: 1, title: "Classroom Intro",   status: "done",    pct: 100 },
  { n: 2, title: "Map Discovery",     status: "done",    pct: 100 },
  { n: 3, title: "Forest Journey",    status: "done",    pct: 100 },
  { n: 4, title: "Voice Apply",       status: "active",  pct: 68  },
  { n: 5, title: "Ancient Temple",    status: "pending", pct: 0   },
  { n: 6, title: "Final Battle",      status: "pending", pct: 0   },
];

const overallPct = 38;

export default function GeneratePage() {
  const [preset,      setPreset]     = useState("standard");
  const [generating,  setGenerating] = useState(false);
  const [previewOpen, setPreviewOpen]= useState(false);
  const [newRunDone,  setNewRunDone] = useState(false);

  function handleNewRun() {
    setGenerating(false);
    setNewRunDone(true);
    markActiveProjectStep("generate");
    setTimeout(() => setNewRunDone(false), 2000);
  }

  return (
    <div className="gen-page">

      {/* Hero */}
      <div className="gen-hero">
        <div className="gen-hero__bg" />
        <div className="gen-hero__left">
          <div className="gen-eyebrow"><Sparkles size={10} /> Production · Generate</div>
          <h1 className="gen-h1">Generate <span className="gen-h1-accent">Your Story</span></h1>
          <p className="gen-sub">Run the end-to-end animation pipeline — visuals, animation, voice sync, music, and final encode.</p>
        </div>
        <div className="gen-hero__right">
          <button className="gen-btn gen-btn--ghost" onClick={handleNewRun}>
            <RotateCcw size={14} className={newRunDone ? "gen-spin" : ""} />
            {newRunDone ? "Reset!" : "New Run"}
          </button>
          <button
            className="gen-btn gen-btn--primary"
            onClick={() => setGenerating(v => !v)}
          >
            <Zap size={14} />
            {generating ? "Generating…" : "Priority Generate"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="gen-stats">
        {[
          { label: "Overall Progress", value: `${overallPct}%`, detail: "Pipeline",    color: "#10b981" },
          { label: "Scenes",           value: "12",             detail: "In render",   color: "#06b6d4" },
          { label: "ETA",              value: "8m",             detail: "Remaining",   color: "#f59e0b" },
          { label: "Quality",          value: "1080p",          detail: "Preset",      color: "#8b5cf6" },
          { label: "Output Size",      value: "2.4 GB",         detail: "Estimated",   color: "#ec4899" },
        ].map(s => (
          <div key={s.label} className="gen-stat" style={{ "--gs": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="gen-layout">

        {/* Main */}
        <div className="gen-main">

          {/* Big progress */}
          <div className="gen-progress-card">
            <div className="gen-progress-card__top">
              <div>
                <h2>Pipeline Progress</h2>
                <p className="gen-progress-card__sub">The Lost Kingdom · Standard · 1080p</p>
              </div>
              <span className="gen-progress-pct" style={{ color: "#10b981" }}>{overallPct}%</span>
            </div>
            <div className="gen-progress-track">
              <div className="gen-progress-fill" style={{ width: `${overallPct}%` }} />
            </div>
            <div className="gen-progress-stages">
              {PIPELINE.map((p, i) => (
                <div key={p.id} className={`gen-stage gen-stage--${p.status}`} style={{ "--stc": p.color } as React.CSSProperties}>
                  <div className="gen-stage__dot">
                    {p.status === "done"   && <CheckCircle2 size={13} />}
                    {p.status === "active" && <Loader2 size={13} className="gen-spin" />}
                    {p.status === "pending"&& <span className="gen-stage__n">{i + 1}</span>}
                  </div>
                  <span>{p.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline steps */}
          <div className="gen-section-head">
            <h2>Generation Steps</h2>
            <span className="gen-section-note">{PIPELINE.filter(p => p.status === "done").length} of {PIPELINE.length} complete</span>
          </div>
          <div className="gen-pipeline">
            {PIPELINE.map((p, i) => (
              <div key={p.id} className={`gen-step gen-step--${p.status}`} style={{ "--stc": p.color, "--stbg": `${p.color}12` } as React.CSSProperties}>
                <div className="gen-step__num">
                  {p.status === "done"    && <CheckCircle2 size={15} />}
                  {p.status === "active"  && <Loader2 size={15} className="gen-spin" />}
                  {p.status === "pending" && <span>{String(i + 1).padStart(2,"0")}</span>}
                </div>
                <div className="gen-step__body">
                  <div className="gen-step__row">
                    <h3>{p.label}</h3>
                    <span className="gen-step__time">{p.time}</span>
                  </div>
                  <p>{p.sub}</p>
                </div>
                {p.status === "active" && (
                  <div className="gen-step__live">
                    <span className="gen-live-dot" />LIVE
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Scene cards */}
          <div className="gen-section-head">
            <h2>Scene Status</h2>
          </div>
          <div className="gen-scenes">
            {SCENES.map(s => (
              <div key={s.n} className={`gen-scene gen-scene--${s.status}`}>
                <div className="gen-scene__num">S{String(s.n).padStart(2,"0")}</div>
                <div className="gen-scene__body">
                  <span>{s.title}</span>
                  <div className="gen-scene__bar">
                    <div className="gen-scene__fill" style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
                <span className="gen-scene__pct">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Aside */}
        <aside className="gen-aside">

          {/* Quality preset */}
          <div className="gen-panel">
            <div className="gen-panel__head">
              <Settings2 size={14} />
              <h3>Render Quality</h3>
            </div>
            <div className="gen-presets">
              {PRESETS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setPreset(p.id)}
                  className={`gen-preset ${preset === p.id ? "gen-preset--on" : ""}`}
                  style={{ "--pc": p.color } as React.CSSProperties}
                >
                  <div className="gen-preset__top">
                    <strong>{p.label}</strong>
                    <span className="gen-preset__res">{p.res}</span>
                    {p.recommended && <span className="gen-preset__badge gen-preset__badge--rec">Best</span>}
                    {p.pro && <span className="gen-preset__badge gen-preset__badge--pro">Pro</span>}
                  </div>
                  <p>{p.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Output info */}
          <div className="gen-panel">
            <div className="gen-panel__head">
              <HardDrive size={14} />
              <h3>Current Output</h3>
            </div>
            {[
              { label: "Project",     value: "The Lost Kingdom" },
              { label: "Resolution",  value: "1080p",  color: "#8b5cf6" },
              { label: "Est. size",   value: "2.4 GB" },
              { label: "Scenes",      value: "12 total" },
              { label: "Monitor",     value: "Live",    color: "#10b981" },
            ].map(r => (
              <div key={r.label} className="gen-row">
                <span>{r.label}</span>
                <strong style={{ color: (r as {color?: string}).color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          {/* Preview CTA */}
          <div className="gen-panel gen-panel--preview">
            <div className="gen-panel__preview-icon">
              <Play size={18} />
            </div>
            <strong>Preview Ready</strong>
            <p>Scenes 1–3 are complete. Open the live preview while the rest renders.</p>
            <button className="gen-preview-btn" onClick={() => setPreviewOpen(true)}>
              Open Preview <ChevronRight size={13} />
            </button>
          </div>

        </aside>
      </div>

      <style>{`
        .gen-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        /* Hero */
        .gen-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(16,185,129,.07), rgba(139,92,246,.05) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .gen-hero__bg {
          position: absolute; top: -60px; right: 60px;
          width: 240px; height: 160px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(16,185,129,.15), transparent 70%);
          pointer-events: none;
        }
        .gen-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #10b981; margin-bottom: 6px;
        }
        .gen-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; line-height: 1.15; }
        .gen-h1-accent {
          background: linear-gradient(90deg, #10b981, #8b5cf6);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .gen-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .gen-hero__left { flex: 1; min-width: 0; }
        .gen-hero__right { display: flex; gap: 10px; flex-shrink: 0; }
        .gen-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .gen-btn:hover { opacity: .88; transform: translateY(-1px); }
        .gen-btn--primary { background: linear-gradient(135deg,#10b981,#8b5cf6); color: #fff; box-shadow: 0 4px 14px rgba(16,185,129,.3); }
        .gen-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }
        @keyframes gen-spin { to { transform: rotate(360deg); } }
        .gen-spin { animation: gen-spin .9s linear infinite; }

        /* Stats */
        .gen-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .gen-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface); border-left: 3px solid var(--gs);
          display: flex; flex-direction: column; gap: 2px;
        }
        .gen-stat strong { font-size: 22px; font-weight: 800; color: var(--gs); line-height: 1.1; }
        .gen-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .gen-stat small  { font-size: 10px; color: var(--muted2); }

        /* Layout */
        .gen-layout { display: grid; grid-template-columns: minmax(0,1fr) 296px; gap: 18px; align-items: start; }
        .gen-main { display: flex; flex-direction: column; gap: 16px; }

        /* Progress card */
        .gen-progress-card {
          padding: 20px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface);
        }
        .gen-progress-card__top {
          display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px;
        }
        .gen-progress-card__top h2 { font-size: 15px; font-weight: 700; }
        .gen-progress-card__sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
        .gen-progress-pct { font-size: 28px; font-weight: 900; line-height: 1; }
        .gen-progress-track {
          height: 8px; border-radius: 99px; background: var(--border); overflow: hidden; margin-bottom: 16px;
        }
        .gen-progress-fill {
          height: 100%; border-radius: 99px;
          background: linear-gradient(90deg, #10b981, #8b5cf6);
          transition: width .6s ease;
        }
        .gen-progress-stages {
          display: flex; gap: 6px; flex-wrap: wrap;
        }
        .gen-stage {
          display: flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 600; padding: 4px 10px;
          border-radius: 999px; border: 1px solid var(--border);
          background: var(--surface2); color: var(--muted);
        }
        .gen-stage--done   { background: rgba(16,185,129,.1); border-color: rgba(16,185,129,.3); color: #10b981; }
        .gen-stage--active { background: rgba(139,92,246,.12); border-color: rgba(139,92,246,.4); color: #8b5cf6; }
        .gen-stage__dot { display: flex; align-items: center; justify-content: center; }
        .gen-stage__n { font-size: 10px; font-weight: 900; }

        /* Pipeline */
        .gen-section-head { display: flex; align-items: center; justify-content: space-between; }
        .gen-section-head h2 { font-size: 15px; font-weight: 700; }
        .gen-section-note { font-size: 11px; color: var(--muted); }
        .gen-pipeline { display: flex; flex-direction: column; gap: 6px; }
        .gen-step {
          display: flex; gap: 12px; align-items: center;
          padding: 12px 14px; border-radius: 12px;
          border: 1px solid var(--border); background: var(--surface);
          transition: border-color .15s;
        }
        .gen-step--done   { border-color: rgba(16,185,129,.25); background: rgba(16,185,129,.04); }
        .gen-step--active { border-color: rgba(139,92,246,.35); background: rgba(139,92,246,.06); }
        .gen-step__num {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: var(--stbg); color: var(--stc); font-size: 11px; font-weight: 900;
        }
        .gen-step__body { flex: 1; min-width: 0; }
        .gen-step__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 1px; }
        .gen-step__row h3 { font-size: 13px; font-weight: 700; }
        .gen-step__body > p { font-size: 11.5px; color: var(--muted); }
        .gen-step__time { font-size: 11px; font-weight: 700; color: var(--stc); flex-shrink: 0; }
        .gen-step__live {
          display: flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; color: #8b5cf6; flex-shrink: 0;
        }
        .gen-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #8b5cf6;
          animation: gen-pulse 1.4s ease infinite;
        }
        @keyframes gen-pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .5; transform: scale(1.4); } }

        /* Scenes */
        .gen-scenes { display: grid; grid-template-columns: repeat(2,1fr); gap: 8px; }
        .gen-scene {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 10px;
          border: 1px solid var(--border); background: var(--surface);
        }
        .gen-scene--done   { border-color: rgba(16,185,129,.25); }
        .gen-scene--active { border-color: rgba(139,92,246,.3); }
        .gen-scene__num { font-size: 10px; font-weight: 900; color: var(--muted2); flex-shrink: 0; width: 26px; }
        .gen-scene__body { flex: 1; min-width: 0; }
        .gen-scene__body span { font-size: 11.5px; font-weight: 600; display: block; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .gen-scene__bar { height: 4px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .gen-scene__fill {
          height: 100%; border-radius: 99px;
          background: linear-gradient(90deg, #10b981, #8b5cf6);
          transition: width .5s ease;
        }
        .gen-scene__pct { font-size: 10px; font-weight: 700; color: var(--muted2); flex-shrink: 0; width: 28px; text-align: right; }

        /* Aside */
        .gen-aside { display: flex; flex-direction: column; gap: 14px; }
        .gen-panel {
          padding: 16px; border: 1px solid var(--border);
          border-radius: 16px; background: var(--surface);
        }
        .gen-panel__head {
          display: flex; align-items: center; gap: 7px;
          margin-bottom: 14px; color: var(--muted);
        }
        .gen-panel__head h3 { font-size: 13px; font-weight: 700; color: var(--text); }
        .gen-presets { display: flex; flex-direction: column; gap: 8px; }
        .gen-preset {
          width: 100%; text-align: left; padding: 11px 12px;
          border-radius: 10px; border: 1.5px solid var(--border);
          background: var(--surface2); cursor: pointer;
          transition: border-color .15s, background .15s;
        }
        .gen-preset:hover { border-color: var(--pc); }
        .gen-preset--on { border-color: var(--pc); background: color-mix(in srgb, var(--pc) 8%, var(--surface)); }
        .gen-preset__top { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
        .gen-preset__top strong { font-size: 12.5px; font-weight: 700; color: var(--text); }
        .gen-preset__res { font-size: 10.5px; font-weight: 600; color: var(--pc); margin-left: auto; }
        .gen-preset > p { font-size: 11px; color: var(--muted); }
        .gen-preset__badge { font-size: 9.5px; font-weight: 800; padding: 1px 6px; border-radius: 999px; }
        .gen-preset__badge--rec { background: rgba(16,185,129,.15); color: #10b981; }
        .gen-preset__badge--pro { background: rgba(236,72,153,.15); color: #ec4899; }
        .gen-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .gen-row:last-child { border-bottom: none; }
        .gen-row span { color: var(--muted); }
        .gen-row strong { font-weight: 700; }
        .gen-panel--preview {
          background: linear-gradient(135deg, rgba(16,185,129,.08), rgba(139,92,246,.06));
          border-color: rgba(16,185,129,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .gen-panel__preview-icon {
          width: 36px; height: 36px; border-radius: 10px;
          background: rgba(16,185,129,.15); color: #10b981;
          display: flex; align-items: center; justify-content: center; margin-bottom: 2px;
        }
        .gen-panel--preview strong { font-size: 13px; font-weight: 700; }
        .gen-panel--preview p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .gen-preview-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 6px; padding: 9px;
          border-radius: 10px; border: none; cursor: pointer;
          font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #10b981, #8b5cf6); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(16,185,129,.25);
        }
        .gen-preview-btn:hover { opacity: .88; }

        @media (max-width: 1024px) {
          .gen-layout { grid-template-columns: 1fr; }
          .gen-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .gen-panel--preview { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .gen-stats { grid-template-columns: repeat(3, 1fr); }
          .gen-scenes { grid-template-columns: 1fr; }
          .gen-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .gen-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      {/* ── Preview modal ── */}
      {previewOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 2000, background: "rgba(8,6,18,0.85)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
          onClick={(e) => e.target === e.currentTarget && setPreviewOpen(false)}>
          <div style={{ position: "relative", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 20, width: "100%", maxWidth: 760, boxShadow: "0 24px 80px rgba(0,0,0,0.5)" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#10b981", marginBottom: 3 }}>
                  <Play size={10} style={{ display: "inline", marginRight: 4 }} /> Live Preview
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>The Lost Kingdom — Scenes 1–3</div>
              </div>
              <button onClick={() => setPreviewOpen(false)} style={{ width: 32, height: 32, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={15} />
              </button>
            </div>
            {/* Preview screen */}
            <div style={{ padding: 20 }}>
              <div style={{ aspectRatio: "16/9", background: "linear-gradient(135deg,#0c1035,#1a1040,#0c2035)", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, position: "relative", overflow: "hidden" }}>
                {/* Fake video frame */}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(16,185,129,0.08),rgba(139,92,246,0.05))" }} />
                <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(16,185,129,0.15)", border: "2px solid rgba(16,185,129,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Play size={24} color="#10b981" fill="#10b981" />
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 4 }}>Classroom Intro — Scene 1</div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>Generated · 45s · 1080p</div>
                </div>
                {/* Progress bar */}
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: "rgba(255,255,255,0.1)" }}>
                  <div style={{ height: "100%", width: "38%", background: "linear-gradient(90deg,#10b981,#8b5cf6)", borderRadius: 99 }} />
                </div>
              </div>
              {/* Scene selector */}
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                {["Scene 1 · 45s","Scene 2 · 60s","Scene 3 · 52s"].map((s,i) => (
                  <button key={s} style={{ flex: 1, padding: "9px 12px", borderRadius: 10, border: `1.5px solid ${i === 0 ? "#10b981" : "var(--border)"}`, background: i === 0 ? "rgba(16,185,129,0.1)" : "var(--surface2)", color: i === 0 ? "#10b981" : "var(--muted)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
