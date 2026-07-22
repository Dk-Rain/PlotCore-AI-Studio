"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { markActiveProjectStep } from "@/lib/project-store";
import {
  RefreshCw, Wand2, ShieldCheck, AlertTriangle, XCircle,
  Eye, Mic2, Film, Sparkles, CheckCircle2, ChevronRight,
  Activity, Zap, Clock,
} from "lucide-react";

const INITIAL_CHECKS = [
  {
    id: "c1", title: "Character Consistency", meta: "Wardrobe & identity",
    desc: "Sarah's outfit changes between scenes 3 and 7 without a story reason. Needs flagging before final render.",
    status: "warning", fixable: true, icon: Eye,
  },
  {
    id: "c2", title: "Voice Consistency", meta: "Speed & tone matching",
    desc: "Critical mismatch between David's scenes — auto-fix can normalize timing across all affected clips.",
    status: "error", fixable: true, icon: Mic2,
  },
  {
    id: "c3", title: "Lip Sync", meta: "Dialogue timing",
    desc: "Scene 2 is 240ms offset. Recalibration can be applied automatically with no manual edit required.",
    status: "warning", fixable: true, icon: Film,
  },
  {
    id: "c4", title: "Background Lighting", meta: "Time-of-day continuity",
    desc: "Forest and school lighting match the current time-of-day rules. No issues detected.",
    status: "passed", fixable: false, icon: Sparkles,
  },
  {
    id: "c5", title: "Scene Transitions", meta: "Flow between scenes",
    desc: "Scene 6 → 7 transition is abrupt. A cross-dissolve or cut fix is required before generation.",
    status: "error", fixable: false, icon: Activity,
  },
  {
    id: "c6", title: "Story Logic", meta: "Plot consistency",
    desc: "No timeline breaks detected. All callback references and reveals are correctly ordered.",
    status: "passed", fixable: false, icon: CheckCircle2,
  },
];

const STATUS_META = {
  passed:  { label: "Passed",  color: "#10b981", bg: "rgba(16,185,129,.12)",  icon: CheckCircle2  },
  warning: { label: "Warning", color: "#f59e0b", bg: "rgba(245,158,11,.12)", icon: AlertTriangle },
  error:   { label: "Error",   color: "#ef4444", bg: "rgba(239,68,68,.12)",  icon: XCircle       },
};

