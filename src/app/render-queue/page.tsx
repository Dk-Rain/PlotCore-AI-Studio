"use client";

import { useState } from "react";
import {
  ListVideo, Zap, Pause, Play, RotateCcw, HardDrive,
  Clock, CheckCircle2, Loader2, AlertCircle, Download,
  MoreHorizontal, ChevronRight, Trash2,
} from "lucide-react";

const JOBS = [
  {
    id: "j1", project: "The Lost Kingdom", type: "Full Render",
    quality: "1080p", size: "2.4 GB", eta: "6 min", progress: 48,
    status: "rendering", queued: "Just now",
  },
  {
    id: "j2", project: "Galactic Odyssey", type: "Scene Preview",
    quality: "720p",  size: "800 MB", eta: "18 min", progress: 0,
    status: "queued", queued: "2 min ago",
  },
  {
    id: "j3", project: "Magic Academy", type: "Full Export",
    quality: "1080p", size: "1.9 GB", eta: "24 min", progress: 0,
    status: "queued", queued: "5 min ago",
  },
  {
    id: "j4", project: "Dragon's Legacy", type: "Scenes 1–5",
    quality: "1080p", size: "1.1 GB", eta: "—",      progress: 100,
    status: "done", queued: "1h ago",
  },
  {
    id: "j5", project: "Neon Warriors", type: "Preview Check",
    quality: "720p",  size: "340 MB", eta: "—",      progress: 100,
    status: "failed", queued: "3h ago",
  },
];

const STATUS_CFG = {
  rendering: { label: "Rendering", color: "#8b5cf6", bg: "rgba(139,92,246,.12)", icon: Loader2,      spin: true  },
  queued:    { label: "Queued",    color: "#f59e0b", bg: "rgba(245,158,11,.12)", icon: Clock,        spin: false },
  done:      { label: "Complete",  color: "#10b981", bg: "rgba(16,185,129,.12)", icon: CheckCircle2, spin: false },
  failed:    { label: "Failed",    color: "#ef4444", bg: "rgba(239,68,68,.12)",  icon: AlertCircle,  spin: false },
};

