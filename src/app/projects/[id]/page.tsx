"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft, Play, Share2, Download, MoreHorizontal,
  Film, Clock, Users, Globe, FileText, Eye, Sparkles, CheckCircle2,
  Pencil, Plus, BarChart2, Calendar, Zap,
  BookOpen, ListVideo, ArrowRight, Mic2,
} from "lucide-react";
import { mockProjects, recentProjects, mockCharacters, mockScenes } from "@/lib/mock-data";
import { readProjects } from "@/lib/project-store";
import type { Project } from "@/lib/types";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

const starterProjects = [...mockProjects, ...recentProjects];

const genreGradients: Record<string, string> = {
  fantasy:   "linear-gradient(135deg, #4c1d95 0%, #1e1b4b 100%)",
  "sci-fi":  "linear-gradient(135deg, #0c4a6e 0%, #1e3a5f 100%)",
  adventure: "linear-gradient(135deg, #1a3a1a 0%, #14532d 100%)",
  comedy:    "linear-gradient(135deg, #3b1515 0%, #7c1d1d 100%)",
  drama:     "linear-gradient(135deg, #1c1917 0%, #292524 100%)",
  horror:    "linear-gradient(135deg, #1a0000 0%, #450a0a 100%)",
  romance:   "linear-gradient(135deg, #500724 0%, #831843 100%)",
  thriller:  "linear-gradient(135deg, #111827 0%, #1f2937 100%)",
};

const genreAccent: Record<string, string> = {
  fantasy: "#8b5cf6", "sci-fi": "#3b82f6", adventure: "#10b981",
  comedy: "#f59e0b", drama: "#ec4899", horror: "#ef4444",
  romance: "#f43f5e", thriller: "#64748b",
};

const genreEmoji: Record<string, string> = {
  fantasy: "🏰", "sci-fi": "🚀", adventure: "🌍", comedy: "😄",
  drama: "🎭", horror: "👻", romance: "💕", thriller: "🔍",
};

const statusConfig: Record<string, { label: string; color: string; bg: string; variant: "success" | "info" | "warning" | "default" }> = {
  completed:     { label: "Completed",   color: "#10b981", bg: "#10b98118", variant: "success" },
  "in-progress": { label: "In Progress", color: "#3b82f6", bg: "#3b82f618", variant: "info"    },
  planning:      { label: "Planning",    color: "#f59e0b", bg: "#f59e0b18", variant: "warning"  },
  archived:      { label: "Archived",    color: "#8b8ba8", bg: "#8b8ba818", variant: "default"  },
};

