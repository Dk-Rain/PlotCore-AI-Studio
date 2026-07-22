"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus, Search, Grid3x3, List, Film, Clock,
  CheckCircle2, Loader2, Lightbulb, ArrowRight,
  MoreHorizontal, Sparkles, Filter,
} from "lucide-react";
import { mockProjects, recentProjects } from "@/lib/mock-data";
import { readProjects } from "@/lib/project-store";
import type { Project } from "@/lib/types";

const starterProjects = [...mockProjects, ...recentProjects];

type Filter = "All" | "In Progress" | "Planning" | "Completed";
type View   = "grid" | "list";

const statusMap: Record<string, { label: string; color: string; bg: string; Icon: typeof Film }> = {
  "in-progress": { label: "In Progress", color: "#3b82f6", bg: "rgba(59,130,246,0.12)", Icon: Loader2 },
  "planning":    { label: "Planning",    color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  Icon: Lightbulb },
  "completed":   { label: "Completed",   color: "#10b981", bg: "rgba(16,185,129,0.12)", Icon: CheckCircle2 },
};

const genreGradient: Record<string, string> = {
  fantasy:   "linear-gradient(135deg,#4c1d95,#1e1b4b)",
  "sci-fi":  "linear-gradient(135deg,#0c4a6e,#1e3a5f)",
  adventure: "linear-gradient(135deg,#14532d,#1a3a1a)",
  comedy:    "linear-gradient(135deg,#7c1d1d,#3b1515)",
  drama:     "linear-gradient(135deg,#292524,#1c1917)",
  horror:    "linear-gradient(135deg,#450a0a,#1a0000)",
  romance:   "linear-gradient(135deg,#831843,#500724)",
  thriller:  "linear-gradient(135deg,#1f2937,#111827)",
};

const genreEmoji: Record<string, string> = {
  fantasy:"🏰","sci-fi":"🚀",adventure:"🌍",comedy:"😄",
  drama:"🎭",horror:"👻",romance:"💕",thriller:"🔍",
};

