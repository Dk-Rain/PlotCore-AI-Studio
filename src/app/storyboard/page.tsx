"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlignLeft, Plus, Film, Clock, Users, Eye, Sparkles, CheckCircle2,
  Camera, MessageSquare,
} from "lucide-react";
import { mockScenes } from "@/lib/mock-data";
import { readUserScenes } from "@/lib/studio-store";
import type { Scene } from "@/lib/types";

type FilterStatus = "All" | "Generated" | "Reviewed" | "Planned" | "Missing";

const STATUS_COLOR: Record<string, string> = {
  generated: "#10b981",
  reviewed:  "#3b82f6",
  planned:   "#8b5cf6",
  Missing:   "#f59e0b",
};

const STATUS_LABEL: Record<string, string> = {
  generated: "Generated",
  reviewed:  "Reviewed",
  planned:   "Planned",
  Missing:   "Missing",
};

export default function StoryboardPage() {
  const [filter, setFilter] = useState<FilterStatus>("All");
  const [userScenes, setUserScenes] = useState<Scene[]>([]);

  useEffect(() => { setUserScenes(readUserScenes()); }, []);

  /* Combine user + mock scenes */
  const allScenes: (Scene & { isMissing?: boolean })[] = useMemo(() => {
    const combined = [...userScenes, ...mockScenes];
    /* Fill up to 12 with placeholder "Missing" cards */
    const missing = Math.max(0, 12 - combined.length);
    const placeholders = Array.from({ length: missing }).map((_, i) => ({
      id:               `missing-${i}`,
      projectId:        "placeholder",
      number:           combined.length + i + 1,
      title:            "Not planned",
      characters:       [] as string[],
      dialogue:         "Add the next visual beat from the scene list.",
      actions:          "",
      cameraAngle:      "Needs shot",
      expressions:      "",
      environmentId:    "",
      soundEffects:     "",
      backgroundMusic:  "",
      duration:         0,
      status:           "planned" as const,
      isMissing:        true,
    }));
    return [...combined, ...placeholders];
  }, [userScenes]);

  const filtered = useMemo(() => {
    if (filter === "All")       return allScenes;
    if (filter === "Missing")   return allScenes.filter((s) => s.isMissing);
    return allScenes.filter((s) => !s.isMissing && s.status === filter.toLowerCase());
  }, [allScenes, filter]);

  const generatedCount = allScenes.filter((s) => !s.isMissing && s.status === "generated").length;
  const reviewedCount  = allScenes.filter((s) => !s.isMissing && s.status === "reviewed").length;
  const plannedCount   = allScenes.filter((s) => !s.isMissing && s.status === "planned").length;
  const missingCount   = allScenes.filter((s) => s.isMissing).length;
  const totalRuntime   = allScenes.filter((s) => !s.isMissing).reduce((acc, s) => acc + (s.duration ?? 0), 0);
  const runtimeMin     = Math.round(totalRuntime / 60);

  const FILTER_OPTIONS: FilterStatus[] = ["All", "Generated", "Reviewed", "Planned", "Missing"];

  return (
    <div className="sb-page">

      {/* ── Hero ── */}
      <div className="sb-hero">
        <div className="sb-hero__glow" />
        <div className="sb-hero__left">
          <div className="sb-eyebrow"><Film size={10} /> Story Creation · Storyboard</div>
          <h1 className="sb-h1">Storyboard</h1>
          <p className="sb-sub">Review the full visual sequence, missing frames, shot notes, runtime, and production status.</p>
        </div>
        <div className="sb-hero__right">
          <Link href="/scenes" className="sb-btn sb-btn--ghost">
            <AlignLeft size={14} /> Export PDF
          </Link>
          <Link href="/scenes" className="sb-btn sb-btn--primary">
            <Plus size={14} /> Add Frame
          </Link>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="sb-stats">
        {[
          { label: "Total Frames",  value: String(allScenes.length),   color: "#8b5cf6", detail: "Storyboard target" },
          { label: "Generated",     value: String(generatedCount),      color: "#10b981", detail: "Visual frames"    },
          { label: "Planned",       value: String(plannedCount),        color: "#f59e0b", detail: "Pending visuals"  },
          { label: "Runtime",       value: `${runtimeMin || 8}m`,       color: "#06b6d4", detail: "Estimated"        },
        ].map((s) => (
          <div key={s.label} className="sb-stat" style={{ "--sbc": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            <small>{s.detail}</small>
          </div>
        ))}
      </div>

      {/* ── Body ── */}
      <div className="sb-layout">

        {/* Main — frames grid */}
        <div className="sb-main">

          {/* Filter chips */}
          <div className="sb-filter-row">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f}
                className={`sb-chip${filter === f ? " sb-chip--active" : ""}`}
                onClick={() => setFilter(f)}
                style={filter === f ? { borderColor: STATUS_COLOR[f.toLowerCase()] ?? "#8b5cf6", color: STATUS_COLOR[f.toLowerCase()] ?? "#8b5cf6", background: `${STATUS_COLOR[f.toLowerCase()] ?? "#8b5cf6"}15` } : {}}
              >
                {f}
                {f !== "All" && (
                  <span className="sb-chip__count">
                    {f === "Generated" ? generatedCount :
                     f === "Reviewed"  ? reviewedCount  :
                     f === "Planned"   ? plannedCount   : missingCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Frame cards */}
          <div className="sb-grid">
            {filtered.map((scene, idx) => {
              const isMissing = scene.isMissing;
              const color = isMissing ? "#f59e0b" : (STATUS_COLOR[scene.status] ?? "#8b5cf6");
              const label = isMissing ? "Missing" : (STATUS_LABEL[scene.status] ?? scene.status);
              return (
                <div key={scene.id} className={`sb-frame${isMissing ? " sb-frame--missing" : ""}`} style={{ "--fc": color } as React.CSSProperties}>
                  {/* Thumbnail / placeholder */}
                  <div className="sb-frame__thumb" style={{ background: isMissing ? "rgba(245,158,11,0.07)" : `${color}10` }}>
                    {scene.thumbnail ? (
                      <Image src={scene.thumbnail} alt={scene.title} fill sizes="240px" style={{ objectFit: "cover" }} />
                    ) : (
                      <div className="sb-frame__placeholder">
                        {isMissing ? <Plus size={22} style={{ opacity: 0.35 }} /> : <Film size={22} style={{ opacity: 0.3 }} />}
                      </div>
                    )}
                    {/* Status badge */}
                    <span className="sb-frame__badge" style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
                      {label}
                    </span>
                    {/* Frame number */}
                    <span className="sb-frame__num">
                      {String(scene.number ?? idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="sb-frame__body">
                    <h3 className="sb-frame__title">{scene.title}</h3>
                    {!isMissing && (
                      <div className="sb-frame__meta-row">
                        <span><Camera size={9} /> {scene.cameraAngle?.split(",")[0] || "—"}</span>
                        {scene.duration > 0 && <span><Clock size={9} /> {scene.duration}s</span>}
                        {scene.characters.length > 0 && <span><Users size={9} /> {scene.characters.length}</span>}
                      </div>
                    )}
                    <p className="sb-frame__dialogue">
                      {scene.dialogue
                        ? (scene.dialogue.length > 80 ? scene.dialogue.slice(0, 80) + "…" : scene.dialogue)
                        : scene.actions || "No dialogue yet."}
                    </p>
                    {!isMissing && (
                      <Link href="/scenes" className="sb-frame__link">
                        <Eye size={11} /> View Scene
                      </Link>
                    )}
                    {isMissing && (
                      <Link href="/scenes" className="sb-frame__link sb-frame__link--add">
                        <Plus size={11} /> Plan Frame
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aside */}
        <aside className="sb-aside">

          <div className="sb-panel">
            <h3 className="sb-panel__title">Production Summary</h3>
            {[
              { label: "Total Scenes",     value: String(allScenes.filter((s) => !s.isMissing).length),  color: "#8b5cf6" },
              { label: "Generated",        value: String(generatedCount),   color: "#10b981" },
              { label: "Reviewed",         value: String(reviewedCount),    color: "#3b82f6" },
              { label: "Planned",          value: String(plannedCount),     color: "#f59e0b" },
              { label: "Missing Frames",   value: String(missingCount),     color: "#ef4444" },
              { label: "Runtime",          value: `~${runtimeMin || 8} min`,color: "#06b6d4" },
            ].map((r) => (
              <div key={r.label} className="sb-panel__row">
                <span>{r.label}</span>
                <strong style={{ color: r.color }}>{r.value}</strong>
              </div>
            ))}
          </div>

          <div className="sb-panel sb-panel--cta">
            <div className="sb-panel__cta-icon" style={{ background: "rgba(139,92,246,.15)", color: "#8b5cf6" }}>
              <Sparkles size={17} />
            </div>
            <strong>Ready for AI Director?</strong>
            <p>Scan the full storyboard for continuity, voice sync, and visual issues.</p>
            <Link href="/ai-director" className="sb-cta-btn">
              Review with AI Director →
            </Link>
          </div>

          <div className="sb-panel">
            <h3 className="sb-panel__title">Next Steps</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { icon: Film,          label: "Add missing frames",     href: "/scenes"      },
                { icon: CheckCircle2,  label: "Review generated frames",href: "/ai-director" },
                { icon: MessageSquare, label: "Edit dialogue",           href: "/script"      },
                { icon: Eye,           label: "Generate all scenes",     href: "/generate"    },
              ].map(({ icon: Icon, label, href }) => (
                <Link key={label} href={href} className="sb-next-item">
                  <Icon size={13} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </div>

        </aside>
      </div>

      <style>{`
        .sb-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        .sb-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(139,92,246,.07), rgba(6,182,212,.04) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .sb-hero__glow {
          position: absolute; top: -50px; right: 80px;
          width: 200px; height: 140px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(139,92,246,.16), transparent 70%);
          pointer-events: none;
        }
        .sb-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #8b5cf6; margin-bottom: 6px;
        }
        .sb-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; }
        .sb-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .sb-hero__left { flex: 1; min-width: 0; }
        .sb-hero__right { display: flex; gap: 10px; flex-shrink: 0; }
        .sb-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer;
          text-decoration: none; transition: opacity .15s, transform .12s;
        }
        .sb-btn:hover { opacity: .88; transform: translateY(-1px); }
        .sb-btn--primary { background: linear-gradient(135deg,#8b5cf6,#06b6d4); color: #fff; box-shadow: 0 4px 14px rgba(139,92,246,.3); border: none; }
        .sb-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }

        .sb-stats {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .sb-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface); border-left: 3px solid var(--sbc);
          display: flex; flex-direction: column; gap: 2px;
        }
        .sb-stat strong { font-size: 22px; font-weight: 800; color: var(--sbc); line-height: 1.1; }
        .sb-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; }
        .sb-stat small  { font-size: 10px; color: var(--muted2); }

        .sb-layout { display: grid; grid-template-columns: minmax(0,1fr) 272px; gap: 18px; align-items: start; }
        .sb-main { display: flex; flex-direction: column; gap: 16px; }

        .sb-filter-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .sb-chip {
          display: flex; align-items: center; gap: 5px; padding: 6px 14px;
          border-radius: 999px; font-size: 12px; font-weight: 600;
          border: 1px solid var(--border); background: var(--surface);
          color: var(--muted); cursor: pointer; transition: all .15s;
        }
        .sb-chip:hover { border-color: #8b5cf6; color: #8b5cf6; }
        .sb-chip--active { border-color: #8b5cf6; color: #8b5cf6; background: rgba(139,92,246,.1); }
        .sb-chip__count {
          font-size: 10px; font-weight: 800; padding: 1px 5px;
          border-radius: 999px; background: rgba(139,92,246,.15); color: #8b5cf6;
        }

        .sb-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px;
        }
        .sb-frame {
          border: 1.5px solid var(--border); border-radius: 16px;
          background: var(--surface); overflow: hidden;
          transition: border-color .15s, transform .15s;
        }
        .sb-frame:hover { border-color: var(--fc); transform: translateY(-2px); }
        .sb-frame--missing { border-style: dashed; opacity: .7; }

        .sb-frame__thumb {
          position: relative; width: 100%; aspect-ratio: 16/9; overflow: hidden;
        }
        .sb-frame__placeholder {
          position: absolute; inset: 0; display: flex;
          align-items: center; justify-content: center; color: var(--muted);
        }
        .sb-frame__badge {
          position: absolute; top: 8px; right: 8px;
          font-size: 9.5px; font-weight: 700; padding: 2px 7px;
          border-radius: 999px; letter-spacing: .04em;
        }
        .sb-frame__num {
          position: absolute; bottom: 8px; left: 8px;
          font-size: 10px; font-weight: 800; color: rgba(255,255,255,0.75);
          background: rgba(0,0,0,0.45); border-radius: 5px; padding: 2px 6px;
          letter-spacing: .06em;
        }

        .sb-frame__body { padding: 12px; display: flex; flex-direction: column; gap: 6px; }
        .sb-frame__title { font-size: 13px; font-weight: 700; }
        .sb-frame__meta-row {
          display: flex; flex-wrap: wrap; gap: 8px;
          font-size: 10px; color: var(--muted);
        }
        .sb-frame__meta-row span { display: flex; align-items: center; gap: 3px; }
        .sb-frame__dialogue { font-size: 11.5px; color: var(--muted); line-height: 1.55; }
        .sb-frame__link {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 11px; font-weight: 600; color: #8b5cf6;
          text-decoration: none; padding: 4px 0;
          transition: opacity .15s;
        }
        .sb-frame__link:hover { opacity: .75; }
        .sb-frame__link--add { color: #f59e0b; }

        .sb-aside { display: flex; flex-direction: column; gap: 14px; }
        .sb-panel {
          padding: 16px; border: 1px solid var(--border);
          border-radius: 16px; background: var(--surface);
        }
        .sb-panel__title { font-size: 13px; font-weight: 700; margin-bottom: 14px; }
        .sb-panel__row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .sb-panel__row:last-child { border-bottom: none; }
        .sb-panel__row span { color: var(--muted); }
        .sb-panel__row strong { font-weight: 700; }

        .sb-panel--cta {
          display: flex; flex-direction: column; gap: 6px;
          background: linear-gradient(135deg, rgba(139,92,246,.08), rgba(6,182,212,.05));
          border-color: rgba(139,92,246,.3);
        }
        .sb-panel__cta-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 2px;
          display: flex; align-items: center; justify-content: center;
        }
        .sb-panel--cta strong { font-size: 13px; font-weight: 700; }
        .sb-panel--cta p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .sb-cta-btn {
          display: flex; align-items: center; justify-content: center;
          margin-top: 6px; padding: 9px; border-radius: 10px;
          font-size: 13px; font-weight: 700; text-decoration: none;
          background: linear-gradient(135deg, #8b5cf6, #06b6d4); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(139,92,246,.25);
        }
        .sb-cta-btn:hover { opacity: .88; }

        .sb-next-item {
          display: flex; align-items: center; gap: 9px; padding: 9px 10px;
          border-radius: 10px; background: var(--surface2); border: 1px solid var(--border);
          font-size: 12px; color: var(--text2); font-weight: 600; text-decoration: none;
          transition: background .15s, border-color .15s;
        }
        .sb-next-item:hover { background: rgba(139,92,246,.08); border-color: rgba(139,92,246,.3); color: #8b5cf6; }

        @media (max-width: 1024px) {
          .sb-layout { grid-template-columns: 1fr; }
          .sb-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .sb-panel--cta { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .sb-stats { grid-template-columns: repeat(2, 1fr); }
          .sb-grid { grid-template-columns: repeat(2, 1fr); }
          .sb-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .sb-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
