import React from "react";
import { Film, Clock, MoreHorizontal } from "lucide-react";
import { Project, WorkflowProgress } from "@/lib/types";
import Link from "next/link";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  completed:     { label: "Completed",   color: "#059669", bg: "rgba(5,150,105,0.1)"  },
  "in-progress": { label: "In Progress", color: "#2563eb", bg: "rgba(37,99,235,0.1)"  },
  planning:      { label: "Planning",    color: "#d97706", bg: "rgba(217,119,6,0.1)"  },
  archived:      { label: "Archived",    color: "#6b63a3", bg: "rgba(107,99,163,0.1)" },
};

const genreGradients: Record<string, string> = {
  fantasy:   "linear-gradient(145deg, #1a0a3d 0%, #0f0720 100%)",
  "sci-fi":  "linear-gradient(145deg, #0c2a4e 0%, #0a1830 100%)",
  adventure: "linear-gradient(145deg, #0a2010 0%, #061408 100%)",
  comedy:    "linear-gradient(145deg, #3b0a0a 0%, #200505 100%)",
  drama:     "linear-gradient(145deg, #1a1510 0%, #100d08 100%)",
  horror:    "linear-gradient(145deg, #1a0000 0%, #0d0000 100%)",
  romance:   "linear-gradient(145deg, #3d0820 0%, #200510 100%)",
  thriller:  "linear-gradient(145deg, #0a0d14 0%, #060810 100%)",
};

const genreEmoji: Record<string, string> = {
  fantasy: "🏰", "sci-fi": "🚀", adventure: "🌍", comedy: "😄",
  drama: "🎭", horror: "👻", romance: "💕", thriller: "🔍",
};

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (h < 1)  return "Just now";
  if (h < 24) return `${h}h ago`;
  return `${d}d ago`;
}

function getPct(progress: WorkflowProgress): number {
  const vals = Object.values(progress) as boolean[];
  return Math.round((vals.filter(Boolean).length / vals.length) * 100);
}