export default function ProjectsPage() {
  const [filter,  setFilter]  = useState<Filter>("All");
  const [view,    setView]    = useState<View>("grid");
  const [query,   setQuery]   = useState("");
  const [projects, setProjects] = useState<Project[]>(starterProjects);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setProjects([...readProjects(), ...starterProjects]));
    return () => cancelAnimationFrame(frame);
  }, []);

  const filtered = projects.filter((p) => {
    const matchFilter =
      filter === "All" ||
      (filter === "In Progress" && p.status === "in-progress") ||
      (filter === "Planning"    && p.status === "planning") ||
      (filter === "Completed"   && p.status === "completed");
    const matchQuery =
      query === "" ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.genre.toLowerCase().includes(query.toLowerCase());
    return matchFilter && matchQuery;
  });

  const counts = {
    all:        projects.length,
    inProgress: projects.filter((p) => p.status === "in-progress").length,
    planning:   projects.filter((p) => p.status === "planning").length,
    completed:  projects.filter((p) => p.status === "completed").length,
  };

  return (
    <div className="prj-page">
      {/* ── Page header ── */}
      <div className="prj-header">
        <div className="prj-header__left">
          <span className="prj-eyebrow"><Sparkles size={11} /> Studio Library</span>
          <h1 className="prj-title">Projects</h1>
          <p className="prj-subtitle">Your animated productions — track, continue, and launch from one place.</p>
        </div>
        <Link href="/projects/new" className="prj-new-btn">
          <Plus size={15} /> New Project
        </Link>
      </div>

      {/* ── Stats strip ── */}
      <div className="prj-stats">
        {[
          { label: "Total",       value: counts.all,        color: "#8b5cf6" },
          { label: "In Progress", value: counts.inProgress, color: "#3b82f6" },
          { label: "Planning",    value: counts.planning,   color: "#f59e0b" },
          { label: "Completed",   value: counts.completed,  color: "#10b981" },
        ].map((s) => (
          <div key={s.label} className="prj-stat" style={{ "--s-color": s.color } as React.CSSProperties}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="prj-toolbar">
        {/* Search */}
        <div className="prj-search">
          <Search size={13} className="prj-search__icon" />
          <input
            className="prj-search__input"
            placeholder="Search projects or genre…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Filter chips */}
        <div className="prj-filters">
          <Filter size={12} style={{ color: "var(--muted)", flexShrink: 0 }} />
          {(["All", "In Progress", "Planning", "Completed"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`prj-chip${filter === f ? " prj-chip--on" : ""}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="prj-view-toggle">
          <button onClick={() => setView("grid")} className={view === "grid" ? "active" : ""} title="Grid view">
            <Grid3x3 size={15} />
          </button>
          <button onClick={() => setView("list")} className={view === "list" ? "active" : ""} title="List view">
            <List size={15} />
          </button>
        </div>
      </div>

      {/* ── Empty state ── */}
      {filtered.length === 0 && (
        <div className="prj-empty">
          <Film size={40} />
          <strong>No projects found</strong>
          <span>Try a different filter or search term.</span>
          <Link href="/projects/new" className="prj-new-btn" style={{ marginTop: 8 }}>
            <Plus size={14} /> Create your first project
          </Link>
        </div>
      )}

      {/* ── Grid view ── */}
      {view === "grid" && filtered.length > 0 && (
        <div className="prj-grid">
          {filtered.map((project) => {
            const doneCount = Object.values(project.progress).filter(Boolean).length;
            const total     = Object.values(project.progress).length;
            const pct       = Math.round((doneCount / total) * 100);
            const s         = statusMap[project.status] ?? statusMap["planning"];
            const gradient  = genreGradient[project.genre] ?? genreGradient.drama;
            const emoji     = genreEmoji[project.genre] ?? "🎬";

            return (
              <Link key={project.id} href={`/projects/${project.id}`} className="prj-card">
                {/* Thumbnail */}
                <div className="prj-card__thumb" style={{ background: gradient }}>
                  {project.thumbnail ? (
                    <Image src={project.thumbnail} alt={project.title} fill className="prj-card__img" sizes="360px" />
                  ) : (
                    <span className="prj-card__emoji">{emoji}</span>
                  )}
                  <div className="prj-card__shade" />
                  {/* Status badge */}
                  <span className="prj-card__badge" style={{ color: s.color, background: s.bg }}>
                    <s.Icon size={10} />
                    {s.label}
                  </span>
                  {/* More button */}
                  <button
                    className="prj-card__more"
                    onClick={(e) => e.preventDefault()}
                    title="Options"
                  >
                    <MoreHorizontal size={14} />
                  </button>
                </div>

                {/* Body */}
                <div className="prj-card__body">
                  <div className="prj-card__meta">
                    <span>{project.type.replace("-", " ")}</span>
                    <span className="prj-card__dot" />
                    <span className="prj-card__genre">{emoji} {project.genre}</span>
                  </div>
                  <h3 className="prj-card__title">{project.title}</h3>

                  {/* Progress */}
                  <div className="prj-card__progress-row">
                    <div className="prj-card__bar">
                      <div
                        className="prj-card__bar-fill"
                        style={{ width: `${pct}%`, background: s.color }}
                      />
                    </div>
                    <span className="prj-card__pct">{pct}%</span>
                  </div>

                  {/* Footer */}
                  <div className="prj-card__foot">
                    <span className="prj-card__stat"><Film size={10} /> {project.scenes} scenes</span>
                    <span className="prj-card__stat"><Clock size={10} /> {project.duration} min</span>
                    <ArrowRight size={12} className="prj-card__arrow" />
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Add card */}
          <Link href="/projects/new" className="prj-card prj-card--add">
            <Plus size={22} />
            <span>New Project</span>
          </Link>
        </div>
      )}

      {/* ── List view ── */}
      {view === "list" && filtered.length > 0 && (
        <div className="prj-list">
          {filtered.map((project) => {
            const doneCount = Object.values(project.progress).filter(Boolean).length;
            const total     = Object.values(project.progress).length;
            const pct       = Math.round((doneCount / total) * 100);
            const s         = statusMap[project.status] ?? statusMap["planning"];
            const gradient  = genreGradient[project.genre] ?? genreGradient.drama;
            const emoji     = genreEmoji[project.genre] ?? "🎬";

            return (
              <Link key={project.id} href={`/projects/${project.id}`} className="prj-row">
                {/* Mini thumb */}
                <div className="prj-row__thumb" style={{ background: gradient }}>
                  {project.thumbnail
                    ? <Image src={project.thumbnail} alt="" fill className="prj-card__img" sizes="64px" />
                    : <span style={{ fontSize: 20 }}>{emoji}</span>
                  }
                </div>

                <div className="prj-row__info">
                  <h3>{project.title}</h3>
                  <span>{project.type.replace("-", " ")} · {project.genre}</span>
                </div>

                <span className="prj-row__badge" style={{ color: s.color, background: s.bg }}>
                  <s.Icon size={10} /> {s.label}
                </span>

                <div className="prj-row__bar-wrap">
                  <div className="prj-card__bar">
                    <div className="prj-card__bar-fill" style={{ width: `${pct}%`, background: s.color }} />
                  </div>
                  <span className="prj-card__pct">{pct}%</span>
                </div>

                <div className="prj-row__stats">
                  <span><Film size={11} /> {project.scenes}</span>
                  <span><Clock size={11} /> {project.duration}m</span>
                </div>

                <ArrowRight size={14} className="prj-row__arrow" />
              </Link>
            );
          })}
        </div>
      )}

      <style>{`
        .prj-page { max-width: 1180px; margin: 0 auto; padding: 24px 0 48px; color: var(--text); }

        /* Header */
        .prj-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 16px; margin-bottom: 24px; flex-wrap: wrap;
        }
        .prj-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: 0.1em;
          text-transform: uppercase; color: #8b5cf6; margin-bottom: 6px;
        }
        .prj-title  { font-size: 28px; font-weight: 800; line-height: 1.1; margin-bottom: 4px; }
        .prj-subtitle { font-size: 13.5px; color: var(--muted); max-width: 520px; }
        .prj-new-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 9px 18px; border-radius: 10px; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          color: #fff; border: none; cursor: pointer; text-decoration: none;
          white-space: nowrap; transition: opacity 0.16s, transform 0.16s;
          box-shadow: 0 4px 14px rgba(109,40,217,0.35);
        }
        .prj-new-btn:hover { opacity: 0.88; transform: translateY(-1px); }

        /* Stats */
        .prj-stats {
          display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 20px;
        }
        .prj-stat {
          padding: 16px; border-radius: 12px;
          background: var(--surface); border: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 3px;
          border-left: 3px solid var(--s-color);
        }
        .prj-stat strong { font-size: 26px; font-weight: 800; color: var(--s-color); line-height: 1; }
        .prj-stat span   { font-size: 11px; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.07em; }

        /* Toolbar */
        .prj-toolbar {
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 22px;
        }
        .prj-search {
          position: relative; flex: 1; min-width: 200px; max-width: 340px;
        }
        .prj-search__icon {
          position: absolute; left: 11px; top: 50%; transform: translateY(-50%);
          color: var(--muted2); pointer-events: none;
        }
        .prj-search__input {
          width: 100%; padding: 8px 12px 8px 32px;
          border-radius: 9px; background: var(--surface2);
          border: 1.5px solid var(--border); color: var(--text);
          font-family: inherit; font-size: 13px; outline: none;
          transition: border-color 0.15s;
        }
        .prj-search__input:focus { border-color: #8b5cf6; }
        .prj-search__input::placeholder { color: var(--muted2); }

        .prj-filters { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .prj-chip {
          padding: 5px 12px; border-radius: 999px; border: 1px solid var(--border);
          background: var(--surface); color: var(--muted);
          font-size: 12px; font-weight: 600; cursor: pointer;
          transition: all 0.15s; white-space: nowrap;
        }
        .prj-chip:hover { border-color: #8b5cf6; color: #8b5cf6; background: rgba(139,92,246,0.07); }
        .prj-chip--on   { background: rgba(139,92,246,0.12); border-color: rgba(139,92,246,0.35); color: #8b5cf6; font-weight: 700; }

        .prj-view-toggle {
          display: flex; border: 1px solid var(--border); border-radius: 9px; overflow: hidden; flex-shrink: 0;
        }
        .prj-view-toggle button {
          width: 34px; height: 34px; background: var(--surface);
          border: none; color: var(--muted); cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.15s, color 0.15s;
        }
        .prj-view-toggle button.active { background: rgba(139,92,246,0.12); color: #8b5cf6; }
        .prj-view-toggle button:hover:not(.active) { background: var(--surface2); color: var(--text); }

        /* Grid */
        .prj-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 18px;
        }
        .prj-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 16px; overflow: hidden; text-decoration: none; color: var(--text);
          display: flex; flex-direction: column;
          transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
        }
        .prj-card:hover {
          border-color: rgba(139,92,246,0.45);
          box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          transform: translateY(-3px);
        }
        .prj-card--add {
          min-height: 200px; border-style: dashed; border-color: var(--border2);
          align-items: center; justify-content: center; gap: 8px;
          color: var(--muted); font-size: 13px; font-weight: 600;
          flex-direction: column;
        }
        .prj-card--add:hover { color: #8b5cf6; border-color: #8b5cf6; background: rgba(139,92,246,0.05); transform: none; }

        .prj-card__thumb {
          position: relative; height: 148px; overflow: hidden; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .prj-card__img  { object-fit: cover; }
        .prj-card__emoji { font-size: 48px; opacity: 0.25; }
        .prj-card__shade {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%);
        }
        .prj-card__badge {
          position: absolute; top: 10px; left: 10px;
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 8px; border-radius: 999px;
          font-size: 10px; font-weight: 700; backdrop-filter: blur(6px);
        }
        .prj-card__more {
          position: absolute; top: 8px; right: 8px;
          width: 28px; height: 28px; border-radius: 8px;
          background: rgba(0,0,0,0.35); border: none; color: rgba(255,255,255,0.8);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; opacity: 0; transition: opacity 0.15s;
        }
        .prj-card:hover .prj-card__more { opacity: 1; }

        .prj-card__body { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
        .prj-card__meta {
          display: flex; align-items: center; gap: 5px;
          font-size: 10.5px; color: var(--muted2); text-transform: capitalize;
        }
        .prj-card__dot { width: 3px; height: 3px; border-radius: 50%; background: var(--muted2); flex-shrink: 0; }
        .prj-card__genre { color: var(--muted); }
        .prj-card__title { font-size: 14px; font-weight: 700; line-height: 1.3; }

        .prj-card__progress-row { display: flex; align-items: center; gap: 8px; }
        .prj-card__bar { flex: 1; height: 5px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .prj-card__bar-fill { height: 100%; border-radius: 99px; transition: width 0.4s ease; }
        .prj-card__pct { font-size: 10px; font-weight: 700; color: var(--muted); flex-shrink: 0; }

        .prj-card__foot {
          display: flex; align-items: center; gap: 10px;
          font-size: 11px; color: var(--muted2); margin-top: auto;
        }
        .prj-card__stat { display: flex; align-items: center; gap: 4px; }
        .prj-card__arrow { margin-left: auto; color: var(--muted2); transition: transform 0.15s; }
        .prj-card:hover .prj-card__arrow { transform: translateX(3px); color: #8b5cf6; }

        /* List view */
        .prj-list { display: flex; flex-direction: column; gap: 8px; }
        .prj-row {
          display: flex; align-items: center; gap: 14px;
          padding: 12px 16px; border-radius: 12px;
          background: var(--surface); border: 1px solid var(--border);
          text-decoration: none; color: var(--text);
          transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
        }
        .prj-row:hover {
          border-color: rgba(139,92,246,0.4);
          box-shadow: 0 4px 18px rgba(0,0,0,0.07);
          transform: translateX(3px);
        }
        .prj-row__thumb {
          width: 52px; height: 52px; border-radius: 10px; flex-shrink: 0;
          overflow: hidden; position: relative;
          display: flex; align-items: center; justify-content: center;
        }
        .prj-row__info { flex: 1; min-width: 0; }
        .prj-row__info h3 { font-size: 13.5px; font-weight: 700; margin-bottom: 2px; }
        .prj-row__info span { font-size: 11px; color: var(--muted); text-transform: capitalize; }
        .prj-row__badge {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 9px; border-radius: 999px;
          font-size: 10.5px; font-weight: 700; flex-shrink: 0;
          white-space: nowrap;
        }
        .prj-row__bar-wrap { display: flex; align-items: center; gap: 8px; width: 120px; flex-shrink: 0; }
        .prj-row__stats {
          display: flex; gap: 10px; font-size: 11.5px; color: var(--muted);
          flex-shrink: 0;
        }
        .prj-row__stats span { display: flex; align-items: center; gap: 4px; }
        .prj-row__arrow { color: var(--muted2); flex-shrink: 0; transition: transform 0.15s, color 0.15s; }
        .prj-row:hover .prj-row__arrow { transform: translateX(4px); color: #8b5cf6; }

        /* Empty */
        .prj-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 10px; padding: 80px 20px; color: var(--muted); text-align: center;
        }
        .prj-empty svg { opacity: 0.3; }
        .prj-empty strong { font-size: 16px; color: var(--text); }
        .prj-empty span   { font-size: 13px; }

        /* Responsive */
        @media (max-width: 860px) {
          .prj-stats { grid-template-columns: repeat(2,1fr); }
          .prj-grid  { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 560px) {
          .prj-page { padding: 16px 0 40px; }
          .prj-stats { grid-template-columns: repeat(2,1fr); gap: 8px; }
          .prj-grid  { grid-template-columns: 1fr; }
          .prj-toolbar { gap: 8px; }
          .prj-search { max-width: 100%; }
          .prj-row__bar-wrap { display: none; }
          .prj-row__stats    { display: none; }
        }
      `}</style>
    </div>
  );
}