const workflowSteps = [
  { key: "characters", label: "Characters", icon: Users,    color: "#8b5cf6", href: "/characters" },
  { key: "voices",     label: "Voices",     icon: Mic2,     color: "#a855f7", href: "/voices"     },
  { key: "worlds",     label: "Worlds",     icon: Globe,    color: "#3b82f6", href: "/worlds"     },
  { key: "script",     label: "Script",     icon: FileText, color: "#10b981", href: "/script"     },
  { key: "scenes",     label: "Scenes",     icon: Film,     color: "#f59e0b", href: "/scenes"     },
  { key: "review",     label: "Review",     icon: Eye,      color: "#ef4444", href: "/ai-director"},
  { key: "generate",   label: "Generate",   icon: Sparkles, color: "#ec4899", href: "/generate"   },
] as const;

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [projects, setProjects] = useState<Project[]>(starterProjects);
  const [activeTab, setActiveTab] = useState<"overview" | "scenes" | "characters">("overview");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setProjects([...readProjects(), ...starterProjects]));
    return () => cancelAnimationFrame(frame);
  }, []);

  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center">
        <div className="text-5xl mb-4">🎬</div>
        <h2 className="text-xl font-bold text-(--text) mb-2">Project not found</h2>
        <p className="text-(--muted) mb-6">This project does not exist or has been removed.</p>
        <Link href="/projects">
          <Button variant="secondary"><ChevronLeft size={14} /> Back to Projects</Button>
        </Link>
      </div>
    );
  }

  const status      = statusConfig[project.status] ?? statusConfig.planning;
  const gradient    = genreGradients[project.genre] ?? genreGradients.drama;
  const accent      = genreAccent[project.genre] ?? "#8b5cf6";
  const emoji       = genreEmoji[project.genre] ?? "🎬";
  const progressKeys = Object.keys(project.progress) as (keyof typeof project.progress)[];
  const doneCount   = progressKeys.filter((k) => project.progress[k]).length;
  const progressPct = Math.round((doneCount / progressKeys.length) * 100);
  const scenes      = mockScenes.filter((s) => s.projectId === project.id);

  const formatDate = (d: Date | string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="pd-root">

      {/* ── Breadcrumb ── */}
      <div className="pd-breadcrumb">
        <Link href="/projects" className="pd-breadcrumb__back">
          <ChevronLeft size={14} /> Projects
        </Link>
        <span className="pd-breadcrumb__sep">/</span>
        <span className="pd-breadcrumb__current">{project.title}</span>
      </div>

      {/* ══ HERO BANNER ══ */}
      <div className="pd-hero" style={{ background: gradient }}>
        {/* Grid overlay */}
        <div className="pd-hero__grid" />
        {/* Radial glow */}
        <div className="pd-hero__glow" style={{ background: `radial-gradient(ellipse 60% 80% at 50% 120%, ${accent}55, transparent 70%)` }} />
        {/* Giant emoji watermark */}
        <div className="pd-hero__watermark">{emoji}</div>
        {/* Bottom fade */}
        <div className="pd-hero__fade" />

        {/* Content */}
        <div className="pd-hero__content">
          <div className="pd-hero__left">
            {/* Status + meta */}
            <div className="pd-hero__meta">
              <span className="pd-hero__status-badge" style={{ color: status.color, background: `${status.color}25`, border: `1px solid ${status.color}44` }}>
                <span className="pd-hero__status-dot" style={{ background: status.color }} />
                {status.label}
              </span>
              <span className="pd-hero__type-tag">
                {project.type.replace(/-/g, " ")} · {project.genre}
              </span>
            </div>
            <h1 className="pd-hero__title">{project.title}</h1>
            {project.description && (
              <p className="pd-hero__desc">{project.description}</p>
            )}
            {/* Inline stats */}
            <div className="pd-hero__stats">
              <span><Film size={12} /> {project.scenes} scenes</span>
              <span className="pd-hero__stat-dot" />
              <span><Clock size={12} /> {project.duration} min</span>
              <span className="pd-hero__stat-dot" />
              <span><Users size={12} /> {mockCharacters.length} characters</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pd-hero__actions">
            <button className="pd-hero__icon-btn" title="Share"><Share2 size={15} /></button>
            <button className="pd-hero__icon-btn" title="Download"><Download size={15} /></button>
            <button className="pd-hero__icon-btn" title="More options"><MoreHorizontal size={15} /></button>
            <Link href="/generate" className="pd-hero__generate-btn">
              <Play size={13} fill="currentColor" /> Generate
            </Link>
          </div>
        </div>
      </div>

      {/* ══ PROGRESS RIBBON ══ */}
      <div className="pd-ribbon">
        <div className="pd-ribbon__left">
          <span className="pd-ribbon__label">Overall Progress</span>
          <div className="pd-ribbon__bar">
            <div className="pd-ribbon__fill" style={{ width: `${progressPct}%`, background: `linear-gradient(90deg, ${accent}, ${status.color})` }} />
          </div>
        </div>
        <div className="pd-ribbon__pct" style={{ color: status.color }}>{progressPct}%</div>
        <div className="pd-ribbon__count">{doneCount}/{progressKeys.length} steps</div>
      </div>

      {/* ══ STATS STRIP ══ */}
      <div className="pd-stats">
        {[
          { icon: Film,      label: "Scenes",     value: project.scenes,           color: "#8b5cf6" },
          { icon: Clock,     label: "Duration",    value: `${project.duration} min`,color: "#3b82f6" },
          { icon: Users,     label: "Characters",  value: mockCharacters.length,    color: "#10b981" },
          { icon: BarChart2, label: "Progress",    value: `${progressPct}%`,        color: status.color },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="pd-stat" style={{ "--sc": color } as React.CSSProperties}>
            <div className="pd-stat__icon">
              <Icon size={17} />
            </div>
            <div className="pd-stat__body">
              <span className="pd-stat__label">{label}</span>
              <strong className="pd-stat__value">{value}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* ══ TABS ══ */}
      <div className="pd-tabs">
        {(["overview", "scenes", "characters"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pd-tab${activeTab === tab ? " pd-tab--active" : ""}`}
            style={activeTab === tab ? ({ "--ta": accent } as React.CSSProperties) : {}}
          >
            {tab === "overview"    && <BarChart2 size={13} />}
            {tab === "scenes"      && <Film size={13} />}
            {tab === "characters"  && <Users size={13} />}
            <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
            {tab === "scenes"     && <span className="pd-tab__badge">{scenes.length}</span>}
            {tab === "characters" && <span className="pd-tab__badge">{mockCharacters.length}</span>}
          </button>
        ))}
      </div>

      {/* ══ OVERVIEW TAB ══ */}
      {activeTab === "overview" && (
        <div className="pd-overview">

          {/* ── LEFT COLUMN ── */}
          <div className="pd-overview__main">

            {/* Production Workflow */}
            <div className="pd-card">
              <div className="pd-card__head">
                <div>
                  <h2 className="pd-card__title">Production Workflow</h2>
                  <p className="pd-card__sub">{doneCount} of {progressKeys.length} steps complete</p>
                </div>
                <span className="pd-card__pct" style={{ color: status.color }}>{progressPct}%</span>
              </div>

              {/* Master progress bar */}
              <div className="pd-wf-bar">
                <div className="pd-wf-bar__fill" style={{ width: `${progressPct}%`, background: `linear-gradient(90deg, ${accent}cc, ${status.color})` }} />
              </div>

              {/* Step tiles */}
              <div className="pd-wf-steps">
                {workflowSteps.map((step, idx) => {
                  const done = project.progress[step.key as keyof typeof project.progress];
                  const Icon = step.icon;
                  const isNext = !done && doneCount === idx;
                  return (
                    <Link key={step.key} href={step.href} className={`pd-wf-step${done ? " pd-wf-step--done" : ""}${isNext ? " pd-wf-step--next" : ""}`}
                      style={isNext ? { borderColor: step.color, background: `${step.color}0e` } as React.CSSProperties : {}}>
                      {/* Step number */}
                      <div className="pd-wf-step__num" style={{
                        background: done ? `${step.color}22` : isNext ? `${step.color}22` : "var(--border)",
                        color: done || isNext ? step.color : "var(--muted)",
                      }}>
                        {done ? <CheckCircle2 size={14} /> : <Icon size={13} />}
                      </div>
                      <span className="pd-wf-step__label">{step.label}</span>
                      {isNext && <span className="pd-wf-step__next-tag" style={{ background: `${step.color}22`, color: step.color }}>Next</span>}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pd-card">
              <div className="pd-card__head">
                <h2 className="pd-card__title">Quick Actions</h2>
              </div>
              <div className="pd-actions-grid">
                {[
                  { icon: Pencil,    label: "Edit Script",     sub: "Continue writing",   href: "/script",       color: "#8b5cf6" },
                  { icon: Film,      label: "Add Scene",        sub: "Plan next scene",    href: "/scenes",       color: "#3b82f6" },
                  { icon: Eye,       label: "AI Director",      sub: "Check consistency",  href: "/ai-director",  color: "#f59e0b" },
                  { icon: Sparkles,  label: "Generate Preview", sub: "Render scenes",      href: "/generate",     color: "#10b981" },
                  { icon: ListVideo, label: "Render Queue",     sub: "View queue status",  href: "/render-queue", color: "#ec4899" },
                  { icon: BookOpen,  label: "Storyboard",       sub: "Visual planning",    href: "/storyboard",   color: "#a855f7" },
                ].map(({ icon: Icon, label, sub, href, color }) => (
                  <Link key={label} href={href} className="pd-action">
                    <div className="pd-action__icon" style={{ background: `${color}18`, color }}>
                      <Icon size={17} />
                    </div>
                    <div className="pd-action__body">
                      <strong>{label}</strong>
                      <span>{sub}</span>
                    </div>
                    <ArrowRight size={12} className="pd-action__arrow" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="pd-overview__side">

            {/* Project Info */}
            <div className="pd-card">
              <div className="pd-card__head">
                <h2 className="pd-card__title">Project Info</h2>
              </div>
              <div className="pd-info-list">
                {[
                  { label: "Status",   value: status.label,               color: status.color },
                  { label: "Type",     value: project.type.replace(/-/g, " ") },
                  { label: "Genre",    value: `${emoji} ${project.genre}` },
                  { label: "Scenes",   value: `${project.scenes} planned` },
                  { label: "Duration", value: `~${project.duration} min`  },
                  { label: "Created",  value: formatDate(project.createdAt) },
                  { label: "Updated",  value: formatDate(project.updatedAt) },
                ].map(({ label, value, color }) => (
                  <div key={label} className="pd-info-row">
                    <span className="pd-info-row__key">{label}</span>
                    <span className="pd-info-row__val" style={color ? { color } : {}}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="pd-card">
              <div className="pd-card__head">
                <h2 className="pd-card__title">Recent Activity</h2>
              </div>
              <div className="pd-activity">
                {[
                  { icon: "✏️", text: "Edited Act 2 dialogue",      time: "2h ago" },
                  { icon: "🤖", text: "AI Director scan completed",  time: "6h ago" },
                  { icon: "🎬", text: "Scene 4 generated",           time: "1d ago" },
                  { icon: "👥", text: "Character Sarah updated",     time: "2d ago" },
                ].map(({ icon, text, time }, i) => (
                  <div key={i} className="pd-activity__row">
                    <div className="pd-activity__dot" />
                    <span className="pd-activity__icon">{icon}</span>
                    <div className="pd-activity__body">
                      <p>{text}</p>
                      <span>{time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="pd-card">
              <div className="pd-card__head">
                <h2 className="pd-card__title">Timeline</h2>
              </div>
              <div className="pd-timeline">
                <div className="pd-timeline__row">
                  <div className="pd-timeline__icon"><Calendar size={13} /></div>
                  <div>
                    <span className="pd-timeline__label">Created</span>
                    <strong className="pd-timeline__date">{formatDate(project.createdAt)}</strong>
                  </div>
                </div>
                <div className="pd-timeline__connector" />
                <div className="pd-timeline__row">
                  <div className="pd-timeline__icon"><Zap size={13} /></div>
                  <div>
                    <span className="pd-timeline__label">Last modified</span>
                    <strong className="pd-timeline__date">{formatDate(project.updatedAt)}</strong>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ══ SCENES TAB ══ */}
      {activeTab === "scenes" && (
        <div className="pd-tab-pane">
          <div className="pd-tab-pane__head">
            <p className="pd-tab-pane__count">
              {scenes.length > 0 ? `${scenes.length} scene${scenes.length !== 1 ? "s" : ""} planned` : "No scenes yet"}
            </p>
            <Link href="/scenes">
              <button className="pd-add-btn"><Plus size={13} /> Add Scene</button>
            </Link>
          </div>

          {scenes.length > 0 ? (
            <div className="pd-scenes">
              {scenes.map((scene, idx) => (
                <div key={scene.id} className="pd-scene">
                  <div className="pd-scene__num" style={{ color: accent, borderColor: `${accent}33`, background: `${accent}0c` }}>
                    {scene.number ?? idx + 1}
                  </div>
                  <div className="pd-scene__body">
                    <div className="pd-scene__top">
                      <h3>{scene.title}</h3>
                      <Badge variant={scene.status === "reviewed" ? "success" : scene.status === "generated" ? "info" : "default"} dot>
                        {scene.status}
                      </Badge>
                    </div>
                    <p className="pd-scene__dialogue">{scene.dialogue}</p>
                    <div className="pd-scene__meta">
                      <span><Clock size={10} /> {scene.duration}s</span>
                      <span><Users size={10} /> {scene.characters.length} chars</span>
                      <span className="capitalize">{scene.cameraAngle}</span>
                    </div>
                  </div>
                  <ArrowRight size={14} className="pd-scene__arrow" />
                </div>
              ))}
            </div>
          ) : (
            <div className="pd-empty">
              <Film size={36} />
              <strong>No scenes yet</strong>
              <span>Start planning your story scenes to build out your production.</span>
              <Link href="/scenes">
                <button className="pd-add-btn"><Plus size={13} /> Plan Scenes</button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ══ CHARACTERS TAB ══ */}
      {activeTab === "characters" && (
        <div className="pd-tab-pane">
          <div className="pd-tab-pane__head">
            <p className="pd-tab-pane__count">{mockCharacters.length} characters in this project</p>
            <Link href="/characters">
              <button className="pd-add-btn"><Plus size={13} /> Add Character</button>
            </Link>
          </div>
          <div className="pd-chars">
            {mockCharacters.map((char) => (
              <div key={char.id} className="pd-char">
                <div className="pd-char__avatar" style={{ background: "linear-gradient(135deg, #7c3aed, #ec4899)" }}>
                  {char.imageUrl
                    ? <Image src={char.imageUrl} alt={char.name} width={52} height={52} className="w-full h-full object-cover" />
                    : <span>{char.name[0]}</span>
                  }
                </div>
                <div className="pd-char__body">
                  <div className="pd-char__top">
                    <h3>{char.name}</h3>
                    <Badge variant={char.role === "hero" ? "success" : char.role === "villain" ? "danger" : "default"} size="sm">
                      {char.role}
                    </Badge>
                  </div>
                  <p className="pd-char__age">Age {char.age} · {char.gender}</p>
                  <p className="pd-char__personality">{char.personality}</p>
                  {char.specialAbilities && (
                    <div className="pd-char__ability">
                      <Zap size={10} />
                      <span>{char.specialAbilities}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══ ALL STYLES ══ */}
      <style>{`
        .pd-root {
          max-width: 1180px; margin: 0 auto;
          padding: 20px 0 60px;
          color: var(--text);
        }

        /* Breadcrumb */
        .pd-breadcrumb {
          display: flex; align-items: center; gap: 6px;
          font-size: 12.5px; color: var(--muted); margin-bottom: 18px;
        }
        .pd-breadcrumb__back {
          display: flex; align-items: center; gap: 3px;
          color: var(--muted); text-decoration: none;
          transition: color 0.15s;
        }
        .pd-breadcrumb__back:hover { color: var(--text); }
        .pd-breadcrumb__sep { opacity: 0.4; }
        .pd-breadcrumb__current { color: var(--text); font-weight: 600; }

        /* ── Hero ── */
        .pd-hero {
          position: relative; border-radius: 20px; overflow: hidden;
          min-height: 220px; margin-bottom: 0;
        }
        .pd-hero__grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .pd-hero__glow {
          position: absolute; inset: 0; pointer-events: none;
        }
        .pd-hero__watermark {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-size: 140px; line-height: 1; opacity: 0.07;
          pointer-events: none; user-select: none;
        }
        .pd-hero__fade {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.1) 55%, transparent 100%);
        }
        .pd-hero__content {
          position: relative; z-index: 1;
          padding: 28px 28px 26px;
          display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
          min-height: 220px;
        }
        .pd-hero__left { flex: 1; min-width: 0; }

        .pd-hero__meta {
          display: flex; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;
        }
        .pd-hero__status-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 999px;
          font-size: 11px; font-weight: 700; backdrop-filter: blur(6px);
        }
        .pd-hero__status-dot {
          width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
        }
        .pd-hero__type-tag {
          font-size: 11px; color: rgba(255,255,255,0.55);
          text-transform: capitalize; font-weight: 500;
        }
        .pd-hero__title {
          font-size: 28px; font-weight: 900; color: #fff;
          line-height: 1.15; margin-bottom: 8px;
          text-shadow: 0 2px 12px rgba(0,0,0,0.4);
        }
        .pd-hero__desc {
          font-size: 13px; color: rgba(255,255,255,0.6);
          max-width: 560px; line-height: 1.6; margin-bottom: 12px;
        }
        .pd-hero__stats {
          display: flex; align-items: center; gap: 8px;
          font-size: 12px; color: rgba(255,255,255,0.55);
          flex-wrap: wrap;
        }
        .pd-hero__stats svg { display: inline; vertical-align: middle; margin-right: 3px; }
        .pd-hero__stat-dot {
          width: 3px; height: 3px; border-radius: 50%;
          background: rgba(255,255,255,0.35); flex-shrink: 0;
        }

        .pd-hero__actions {
          display: flex; align-items: center; gap: 8px; flex-shrink: 0; flex-wrap: wrap;
          justify-content: flex-end;
        }
        .pd-hero__icon-btn {
          width: 38px; height: 38px; border-radius: 12px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.18);
          color: rgba(255,255,255,0.85);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background 0.15s;
        }
        .pd-hero__icon-btn:hover { background: rgba(255,255,255,0.2); }
        .pd-hero__generate-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 18px; border-radius: 12px;
          background: #fff; color: #7c3aed;
          font-size: 13px; font-weight: 800;
          text-decoration: none;
          transition: background 0.15s, transform 0.15s;
          box-shadow: 0 4px 16px rgba(0,0,0,0.25);
        }
        .pd-hero__generate-btn:hover { background: rgba(255,255,255,0.88); transform: translateY(-1px); }

        /* ── Progress Ribbon ── */
        .pd-ribbon {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 20px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-top: none;
          border-radius: 0 0 16px 16px;
          margin-bottom: 18px;
        }
        .pd-ribbon__left {
          flex: 1; display: flex; flex-direction: column; gap: 5px; min-width: 0;
        }
        .pd-ribbon__label {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.1em; color: var(--muted);
        }
        .pd-ribbon__bar {
          height: 5px; border-radius: 99px;
          background: var(--border); overflow: hidden;
        }
        .pd-ribbon__fill {
          height: 100%; border-radius: 99px;
          transition: width 0.5s ease;
        }
        .pd-ribbon__pct {
          font-size: 20px; font-weight: 900; line-height: 1; flex-shrink: 0;
        }
        .pd-ribbon__count {
          font-size: 11px; color: var(--muted); flex-shrink: 0; white-space: nowrap;
        }

        /* ── Stats Strip ── */
        .pd-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 12px; margin-bottom: 20px;
        }
        .pd-stat {
          display: flex; align-items: center; gap: 12px;
          padding: 16px 18px;
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 14px;
          border-left: 3px solid var(--sc);
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .pd-stat:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.07); }
        .pd-stat__icon {
          width: 38px; height: 38px; border-radius: 11px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--sc) 14%, transparent);
          color: var(--sc);
        }
        .pd-stat__body { display: flex; flex-direction: column; gap: 1px; }
        .pd-stat__label {
          font-size: 10px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; color: var(--muted);
        }
        .pd-stat__value { font-size: 20px; font-weight: 800; color: var(--text); line-height: 1.2; }

        /* ── Tabs ── */
        .pd-tabs {
          display: flex; gap: 4px; margin-bottom: 20px;
          border-bottom: 1px solid var(--border); padding-bottom: 0;
        }
        .pd-tab {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 10px 16px; border: none; background: none;
          font-size: 13px; font-weight: 600; color: var(--muted);
          cursor: pointer; border-bottom: 2px solid transparent;
          margin-bottom: -1px; transition: color 0.15s, border-color 0.15s;
          text-transform: capitalize; border-radius: 0;
        }
        .pd-tab:hover:not(.pd-tab--active) { color: var(--text); }
        .pd-tab--active {
          color: var(--ta, #8b5cf6);
          border-bottom-color: var(--ta, #8b5cf6);
          font-weight: 700;
        }
        .pd-tab__badge {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 18px; height: 18px; padding: 0 5px;
          border-radius: 999px; font-size: 9.5px; font-weight: 800;
          background: var(--border); color: var(--muted);
        }
        .pd-tab--active .pd-tab__badge {
          background: color-mix(in srgb, var(--ta, #8b5cf6) 18%, transparent);
          color: var(--ta, #8b5cf6);
        }

        /* ── Overview layout ── */
        .pd-overview {
          display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start;
        }
        .pd-overview__main { display: flex; flex-direction: column; gap: 20px; }
        .pd-overview__side { display: flex; flex-direction: column; gap: 16px; }

        /* ── Card ── */
        .pd-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 16px; padding: 20px;
        }
        .pd-card__head {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 8px; margin-bottom: 16px;
        }
        .pd-card__title { font-size: 14.5px; font-weight: 800; color: var(--text); }
        .pd-card__sub   { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
        .pd-card__pct   { font-size: 18px; font-weight: 900; flex-shrink: 0; line-height: 1; }

        /* ── Workflow ── */
        .pd-wf-bar {
          height: 5px; border-radius: 99px;
          background: var(--border); overflow: hidden; margin-bottom: 18px;
        }
        .pd-wf-bar__fill {
          height: 100%; border-radius: 99px;
          transition: width 0.6s cubic-bezier(0.22,1,0.36,1);
        }
        .pd-wf-steps {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
        }
        .pd-wf-step {
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          padding: 12px 8px; border-radius: 13px;
          border: 1.5px solid var(--border);
          background: var(--surface2);
          text-decoration: none; color: var(--text);
          transition: all 0.18s; text-align: center; position: relative;
        }
        .pd-wf-step:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.07); }
        .pd-wf-step--done { opacity: 0.65; }
        .pd-wf-step--next { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,0,0,0.07); }
        .pd-wf-step__num {
          width: 34px; height: 34px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; transition: all 0.18s;
        }
        .pd-wf-step__label {
          font-size: 10.5px; font-weight: 700; color: var(--muted);
        }
        .pd-wf-step--done .pd-wf-step__label { color: var(--text); }
        .pd-wf-step--next .pd-wf-step__label { color: var(--text); }
        .pd-wf-step__next-tag {
          position: absolute; top: 6px; right: 6px;
          font-size: 8.5px; font-weight: 800; padding: 2px 5px;
          border-radius: 999px; text-transform: uppercase; letter-spacing: 0.06em;
        }

        /* ── Actions grid ── */
        .pd-actions-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .pd-action {
          display: flex; align-items: center; gap: 10px;
          padding: 11px 12px; border-radius: 12px;
          border: 1px solid var(--border);
          background: var(--surface2);
          text-decoration: none; color: var(--text);
          transition: all 0.16s;
        }
        .pd-action:hover {
          border-color: rgba(139,92,246,0.35);
          background: rgba(139,92,246,0.04);
          transform: translateY(-1px);
        }
        .pd-action__icon {
          width: 36px; height: 36px; border-radius: 11px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .pd-action__body { flex: 1; min-width: 0; }
        .pd-action__body strong { display: block; font-size: 12px; font-weight: 700; }
        .pd-action__body span   { display: block; font-size: 10.5px; color: var(--muted); margin-top: 1px; }
        .pd-action__arrow {
          color: var(--muted2); flex-shrink: 0;
          opacity: 0; transition: opacity 0.15s, transform 0.15s;
        }
        .pd-action:hover .pd-action__arrow { opacity: 1; transform: translateX(2px); }

        /* ── Info list ── */
        .pd-info-list { display: flex; flex-direction: column; gap: 10px; }
        .pd-info-row {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          padding-bottom: 10px;
          border-bottom: 1px solid var(--border);
        }
        .pd-info-row:last-child { border-bottom: none; padding-bottom: 0; }
        .pd-info-row__key {
          font-size: 11.5px; color: var(--muted); font-weight: 500;
        }
        .pd-info-row__val {
          font-size: 11.5px; font-weight: 700; color: var(--text);
          text-align: right; text-transform: capitalize;
        }

        /* ── Activity ── */
        .pd-activity { display: flex; flex-direction: column; gap: 0; position: relative; }
        .pd-activity__row {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 8px 0; position: relative;
        }
        .pd-activity__row:not(:last-child)::after {
          content: "";
          position: absolute; left: 7px; top: 28px; bottom: -8px;
          width: 1px; background: var(--border);
        }
        .pd-activity__dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--border2); flex-shrink: 0; margin-top: 4px;
          border: 2px solid var(--border);
        }
        .pd-activity__icon { font-size: 15px; flex-shrink: 0; margin-top: 0; }
        .pd-activity__body { flex: 1; min-width: 0; }
        .pd-activity__body p {
          font-size: 12px; color: var(--text); line-height: 1.4; margin-bottom: 2px;
        }
        .pd-activity__body span { font-size: 10.5px; color: var(--muted); }

        /* ── Timeline ── */
        .pd-timeline { display: flex; flex-direction: column; gap: 0; }
        .pd-timeline__row {
          display: flex; align-items: center; gap: 10px;
          padding: 6px 0;
        }
        .pd-timeline__connector {
          width: 1px; height: 16px; background: var(--border);
          margin-left: 13px;
        }
        .pd-timeline__icon {
          width: 28px; height: 28px; border-radius: 9px;
          background: var(--border); flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          color: var(--muted);
        }
        .pd-timeline__label {
          display: block; font-size: 10px; color: var(--muted);
          text-transform: uppercase; letter-spacing: 0.07em; font-weight: 600;
        }
        .pd-timeline__date {
          font-size: 12.5px; color: var(--text); font-weight: 700;
        }

        /* ── Tab pane common ── */
        .pd-tab-pane { }
        .pd-tab-pane__head {
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px; margin-bottom: 16px;
        }
        .pd-tab-pane__count { font-size: 13px; color: var(--muted); }
        .pd-add-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 16px; border-radius: 10px; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          color: #fff; border: none; cursor: pointer; text-decoration: none;
          box-shadow: 0 3px 12px rgba(109,40,217,0.3);
          transition: opacity 0.15s, transform 0.15s;
        }
        .pd-add-btn:hover { opacity: 0.88; transform: translateY(-1px); }

        /* ── Scenes ── */
        .pd-scenes { display: flex; flex-direction: column; gap: 10px; }
        .pd-scene {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border-radius: 14px;
          background: var(--surface); border: 1px solid var(--border);
          transition: border-color 0.18s, transform 0.18s, box-shadow 0.18s;
        }
        .pd-scene:hover {
          border-color: rgba(139,92,246,0.35);
          transform: translateX(3px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
        }
        .pd-scene__num {
          width: 40px; height: 40px; border-radius: 12px;
          flex-shrink: 0; border: 1.5px solid;
          display: flex; align-items: center; justify-content: center;
          font-size: 15px; font-weight: 900;
        }
        .pd-scene__body { flex: 1; min-width: 0; }
        .pd-scene__top {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          margin-bottom: 4px;
        }
        .pd-scene__top h3 { font-size: 13.5px; font-weight: 700; truncate: true; }
        .pd-scene__dialogue { font-size: 12px; color: var(--muted); margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pd-scene__meta {
          display: flex; align-items: center; gap: 10px;
          font-size: 11px; color: var(--muted2);
        }
        .pd-scene__meta span { display: flex; align-items: center; gap: 3px; }
        .pd-scene__arrow { color: var(--muted2); flex-shrink: 0; opacity: 0; transition: opacity 0.15s; }
        .pd-scene:hover .pd-scene__arrow { opacity: 1; }

        /* ── Characters ── */
        .pd-chars {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;
        }
        .pd-char {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 16px; padding: 16px;
          transition: border-color 0.18s, transform 0.18s, box-shadow 0.18s;
        }
        .pd-char:hover {
          border-color: rgba(139,92,246,0.35); transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.08);
        }
        .pd-char__avatar {
          width: 52px; height: 52px; border-radius: 14px;
          overflow: hidden; margin-bottom: 12px;
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 20px; font-weight: 800;
        }
        .pd-char__top {
          display: flex; align-items: center; gap: 6px; margin-bottom: 3px; flex-wrap: wrap;
        }
        .pd-char__top h3 { font-size: 13.5px; font-weight: 800; }
        .pd-char__age { font-size: 11px; color: var(--muted); margin-bottom: 4px; }
        .pd-char__personality {
          font-size: 11.5px; color: var(--muted); line-height: 1.5;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .pd-char__body { }
        .pd-char__ability {
          display: flex; align-items: center; gap: 5px;
          margin-top: 10px; padding-top: 10px;
          border-top: 1px solid var(--border);
          font-size: 10.5px; color: var(--muted);
        }
        .pd-char__ability svg { color: #f59e0b; flex-shrink: 0; }

        /* ── Empty state ── */
        .pd-empty {
          display: flex; flex-direction: column; align-items: center;
          gap: 10px; padding: 72px 20px; text-align: center;
          color: var(--muted);
        }
        .pd-empty svg { opacity: 0.25; }
        .pd-empty strong { font-size: 15px; color: var(--text); }
        .pd-empty span   { font-size: 13px; max-width: 340px; }

        /* ── Responsive ── */
        @media (max-width: 1060px) {
          .pd-overview { grid-template-columns: 1fr 300px; }
        }
        @media (max-width: 860px) {
          .pd-overview { grid-template-columns: 1fr; }
          .pd-stats { grid-template-columns: repeat(2, 1fr); }
          .pd-wf-steps { grid-template-columns: repeat(4, 1fr); }
          .pd-chars { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .pd-root { padding: 14px 0 40px; }
          .pd-hero__content { padding: 20px 18px 18px; min-height: 180px; flex-direction: column; align-items: flex-start; }
          .pd-hero__actions { width: 100%; }
          .pd-hero__title { font-size: 22px; }
          .pd-hero__watermark { font-size: 90px; }
          .pd-stats { grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .pd-wf-steps { grid-template-columns: repeat(3, 1fr); }
          .pd-actions-grid { grid-template-columns: 1fr; }
          .pd-chars { grid-template-columns: 1fr; }
          .pd-tabs { gap: 0; }
          .pd-tab { padding: 8px 12px; font-size: 12px; }
        }
      `}</style>
    </div>
  );
}