export function ProjectCard({ project }: { project: Project }) {
  const status   = statusConfig[project.status] ?? statusConfig.planning;
  const pct      = getPct(project.progress);
  const gradient = genreGradients[project.genre] ?? genreGradients.drama;
  const emoji    = genreEmoji[project.genre] ?? "🎬";

  return (
    <Link href={`/projects/${project.id}`} className="pc-link">
      <div className="card card-interactive pc-card">
        {/* Thumbnail */}
        <div className="pc-thumb" style={{ background: gradient }}>
          <div className="pc-thumb__grid" />
          <div className="pc-thumb__emoji">{emoji}</div>
          <div className="pc-thumb__status-badge" style={{ background: status.bg, color: status.color, border: `1px solid ${status.color}40` }}>
            {status.label}
          </div>
          <div className="pc-thumb__genre-badge">{project.genre}</div>
        </div>

        {/* Info */}
        <div className="pc-info">
          <div className="pc-info__hd">
            <h3 className="pc-info__title">{project.title}</h3>
            <button className="pc-info__more-btn" onClick={e => e.preventDefault()}>
              <MoreHorizontal size={14} />
            </button>
          </div>
          <div className="pc-info__meta">
            <span className="pc-info__meta-item"><Film size={10} />{project.scenes}</span>
            <span className="pc-info__meta-item"><Clock size={10} />{project.duration}m</span>
            <span className="pc-info__meta-time">{timeAgo(project.updatedAt)}</span>
          </div>
          <div>
            <div className="pc-info__progress-hd">
              <span className="pc-info__progress-label">Progress</span>
              <span className="pc-info__progress-pct" style={{ color: status.color }}>{pct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ inlineSize: `${pct}%`, background: `linear-gradient(90deg, ${status.color}, ${status.color}bb)` }} />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function ProjectListItem({ project }: { project: Project }) {
  const status   = statusConfig[project.status] ?? statusConfig.planning;
  const gradient = genreGradients[project.genre] ?? genreGradients.drama;
  const emoji    = genreEmoji[project.genre] ?? "🎬";
  const pct      = getPct(project.progress);

  return (
    <Link href={`/projects/${project.id}`} className="pli-link">
      <div className="pli-item">
        <div className="pli-item__thumb" style={{ background: gradient }}>{emoji}</div>
        <div className="pli-item__body">
          <div className="pli-item__title">{project.title}</div>
          <div className="pli-item__meta">
            <span>{project.scenes} Scenes</span><span>·</span><span>{project.duration} min</span>
          </div>
          <div className="progress-track pli-item__bar">
            <div className="progress-fill" style={{ inlineSize: `${pct}%`, background: status.color }} />
          </div>
        </div>
        <div className="pli-item__right">
          <span className="pli-item__badge" style={{ background: status.bg, color: status.color }}>
            {status.label}
          </span>
          <div className="pli-item__time">{timeAgo(project.updatedAt)}</div>
        </div>
      </div>
    </Link>
  );
}

/* ─── scoped component styles ─── */
const _styles = `
  .pc-link  { text-decoration: none; display: block; }
  .pc-card  { overflow: hidden; cursor: pointer; }

  .pc-thumb {
    position: relative; aspect-ratio: 16/9; overflow: hidden;
  }
  .pc-thumb__grid {
    position: absolute; inset: 0; opacity: 0.07;
    background-image:
      linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px);
    background-size: 20px 20px;
  }
  .pc-thumb__emoji {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 36px; opacity: 0.35;
    transition: opacity 0.2s;
  }
  .pc-card:hover .pc-thumb__emoji { opacity: 0.55; }
  .pc-thumb__status-badge {
    position: absolute; top: 8px; left: 8px;
    font-size: 10px; font-weight: 700;
    padding: 2px 8px; border-radius: var(--r-full);
    backdrop-filter: blur(8px);
  }
  .pc-thumb__genre-badge {
    position: absolute; bottom: 8px; right: 8px;
    font-size: 10px; font-weight: 500;
    padding: 2px 6px; border-radius: var(--r-sm);
    background: rgba(0,0,0,0.55); color: rgba(255,255,255,0.75);
  }

  .pc-info { padding: 12px; }
  .pc-info__hd {
    display: flex; align-items: flex-start;
    justify-content: space-between; gap: 4px; margin-bottom: 8px;
  }
  .pc-info__title {
    font-size: 13px; font-weight: 600; color: var(--text);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    flex: 1; line-height: 1.3;
  }
  .pc-info__more-btn {
    background: none; border: none; color: var(--muted2);
    cursor: pointer; padding: 2px; flex-shrink: 0; display: flex;
  }
  .pc-info__meta {
    display: flex; align-items: center; gap: 10px;
    font-size: 11px; color: var(--muted); margin-bottom: 10px;
  }
  .pc-info__meta-item { display: flex; align-items: center; gap: 3px; }
  .pc-info__meta-time { margin-left: auto; }
  .pc-info__progress-hd {
    display: flex; justify-content: space-between;
    font-size: 10px; margin-bottom: 4px;
  }
  .pc-info__progress-label { color: var(--muted); }
  .pc-info__progress-pct   { font-weight: 700; }

  .pli-link { text-decoration: none; display: block; }
  .pli-item {
    display: flex; align-items: center; gap: 12px;
    padding: 12px; border-radius: var(--r-lg);
    cursor: pointer;
    border: 1px solid transparent;
    transition: background 0.15s, border-color 0.15s;
  }
  .pli-item:hover { background: var(--surface); border-color: var(--border); }
  .pli-item__thumb {
    width: 44px; height: 44px; border-radius: var(--r-md);
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; flex-shrink: 0; overflow: hidden; opacity: 0.9;
  }
  .pli-item__body { flex: 1; min-width: 0; }
  .pli-item__title {
    font-size: 13px; font-weight: 600; color: var(--text);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    margin-bottom: 3px;
  }
  .pli-item__meta {
    font-size: 11px; color: var(--muted);
    display: flex; gap: 6px; margin-bottom: 6px;
  }
  .pli-item__bar { width: 110px; }
  .pli-item__right { text-align: right; flex-shrink: 0; }
  .pli-item__badge {
    display: block; font-size: 10px; font-weight: 700;
    padding: 2px 8px; border-radius: var(--r-full);
    margin-bottom: 4px;
  }
  .pli-item__time { font-size: 11px; color: var(--muted); }
`;

// Inject styles once (client-side component)
if (typeof document !== "undefined") {
  const id = "plotcore-project-card-styles";
  if (!document.getElementById(id)) {
    const tag = document.createElement("style");
    tag.id = id;
    tag.textContent = _styles;
    document.head.appendChild(tag);
  }
}