export default function RenderQueuePage() {
  const [paused, setPaused] = useState(false);

  const active  = JOBS.filter(j => j.status === "rendering").length;
  const queued  = JOBS.filter(j => j.status === "queued").length;
  const done    = JOBS.filter(j => j.status === "done").length;
  const failed  = JOBS.filter(j => j.status === "failed").length;

  return (
    <div className="rq-page">

      {/* Hero */}
      <div className="rq-hero">
        <div className="rq-hero__glow" />
        <div className="rq-hero__left">
          <div className="rq-eyebrow"><ListVideo size={10} /> Production · Render Queue</div>
          <h1 className="rq-h1">Render Queue</h1>
          <p className="rq-sub">Monitor active renders, manage job priority, track output sizes and completion.</p>
        </div>
        <div className="rq-hero__right">
          <button className="rq-btn rq-btn--ghost" onClick={() => setPaused(v => !v)}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
            {paused ? "Resume All" : "Pause All"}
          </button>
          <button className="rq-btn rq-btn--primary">
            <Zap size={14} /> Priority Render
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="rq-stats">
        {[
          { label: "Rendering Now", value: String(active), color: "#8b5cf6", detail: "Active jobs"   },
          { label: "Queued",        value: String(queued), color: "#f59e0b", detail: "Waiting"       },
          { label: "Done Today",    value: String(done),   color: "#10b981", detail: "Ready files"   },
          { label: "Failed",        value: String(failed), color: "#ef4444", detail: "Needs retry"   },
          { label: "Output",        value: "5.6 GB",       color: "#0ea5e9", detail: "Today's total" },
        ].map(s => (
          <div key={s.label} className="rq-stat" style={{ "--rqs": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="rq-layout">

        {/* Jobs list */}
        <div className="rq-main">
          <div className="rq-section-head">
            <h2>Jobs</h2>
            <span className="rq-section-note">{JOBS.length} total · {active} active</span>
          </div>

          {/* Active render highlight */}
          {JOBS.filter(j => j.status === "rendering").map(job => (
            <div key={job.id} className="rq-active-card">
              <div className="rq-active-card__glow" />
              <div className="rq-active-card__top">
                <div className="rq-active-card__badge">
                  <Loader2 size={11} className="rq-spin" /> RENDERING
                </div>
                <div className="rq-active-card__actions">
                  <button className="rq-icon-btn" title="Pause"><Pause size={13} /></button>
                  <button className="rq-icon-btn rq-icon-btn--danger" title="Cancel"><Trash2 size={13} /></button>
                </div>
              </div>
              <h3 className="rq-active-card__title">{job.project}</h3>
              <p className="rq-active-card__type">{job.type} · {job.quality} · {job.size}</p>
              <div className="rq-active-card__progress">
                <div className="rq-active-card__bar">
                  <div className="rq-active-card__fill" style={{ width: `${job.progress}%` }} />
                </div>
                <span>{job.progress}%</span>
              </div>
              <div className="rq-active-card__meta">
                <Clock size={11} /> ETA {job.eta} remaining
              </div>
            </div>
          ))}

          {/* Queue list */}
          <div className="rq-section-head" style={{ marginTop: 8 }}>
            <h2>All Jobs</h2>
          </div>
          <div className="rq-jobs">
            {JOBS.map(job => {
              const cfg = STATUS_CFG[job.status as keyof typeof STATUS_CFG];
              const Icon = cfg.icon;
              return (
                <div key={job.id} className="rq-job" style={{ "--jc": cfg.color, "--jbg": cfg.bg } as React.CSSProperties}>
                  <div className="rq-job__icon">
                    <Icon size={15} className={cfg.spin ? "rq-spin" : ""} />
                  </div>
                  <div className="rq-job__body">
                    <div className="rq-job__row">
                      <h3>{job.project}</h3>
                      <span className="rq-job__status">
                        <Icon size={10} className={cfg.spin ? "rq-spin" : ""} />
                        {cfg.label}
                      </span>
                    </div>
                    <p className="rq-job__meta">{job.type} · {job.quality} · {job.size} · {job.queued}</p>
                    {(job.status === "rendering" || job.status === "done") && job.progress > 0 && (
                      <div className="rq-job__bar-row">
                        <div className="rq-job__bar">
                          <div className="rq-job__bar-fill" style={{ width: `${job.progress}%`, background: cfg.color }} />
                        </div>
                        <span>{job.progress}%</span>
                      </div>
                    )}
                    {job.eta !== "—" && <span className="rq-job__eta"><Clock size={10} /> ETA {job.eta}</span>}
                  </div>
                  <div className="rq-job__actions">
                    {job.status === "done"   && <button className="rq-action-btn" title="Download"><Download size={13} /></button>}
                    {job.status === "failed" && <button className="rq-action-btn" title="Retry"><RotateCcw size={13} /></button>}
                    <button className="rq-action-btn" title="More"><MoreHorizontal size={13} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aside */}
        <aside className="rq-aside">
          <div className="rq-panel">
            <h3 className="rq-panel__title">Queue Health</h3>
            {[
              { label: "Plan",        value: "Free",      color: undefined },
              { label: "Priority",    value: "Standard",  color: "#f59e0b" },
              { label: "Next slot",   value: "6 min",     color: undefined },
              { label: "Failures",    value: String(failed), color: failed > 0 ? "#ef4444" : "#10b981" },
              { label: "Success rate",value: `${Math.round((done / (done + failed)) * 100)}%`, color: "#10b981" },
            ].map(r => (
              <div key={r.label} className="rq-panel__row">
                <span>{r.label}</span>
                <strong style={{ color: r.color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          <div className="rq-panel">
            <h3 className="rq-panel__title">Storage</h3>
            <div className="rq-storage">
              <div className="rq-storage__bar">
                <div className="rq-storage__fill" style={{ width: "23%" }} />
              </div>
              <div className="rq-storage__meta">
                <span>23.4 GB used</span>
                <span>100 GB total</span>
              </div>
              <p className="rq-storage__note">Free plan includes 100 GB of render storage.</p>
            </div>
            <button className="rq-upgrade-btn">Upgrade for unlimited <ChevronRight size={12} /></button>
          </div>

          <div className="rq-panel rq-panel--cta">
            <div className="rq-panel__cta-icon"><HardDrive size={17} /></div>
            <strong>Completed renders</strong>
            <p>Dragon's Legacy scenes are ready to download or publish.</p>
            <button className="rq-cta-btn">
              View Downloads <ChevronRight size={13} />
            </button>
          </div>
        </aside>
      </div>

      <style>{`
        .rq-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        .rq-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(99,102,241,.07), rgba(245,158,11,.04) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .rq-hero__glow {
          position: absolute; top: -50px; right: 80px;
          width: 200px; height: 140px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(99,102,241,.16), transparent 70%);
          pointer-events: none;
        }
        .rq-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #6366f1; margin-bottom: 6px;
        }
        .rq-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; }
        .rq-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .rq-hero__left { flex: 1; min-width: 0; }
        .rq-hero__right { display: flex; gap: 10px; flex-shrink: 0; }
        .rq-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .rq-btn:hover { opacity: .88; transform: translateY(-1px); }
        .rq-btn--primary { background: linear-gradient(135deg,#6366f1,#8b5cf6); color: #fff; box-shadow: 0 4px 14px rgba(99,102,241,.3); }
        .rq-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }
        @keyframes rq-spin { to { transform: rotate(360deg); } }
        .rq-spin { animation: rq-spin .9s linear infinite; }

        .rq-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .rq-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface); border-left: 3px solid var(--rqs);
          display: flex; flex-direction: column; gap: 2px;
        }
        .rq-stat strong { font-size: 22px; font-weight: 800; color: var(--rqs); line-height: 1.1; }
        .rq-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .rq-stat small  { font-size: 10px; color: var(--muted2); }

        .rq-layout { display: grid; grid-template-columns: minmax(0,1fr) 288px; gap: 18px; align-items: start; }
        .rq-main { display: flex; flex-direction: column; gap: 12px; }
        .rq-section-head { display: flex; align-items: center; justify-content: space-between; }
        .rq-section-head h2 { font-size: 15px; font-weight: 700; }
        .rq-section-note { font-size: 11px; color: var(--muted); }

        /* Active card */
        .rq-active-card {
          position: relative; overflow: hidden;
          padding: 18px 20px; border-radius: 16px;
          border: 1.5px solid rgba(139,92,246,.45);
          background: linear-gradient(135deg, rgba(139,92,246,.08), rgba(99,102,241,.05));
        }
        .rq-active-card__glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at 20% 50%, rgba(139,92,246,.12), transparent 60%);
          pointer-events: none;
        }
        .rq-active-card__top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .rq-active-card__badge {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          color: #8b5cf6; background: rgba(139,92,246,.15); border: 1px solid rgba(139,92,246,.35);
          border-radius: 999px; padding: 3px 10px;
        }
        .rq-active-card__actions { display: flex; gap: 6px; }
        .rq-active-card__title { font-size: 17px; font-weight: 800; margin-bottom: 3px; }
        .rq-active-card__type { font-size: 12px; color: var(--muted); margin-bottom: 14px; }
        .rq-active-card__progress { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
        .rq-active-card__bar { flex: 1; height: 8px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .rq-active-card__fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg,#6366f1,#8b5cf6); }
        .rq-active-card__progress span { font-size: 13px; font-weight: 800; color: #8b5cf6; flex-shrink: 0; }
        .rq-active-card__meta { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--muted); }
        .rq-icon-btn {
          width: 30px; height: 30px; border-radius: 8px;
          background: var(--surface); border: 1px solid var(--border);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background .15s, color .15s;
        }
        .rq-icon-btn:hover { background: var(--surface2); color: var(--text); }
        .rq-icon-btn--danger:hover { background: rgba(239,68,68,.12); color: #ef4444; border-color: rgba(239,68,68,.3); }

        /* Jobs list */
        .rq-jobs { display: flex; flex-direction: column; gap: 8px; }
        .rq-job {
          display: flex; gap: 12px; align-items: flex-start;
          padding: 13px 15px; border-radius: 13px;
          border: 1px solid var(--border); background: var(--surface);
          transition: border-color .15s;
        }
        .rq-job:hover { border-color: var(--jc); }
        .rq-job__icon {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: var(--jbg); color: var(--jc);
        }
        .rq-job__body { flex: 1; min-width: 0; }
        .rq-job__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
        .rq-job__row h3 { font-size: 13px; font-weight: 700; }
        .rq-job__status {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 10px; font-weight: 700; padding: 2px 7px;
          border-radius: 999px; background: var(--jbg); color: var(--jc);
          border: 1px solid color-mix(in srgb, var(--jc) 25%, transparent); flex-shrink: 0;
        }
        .rq-job__meta { font-size: 11px; color: var(--muted); margin-bottom: 4px; }
        .rq-job__bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 3px; }
        .rq-job__bar { flex: 1; height: 4px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .rq-job__bar-fill { height: 100%; border-radius: 99px; }
        .rq-job__bar-row span { font-size: 10px; font-weight: 700; color: var(--jc); flex-shrink: 0; }
        .rq-job__eta { font-size: 10.5px; color: var(--muted2); display: inline-flex; align-items: center; gap: 3px; }
        .rq-job__actions { display: flex; gap: 4px; flex-shrink: 0; align-self: center; }
        .rq-action-btn {
          width: 28px; height: 28px; border-radius: 7px;
          background: var(--surface2); border: 1px solid var(--border);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background .15s, color .15s;
        }
        .rq-action-btn:hover { background: var(--surface3, var(--border)); color: var(--text); }

        /* Aside */
        .rq-aside { display: flex; flex-direction: column; gap: 14px; }
        .rq-panel {
          padding: 16px; border: 1px solid var(--border);
          border-radius: 16px; background: var(--surface);
        }
        .rq-panel__title { font-size: 13px; font-weight: 700; margin-bottom: 14px; }
        .rq-panel__row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .rq-panel__row:last-child { border-bottom: none; }
        .rq-panel__row span { color: var(--muted); }
        .rq-panel__row strong { font-weight: 700; }
        .rq-storage__bar { height: 6px; border-radius: 99px; background: var(--border); overflow: hidden; margin-bottom: 8px; }
        .rq-storage__fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg,#6366f1,#8b5cf6); }
        .rq-storage__meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin-bottom: 6px; }
        .rq-storage__note { font-size: 11px; color: var(--muted2); line-height: 1.5; margin-bottom: 8px; }
        .rq-upgrade-btn {
          display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%;
          padding: 8px; border-radius: 8px; border: 1px solid var(--border);
          background: var(--surface2); color: var(--muted); font-size: 12px; font-weight: 600;
          cursor: pointer; transition: background .15s, color .15s;
        }
        .rq-upgrade-btn:hover { background: rgba(99,102,241,.1); color: #6366f1; border-color: rgba(99,102,241,.3); }
        .rq-panel--cta {
          background: linear-gradient(135deg, rgba(99,102,241,.08), rgba(139,92,246,.05));
          border-color: rgba(99,102,241,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .rq-panel__cta-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 2px;
          background: rgba(99,102,241,.15); color: #6366f1;
          display: flex; align-items: center; justify-content: center;
        }
        .rq-panel--cta strong { font-size: 13px; font-weight: 700; }
        .rq-panel--cta p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .rq-cta-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 6px; padding: 9px;
          border-radius: 10px; border: none; cursor: pointer; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(99,102,241,.25);
        }
        .rq-cta-btn:hover { opacity: .88; }

        @media (max-width: 1024px) {
          .rq-layout { grid-template-columns: 1fr; }
          .rq-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .rq-panel--cta { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .rq-stats { grid-template-columns: repeat(3, 1fr); }
          .rq-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .rq-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
