"use client";

import { useState } from "react";
import {
  Download, FileVideo, FileText, Archive, Share2,
  CheckCircle2, HardDrive, ChevronRight, Zap, Globe,
  Film, Clock,
} from "lucide-react";

type Format = {
  id: string; label: string; ext: string; category: "video" | "doc" | "project";
  color: string; desc: string; size?: string; pro?: boolean;
};

const FORMATS: Format[] = [
  { id: "mp4",    label: "MP4 Video",       ext: ".mp4", category: "video",   color: "#0ea5e9", desc: "Universal. Ideal for download, archive, and broad playback.",         size: "2.4 GB" },
  { id: "shorts", label: "Vertical Shorts", ext: ".mp4", category: "video",   color: "#ec4899", desc: "9:16 portrait crop for TikTok, Reels, and YouTube Shorts.",           size: "820 MB" },
  { id: "youtube",label: "YouTube Package", ext: ".zip", category: "video",   color: "#ef4444", desc: "Optimised encoding + thumbnail metadata for channel upload.",          size: "2.6 GB" },
  { id: "webm",   label: "WebM",            ext: ".webm",category: "video",   color: "#06b6d4", desc: "Web-optimised format for embedding and streaming.",                   size: "1.8 GB" },
  { id: "pdf",    label: "Storyboard PDF",  ext: ".pdf", category: "doc",     color: "#8b5cf6", desc: "Frame-by-frame story overview, ready to print or share.",             size: "4.2 MB" },
  { id: "script", label: "Voice Script",    ext: ".pdf", category: "doc",     color: "#f59e0b", desc: "Clean dialogue export with character lines and timing notes.",         size: "280 KB" },
  { id: "archive",label: "Project Archive", ext: ".pcx", category: "project", color: "#22c55e", desc: "Full editable PlotCore production package for team collaboration.",    size: "892 MB" },
  { id: "4k",     label: "4K Ultra",        ext: ".mp4", category: "video",   color: "#a855f7", desc: "Cinematic 4K master for premium distribution.", size: "8.4 GB", pro: true },
];

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  video:   FileVideo,
  doc:     FileText,
  project: Archive,
};

const QUALITY = ["720p", "1080p", "4K"];