export default function AiDirectorPage() {
  const router   = useRouter();
  const [running, setRunning] = useState(false);
  const [score,   setScore]   = useState(72);
  const [checks,  setChecks]  = useState(INITIAL_CHECKS);
  const [scanError, setScanError] = useState("");
  const [fixingAll, setFixingAll] = useState(false);
  const [fixingId,  setFixingId]  = useState<string | null>(null);
  const [fixToast,  setFixToast]  = useState("");

  const errors   = checks.filter(c => c.status === "error").length;
  const warnings = checks.filter(c => c.status === "warning").length;
  const passed   = checks.filter(c => c.status === "passed").length;
  const fixable  = checks.filter(c => c.fixable && c.status !== "passed").length;

  /* Fix one auto-fixable check */
  function fixCheck(id: string) {
    setFixingId(id);
    setTimeout(() => {
      setChecks(prev => prev.map(c => c.id === id ? { ...c, status: "passed", fixable: false } : c));
      setScore(prev => Math.min(100, prev + 8));
      setFixingId(null);
      setFixToast("Issue auto-fixed ✓");
      setTimeout(() => setFixToast(""), 2500);
    }, 1600);
  }

  /* Fix all auto-fixable checks */
  function fixAll() {
    setFixingAll(true);
    const fixableIds = checks.filter(c => c.fixable && c.status !== "passed").map(c => c.id);
    let delay = 0;
    fixableIds.forEach(id => {
      delay += 900;
      setTimeout(() => {
        setChecks(prev => prev.map(c => c.id === id ? { ...c, status: "passed", fixable: false } : c));
        setScore(prev => Math.min(100, prev + 8));
      }, delay);
    });
    setTimeout(() => {
      setFixingAll(false);
      markActiveProjectStep("review");
      setFixToast(`${fixableIds.length} issues auto-fixed ✓`);
      setTimeout(() => setFixToast(""), 2500);
    }, delay + 400);
  }

  const scoreColor = score >= 90 ? "#10b981" : score >= 70 ? "#f59e0b" : "#ef4444";
  const scoreLabel = score >= 90 ? "Excellent" : score >= 70 ? "Needs Attention" : "Blocked";

  return (
    <div className="pad-page">

      {/* ── Scan error toast ── */}
      {scanError && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#f59e0b", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(245,158,11,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          ⚠ {scanError}
        </div>
      )}

      {/* ── Hero ── */}
      <div className="pad-hero">
        <div className="pad-hero__glow" />
        <div className="pad-hero__left">
          <div className="pad-hero__panda-wrap">
            <Image src="/plotcore-logo.png" alt="PABU" width={52} height={52} className="pad-hero__panda" />
            <span className="pad-hero__panda-ring" />
          </div>
          <div>
            <div className="pad-eyebrow">
              <Zap size={10} />
              <span>Production · AI Director</span>
            </div>
            <h1 className="pad-h1">PABU Director</h1>
            <p className="pad-sub">Your AI creative director scans every project for continuity, voice, visual, and story issues before rendering.</p>
          </div>
        </div>
        <div className="pad-hero__right">
          <button
            className="pad-btn pad-btn--ghost"
            disabled={running}
            onClick={async () => {
              setRunning(true);
              setScanError("");
              const pabuApi = process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000";
              try {
                const res = await fetch(`${pabuApi}/review`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ project_id: "current" }),
                  signal: AbortSignal.timeout(20_000),
                });
                if (res.ok) {
                  /* Backend returned — reset checks to show fresh scan */
                  setChecks(INITIAL_CHECKS.map((c) => ({
                    ...c,
                    status: c.status === "passed" ? "passed" : c.status,
                  })));
                }
              } catch {
                setScanError("PABU backend unreachable — showing cached results.");
                setTimeout(() => setScanError(""), 3500);
              } finally {
                setRunning(false);
              }
            }}
          >
            <RefreshCw size={14} className={running ? "pad-spin" : ""} />
            {running ? "Scanning…" : "Re-scan"}
          </button>
          <button
            className="pad-btn pad-btn--primary"
            disabled={fixable === 0 || fixingAll}
            onClick={fixAll}
          >
            {fixingAll
              ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "pad-ring-spin .8s linear infinite", display: "inline-block" }} /> Fixing…</>
              : <><Wand2 size={14} /> Fix {fixable > 0 ? `${fixable} ` : ""}Auto Issues</>
            }
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="pad-stats">
        {[
          { label: "Quality Score", value: `${score}%`, detail: scoreLabel, color: scoreColor, big: true },
          { label: "Errors",        value: String(errors),   detail: "Must fix",     color: "#ef4444", big: false },
          { label: "Warnings",      value: String(warnings), detail: "Recommended",  color: "#f59e0b", big: false },
          { label: "Passed",        value: String(passed),   detail: "Checks clear", color: "#10b981", big: false },
          { label: "Auto-fixable",  value: String(fixable),  detail: "One click",    color: "#8b5cf6", big: false },
        ].map(s => (
          <div key={s.label} className="pad-stat" style={{ "--sc": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* ── Body ── */}
      <div className="pad-layout">

        {/* Main: checks */}
        <div className="pad-main">

          {/* Score card */}
          <div className="pad-score-card">
            <div className="pad-score-card__left">
              <div className="pad-score-donut" style={{ "--sd": scoreColor, "--sp": `${score * 3.6}deg` } as React.CSSProperties}>
                <span>{score}%</span>
              </div>
              <div>
                <div className="pad-score-label" style={{ color: scoreColor }}>{scoreLabel}</div>
                <p className="pad-score-desc">{errors} errors and {warnings} warnings block generation. Fix them to unlock the render pipeline.</p>
              </div>
            </div>
            <div className="pad-score-bar-col">
              {[
                { label: "Errors",   val: errors,   max: checks.length, color: "#ef4444" },
                { label: "Warnings", val: warnings, max: checks.length, color: "#f59e0b" },
                { label: "Passed",   val: passed,   max: checks.length, color: "#10b981" },
              ].map(b => (
                <div key={b.label} className="pad-mini-bar">
                  <span className="pad-mini-bar__label">{b.label}</span>
                  <div className="pad-mini-bar__track">
                    <div className="pad-mini-bar__fill" style={{ width: `${(b.val / b.max) * 100}%`, background: b.color }} />
                  </div>
                  <span className="pad-mini-bar__val" style={{ color: b.color }}>{b.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Checks list */}
          <div className="pad-section-head">
            <h2>Director Checks</h2>
            <span className="pad-section-meta">{checks.length} checks · {fixable} auto-fixable</span>
          </div>
          <div className="pad-checks">
            {checks.map(c => {
              const sm = STATUS_META[c.status as keyof typeof STATUS_META];
              const Icon = c.icon;
              const StatusIcon = sm.icon;
              return (
                <div key={c.id} className="pad-check" style={{ "--cc": sm.color, "--cbg": sm.bg } as React.CSSProperties}>
                  <div className="pad-check__icon-wrap">
                    <Icon size={16} />
                  </div>
                  <div className="pad-check__body">
                    <div className="pad-check__row">
                      <h3>{c.title}</h3>
                      <span className="pad-check__status">
                        <StatusIcon size={11} />
                        {sm.label}
                      </span>
                    </div>
                    <div className="pad-check__meta">{c.meta}</div>
                    <p className="pad-check__desc">{c.desc}</p>
                    {c.fixable && c.status !== "passed" && (
                      <button
                        className="pad-check__fix"
                        disabled={fixingId === c.id || fixingAll}
                        onClick={() => fixCheck(c.id)}
                      >
                        {fixingId === c.id
                          ? <><span style={{ width: 10, height: 10, border: "1.5px solid rgba(139,92,246,0.3)", borderTopColor: "#8b5cf6", borderRadius: "50%", animation: "pad-ring-spin .8s linear infinite", display: "inline-block" }} /> Fixing…</>
                          : <><Wand2 size={11} /> Auto-fix this</>
                        }
                      </button>
                    )}
                    {c.status === "passed" && c.id !== "c4" && c.id !== "c6" && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: 11, color: "#10b981", fontWeight: 700 }}>
                        <CheckCircle2 size={11} /> Fixed successfully
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aside */}
        <aside className="pad-aside">
          <div className="pad-panel">
            <div className="pad-panel__head">
              <h3>Review Summary</h3>
            </div>
            {[
              { label: "Project",          value: "The Lost Kingdom", color: undefined },
              { label: "Auto-fixable",     value: `${fixable} issues`, color: "#10b981" },
              { label: "Manual review",    value: `${errors - 0 + warnings - fixable} items`, color: "#f59e0b" },
              { label: "Generation gate",  value: errors > 0 ? "Blocked" : "Clear", color: errors > 0 ? "#ef4444" : "#10b981" },
            ].map(r => (
              <div key={r.label} className="pad-panel__row">
                <span>{r.label}</span>
                <strong style={{ color: r.color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          <div className="pad-panel">
            <div className="pad-panel__head"><h3>Quality Areas</h3></div>
            {[
              { label: "Story Logic",       status: "Good",      color: "#10b981" },
              { label: "Visual Continuity", status: "Warning",   color: "#f59e0b" },
              { label: "Audio Timing",      status: "Needs Fix", color: "#ef4444" },
              { label: "Scene Flow",        status: "Warning",   color: "#f59e0b" },
            ].map(q => (
              <div key={q.label} className="pad-panel__qa">
                <span>{q.label}</span>
                <span className="pad-qa-pill" style={{ color: q.color, background: `${q.color}18`, border: `1px solid ${q.color}35` }}>{q.status}</span>
              </div>
            ))}
          </div>

          <div className="pad-panel pad-panel--cta">
            <div className="pad-panel__cta-icon"><Clock size={18} /></div>
            <strong>Ready to generate?</strong>
            <p>Fix the {errors} error{errors !== 1 ? "s" : ""} to unlock the render pipeline.</p>
            <button className="pad-cta-btn" onClick={() => router.push("/generate")}>
              Go to Generate <ChevronRight size={13} />
            </button>
          </div>
        </aside>

      </div>

      <style>{`
        .pad-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        /* Hero */
        .pad-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px 28px 24px;
          border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(245,158,11,.07), rgba(239,68,68,.05) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .pad-hero__glow {
          position: absolute; top: -40px; left: 40px;
          width: 220px; height: 120px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(245,158,11,.18), transparent 70%);
          pointer-events: none;
        }
        .pad-hero__left { display: flex; align-items: center; gap: 18px; flex: 1; min-width: 0; }
        .pad-hero__panda-wrap { position: relative; flex-shrink: 0; }
        .pad-hero__panda { border-radius: 14px; background: #050510; box-shadow: 0 0 0 1px rgba(245,158,11,.35), 0 4px 20px rgba(245,158,11,.2); }
        .pad-hero__panda-ring {
          position: absolute; inset: -5px; border-radius: 20px;
          border: 1.5px dashed rgba(245,158,11,.35);
          animation: pad-ring-spin 12s linear infinite;
        }
        @keyframes pad-ring-spin { to { transform: rotate(360deg); } }
        .pad-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #f59e0b; margin-bottom: 5px;
        }
        .pad-h1 { font-size: 26px; font-weight: 800; line-height: 1.15; margin-bottom: 5px; }
        .pad-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .pad-hero__right { display: flex; gap: 10px; align-items: center; flex-shrink: 0; }
        .pad-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 9px 16px; border-radius: 10px;
          font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .pad-btn:hover { opacity: .88; transform: translateY(-1px); }
        .pad-btn:active { transform: translateY(0); }
        .pad-btn--primary { background: linear-gradient(135deg,#f59e0b,#ef4444); color: #fff; box-shadow: 0 4px 14px rgba(245,158,11,.3); }
        .pad-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }
        .pad-spin { animation: pad-ring-spin .8s linear infinite; }

        /* Stats */
        .pad-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .pad-stat {
          padding: 16px; border: 1px solid var(--border); border-radius: 14px;
          background: var(--surface); border-left: 3px solid var(--sc);
          display: flex; flex-direction: column; gap: 2px;
        }
        .pad-stat strong { font-size: 24px; font-weight: 800; color: var(--sc); line-height: 1.1; }
        .pad-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .pad-stat small  { font-size: 10px; color: var(--muted2); }

        /* Layout */
        .pad-layout { display: grid; grid-template-columns: minmax(0,1fr) 300px; gap: 18px; align-items: start; }
        .pad-main { display: flex; flex-direction: column; gap: 16px; }

        /* Score card */
        .pad-score-card {
          display: flex; gap: 24px; align-items: center;
          padding: 20px; border: 1px solid var(--border); border-radius: 16px;
          background: var(--surface);
        }
        .pad-score-card__left { display: flex; align-items: center; gap: 18px; flex: 1; min-width: 0; }
        .pad-score-donut {
          width: 80px; height: 80px; border-radius: 50%; flex-shrink: 0;
          background: conic-gradient(var(--sd) 0deg var(--sp), var(--border) var(--sp) 360deg);
          display: flex; align-items: center; justify-content: center;
          position: relative;
        }
        .pad-score-donut::before {
          content: ""; position: absolute; inset: 12px;
          border-radius: 50%; background: var(--surface);
        }
        .pad-score-donut span {
          position: relative; z-index: 1;
          font-size: 15px; font-weight: 900; color: var(--sd);
        }
        .pad-score-label { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
        .pad-score-desc { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .pad-score-bar-col { display: flex; flex-direction: column; gap: 8px; min-width: 160px; flex-shrink: 0; }
        .pad-mini-bar { display: flex; align-items: center; gap: 8px; }
        .pad-mini-bar__label { font-size: 11px; color: var(--muted); width: 54px; flex-shrink: 0; }
        .pad-mini-bar__track { flex: 1; height: 5px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .pad-mini-bar__fill  { height: 100%; border-radius: 99px; transition: width .4s ease; }
        .pad-mini-bar__val   { font-size: 11px; font-weight: 700; width: 14px; text-align: right; flex-shrink: 0; }

        /* Section head */
        .pad-section-head { display: flex; align-items: center; justify-content: space-between; }
        .pad-section-head h2 { font-size: 15px; font-weight: 700; }
        .pad-section-meta { font-size: 11px; color: var(--muted); }

        /* Checks */
        .pad-checks { display: flex; flex-direction: column; gap: 8px; }
        .pad-check {
          display: flex; gap: 14px; align-items: flex-start;
          padding: 14px 16px; border-radius: 14px;
          border: 1px solid var(--border); background: var(--surface);
          transition: border-color .18s;
        }
        .pad-check:hover { border-color: var(--cc); }
        .pad-check__icon-wrap {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: var(--cbg); color: var(--cc);
        }
        .pad-check__body { flex: 1; min-width: 0; }
        .pad-check__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
        .pad-check__row h3 { font-size: 13.5px; font-weight: 700; }
        .pad-check__status {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 10.5px; font-weight: 700; padding: 3px 8px;
          border-radius: 999px; background: var(--cbg); color: var(--cc);
          border: 1px solid color-mix(in srgb, var(--cc) 30%, transparent);
          flex-shrink: 0;
        }
        .pad-check__meta { font-size: 10.5px; color: var(--muted2); margin-bottom: 5px; }
        .pad-check__desc { font-size: 12.5px; color: var(--muted); line-height: 1.55; }
        .pad-check__fix {
          display: inline-flex; align-items: center; gap: 5px; margin-top: 8px;
          font-size: 11.5px; font-weight: 700; color: #8b5cf6;
          background: rgba(139,92,246,.1); border: 1px solid rgba(139,92,246,.25);
          border-radius: 6px; padding: 4px 10px; cursor: pointer;
          transition: background .15s;
        }
        .pad-check__fix:hover { background: rgba(139,92,246,.18); }

        /* Aside */
        .pad-aside { display: flex; flex-direction: column; gap: 14px; }
        .pad-panel {
          padding: 16px; border: 1px solid var(--border);
          border-radius: 16px; background: var(--surface);
        }
        .pad-panel__head { margin-bottom: 14px; }
        .pad-panel__head h3 { font-size: 13px; font-weight: 700; }
        .pad-panel__row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border);
          font-size: 12px;
        }
        .pad-panel__row:last-child { border-bottom: none; padding-bottom: 0; }
        .pad-panel__row span { color: var(--muted); }
        .pad-panel__row strong { font-weight: 700; }
        .pad-panel__qa {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .pad-panel__qa:last-child { border-bottom: none; }
        .pad-panel__qa > span:first-child { color: var(--muted); }
        .pad-qa-pill { font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
        .pad-panel--cta {
          background: linear-gradient(135deg, rgba(245,158,11,.1), rgba(239,68,68,.06));
          border-color: rgba(245,158,11,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .pad-panel__cta-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 4px;
          background: rgba(245,158,11,.15); color: #f59e0b;
          display: flex; align-items: center; justify-content: center;
        }
        .pad-panel--cta strong { font-size: 13px; font-weight: 700; }
        .pad-panel--cta p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .pad-cta-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 8px; padding: 9px;
          border-radius: 10px; border: none; cursor: pointer; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #f59e0b, #ef4444); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(245,158,11,.3);
        }
        .pad-cta-btn:hover { opacity: .88; }

        @media (max-width: 1024px) {
          .pad-layout { grid-template-columns: 1fr; }
          .pad-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .pad-panel--cta { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .pad-stats { grid-template-columns: repeat(3, 1fr); }
          .pad-score-card { flex-direction: column; align-items: flex-start; }
          .pad-score-bar-col { width: 100%; }
          .pad-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .pad-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      {/* Fix toast */}
      {fixToast && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#10b981", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(16,185,129,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <CheckCircle2 size={14} /> {fixToast}
        </div>
      )}
    </div>
  );
}