export default function ExportPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set(["mp4", "pdf"]));
  const [quality, setQuality] = useState("1080p");

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const categories = [
    { key: "video",   label: "Video Formats" },
    { key: "doc",     label: "Documents" },
    { key: "project", label: "Project Files" },
  ] as const;

  const totalSize = selected.size * 0.9; // mock

  return (
    <div className="exp-page">

      {/* Hero */}
      <div className="exp-hero">
        <div className="exp-hero__glow" />
        <div className="exp-hero__left">
          <div className="exp-eyebrow"><Download size={10} /> Distribute · Export</div>
          <h1 className="exp-h1">Export <span className="exp-h1-accent">Deliverables</span></h1>
          <p className="exp-sub">Package the finished story into platform-ready video, social, document, and project formats.</p>
        </div>
        <div className="exp-hero__right">
          <button className="exp-btn exp-btn--ghost">
            <Share2 size={14} /> Share Link
          </button>
          <button className="exp-btn exp-btn--primary" disabled={selected.size === 0}>
            <Download size={14} /> Export {selected.size > 0 ? `${selected.size} Selected` : ""}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="exp-stats">
        {[
          { label: "Formats",      value: String(FORMATS.length), color: "#0ea5e9", detail: "Available"    },
          { label: "Selected",     value: String(selected.size),  color: "#22c55e", detail: "Ready"        },
          { label: "Quality",      value: quality,                color: "#8b5cf6", detail: "Preset"       },
          { label: "Est. Size",    value: `${totalSize.toFixed(1)} GB`, color: "#f59e0b", detail: "Approx." },
          { label: "Status",       value: "Ready",                color: "#10b981", detail: "Generation done" },
        ].map(s => (
          <div key={s.label} className="exp-stat" style={{ "--es": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* Body */}
      <div className="exp-layout">

        {/* Format grid */}
        <div className="exp-main">
          {categories.map(cat => {
            const catFormats = FORMATS.filter(f => f.category === cat.key);
            const CatIcon = CATEGORY_ICONS[cat.key];
            return (
              <div key={cat.key} className="exp-cat-block">
                <div className="exp-cat-head">
                  <CatIcon size={14} />
                  <h2>{cat.label}</h2>
                  <span className="exp-cat-count">{catFormats.length}</span>
                </div>
                <div className="exp-format-grid">
                  {catFormats.map(f => {
                    const on = selected.has(f.id);
                    return (
                      <button
                        key={f.id}
                        onClick={() => toggle(f.id)}
                        className={`exp-format ${on ? "exp-format--on" : ""}`}
                        style={{ "--fc": f.color } as React.CSSProperties}
                      >
                        <div className="exp-format__stripe" />
                        <div className="exp-format__top">
                          <div>
                            <div className="exp-format__name">{f.label}</div>
                            <div className="exp-format__ext">{f.ext}</div>
                          </div>
                          <div className="exp-format__check">
                            {on && <CheckCircle2 size={16} />}
                          </div>
                        </div>
                        <p className="exp-format__desc">{f.desc}</p>
                        <div className="exp-format__foot">
                          {f.size && <span className="exp-format__size"><HardDrive size={10} /> {f.size}</span>}
                          {f.pro && <span className="exp-format__pro-badge">Pro</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Aside */}
        <aside className="exp-aside">

          {/* Quality */}
          <div className="exp-panel">
            <h3 className="exp-panel__title">Output Quality</h3>
            <div className="exp-quality">
              {QUALITY.map(q => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={`exp-quality-btn ${quality === q ? "exp-quality-btn--on" : ""}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="exp-panel">
            <h3 className="exp-panel__title">Export Summary</h3>
            {[
              { label: "Project",     value: "The Lost Kingdom" },
              { label: "Duration",    value: "8 min" },
              { label: "Quality",     value: quality,  color: "#8b5cf6" },
              { label: "Selected",    value: `${selected.size} format${selected.size !== 1 ? "s" : ""}`, color: "#22c55e" },
              { label: "Est. time",   value: "~3 min", color: "#0ea5e9" },
              { label: "Generation",  value: "Complete", color: "#10b981" },
            ].map(r => (
              <div key={r.label} className="exp-row">
                <span>{r.label}</span>
                <strong style={{ color: (r as {color?: string}).color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          {/* Next step */}
          <div className="exp-panel exp-panel--cta">
            <div className="exp-panel__cta-icon"><Globe size={17} /></div>
            <strong>Ready to publish?</strong>
            <p>Your exports are packaged. Go to Share & Publish to distribute to platforms.</p>
            <button className="exp-cta-btn">
              Go to Share <ChevronRight size={13} />
            </button>
          </div>

        </aside>
      </div>

      <style>{`
        .exp-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        .exp-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(14,165,233,.07), rgba(34,197,94,.04) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .exp-hero__glow {
          position: absolute; top: -50px; left: 60px;
          width: 200px; height: 140px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(14,165,233,.16), transparent 70%);
          pointer-events: none;
        }
        .exp-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #0ea5e9; margin-bottom: 6px;
        }
        .exp-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; line-height: 1.15; }
        .exp-h1-accent {
          background: linear-gradient(90deg, #0ea5e9, #22c55e);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .exp-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .exp-hero__left { flex: 1; min-width: 0; }
        .exp-hero__right { display: flex; gap: 10px; flex-shrink: 0; }
        .exp-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .exp-btn:disabled { opacity: .4; cursor: not-allowed; }
        .exp-btn:not(:disabled):hover { opacity: .88; transform: translateY(-1px); }
        .exp-btn--primary { background: linear-gradient(135deg,#0ea5e9,#22c55e); color: #fff; box-shadow: 0 4px 14px rgba(14,165,233,.3); }
        .exp-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }

        .exp-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .exp-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface); border-left: 3px solid var(--es);
          display: flex; flex-direction: column; gap: 2px;
        }
        .exp-stat strong { font-size: 22px; font-weight: 800; color: var(--es); line-height: 1.1; }
        .exp-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .exp-stat small  { font-size: 10px; color: var(--muted2); }

        .exp-layout { display: grid; grid-template-columns: minmax(0,1fr) 284px; gap: 18px; align-items: start; }
        .exp-main { display: flex; flex-direction: column; gap: 20px; }

        .exp-cat-block {}
        .exp-cat-head {
          display: flex; align-items: center; gap: 7px; margin-bottom: 10px; color: var(--muted);
        }
        .exp-cat-head h2 { font-size: 14px; font-weight: 700; color: var(--text); }
        .exp-cat-count {
          font-size: 10px; font-weight: 800; padding: 1px 6px;
          border-radius: 999px; background: var(--surface2); border: 1px solid var(--border); color: var(--muted);
        }

        .exp-format-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px;
        }
        .exp-format {
          position: relative; overflow: hidden; text-align: left;
          padding: 14px 14px 12px 17px; border-radius: 14px;
          border: 1.5px solid var(--border); background: var(--surface);
          cursor: pointer; transition: border-color .18s, background .18s, transform .15s;
        }
        .exp-format:hover { border-color: var(--fc); transform: translateY(-1px); }
        .exp-format--on {
          border-color: var(--fc);
          background: color-mix(in srgb, var(--fc) 6%, var(--surface));
        }
        .exp-format__stripe {
          position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
          background: var(--fc);
        }
        .exp-format__top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
        .exp-format__name { font-size: 13px; font-weight: 700; }
        .exp-format__ext { font-size: 10.5px; color: var(--muted2); margin-top: 1px; }
        .exp-format__check { color: var(--fc); display: flex; align-items: center; }
        .exp-format__desc { font-size: 11.5px; color: var(--muted); line-height: 1.5; margin-bottom: 8px; }
        .exp-format__foot { display: flex; align-items: center; gap: 8px; }
        .exp-format__size {
          display: flex; align-items: center; gap: 3px;
          font-size: 10.5px; color: var(--muted2); font-weight: 600;
        }
        .exp-format__pro-badge {
          font-size: 9.5px; font-weight: 800; padding: 1px 6px;
          border-radius: 999px; background: rgba(168,85,247,.15); color: #a855f7;
          border: 1px solid rgba(168,85,247,.3);
        }

        .exp-aside { display: flex; flex-direction: column; gap: 14px; }
        .exp-panel { padding: 16px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); }
        .exp-panel__title { font-size: 13px; font-weight: 700; margin-bottom: 14px; }
        .exp-quality { display: flex; gap: 6px; }
        .exp-quality-btn {
          flex: 1; padding: 8px 4px; border-radius: 9px; font-size: 12px; font-weight: 700;
          border: 1.5px solid var(--border); background: var(--surface2); color: var(--muted);
          cursor: pointer; transition: all .15s;
        }
        .exp-quality-btn:hover { border-color: #0ea5e9; color: #0ea5e9; }
        .exp-quality-btn--on { border-color: #0ea5e9; background: rgba(14,165,233,.1); color: #0ea5e9; }
        .exp-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .exp-row:last-child { border-bottom: none; }
        .exp-row span { color: var(--muted); }
        .exp-row strong { font-weight: 700; }
        .exp-panel--cta {
          background: linear-gradient(135deg, rgba(14,165,233,.08), rgba(34,197,94,.05));
          border-color: rgba(14,165,233,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .exp-panel__cta-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 2px;
          background: rgba(14,165,233,.15); color: #0ea5e9;
          display: flex; align-items: center; justify-content: center;
        }
        .exp-panel--cta strong { font-size: 13px; font-weight: 700; }
        .exp-panel--cta p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .exp-cta-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 6px; padding: 9px; border-radius: 10px;
          border: none; cursor: pointer; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #0ea5e9, #22c55e); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(14,165,233,.25);
        }
        .exp-cta-btn:hover { opacity: .88; }

        @media (max-width: 1024px) { .exp-layout { grid-template-columns: 1fr; } }
        @media (max-width: 720px) {
          .exp-stats { grid-template-columns: repeat(3, 1fr); }
          .exp-format-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .exp-stats { grid-template-columns: repeat(2, 1fr); }
          .exp-format-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
