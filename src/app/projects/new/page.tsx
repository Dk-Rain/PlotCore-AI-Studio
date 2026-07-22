"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronRight, ChevronLeft, Check, Sparkles, ArrowLeft,
  Film, Clock, Users, Globe, Clapperboard, GraduationCap,
  Sword, Smile, Drama, Skull, Heart, Search, BookOpen,
  Cpu, FileText, Layers, Zap, CheckCircle2,
} from "lucide-react";
import { clearProjectDraft, readProjectDraft, saveProject } from "@/lib/project-store";
import type { Genre, ProjectType } from "@/lib/types";

/* ─── Data ─────────────────────────────────────────── */
const projectTypes = [
  { id: "short-animation", Icon: Clapperboard, label: "Short Animation", desc: "2–5 min animated short",      color: "#8b5cf6", bg: "rgba(139,92,246,0.12)"  },
  { id: "cartoon",         Icon: Film,         label: "Cartoon",          desc: "Series or single episode",    color: "#3b82f6", bg: "rgba(59,130,246,0.12)"  },
  { id: "youtube-story",   Icon: Globe,        label: "YouTube Story",    desc: "Engaging story for YouTube",  color: "#ef4444", bg: "rgba(239,68,68,0.12)"   },
  { id: "educational",     Icon: GraduationCap,label: "Educational",      desc: "Learning content animation",  color: "#10b981", bg: "rgba(16,185,129,0.12)"  },
  { id: "movie",           Icon: Film,         label: "Movie",            desc: "Full animated production",    color: "#f59e0b", bg: "rgba(245,158,11,0.12)"  },
];

const genres = [
  { id: "adventure",   Icon: Sword,     label: "Adventure",   emoji: "🌍", color: "#10b981" },
  { id: "fantasy",     Icon: BookOpen,  label: "Fantasy",     emoji: "🏰", color: "#8b5cf6" },
  { id: "sci-fi",      Icon: Globe,     label: "Sci-Fi",      emoji: "🚀", color: "#3b82f6" },
  { id: "comedy",      Icon: Smile,     label: "Comedy",      emoji: "😄", color: "#f59e0b" },
  { id: "drama",       Icon: Drama,     label: "Drama",       emoji: "🎭", color: "#ec4899" },
  { id: "horror",      Icon: Skull,     label: "Horror",      emoji: "👻", color: "#ef4444" },
  { id: "romance",     Icon: Heart,     label: "Romance",     emoji: "💕", color: "#f43f5e" },
  { id: "thriller",    Icon: Search,    label: "Thriller",    emoji: "🔍", color: "#64748b" },
];

const audiences = [
  { id: "kids",         label: "Children",     sub: "Ages 3–8",   emoji: "👶", color: "#f59e0b" },
  { id: "tweens",       label: "Tweens",       sub: "Ages 9–12",  emoji: "🧒", color: "#10b981" },
  { id: "teens",        label: "Teens",        sub: "Ages 13–17", emoji: "🧑", color: "#3b82f6" },
  { id: "young-adults", label: "Young Adults", sub: "Ages 18–25", emoji: "👨‍💼", color: "#8b5cf6" },
  { id: "adults",       label: "Adults",       sub: "Ages 26+",   emoji: "👴", color: "#64748b" },
  { id: "all",          label: "All Ages",     sub: "Universal",  emoji: "👨‍👩‍👧‍👦", color: "#ec4899" },
];

const durations = [
  { id: "1-3",   label: "1–3 minutes",   desc: "Short clip or teaser",  scenes: "~3–6 scenes",  icon: "⚡" },
  { id: "4-8",   label: "4–8 minutes",   desc: "Short film",             scenes: "~8–14 scenes", icon: "🎬" },
  { id: "9-15",  label: "9–15 minutes",  desc: "Full episode",           scenes: "~15–22 scenes",icon: "📽" },
  { id: "16-30", label: "16–30 minutes", desc: "Extended episode",       scenes: "~23–40 scenes",icon: "🎞" },
  { id: "30+",   label: "30+ minutes",   desc: "Full movie",             scenes: "40+ scenes",   icon: "🏆" },
];

const steps = [
  { id: "type",     label: "Project Type" },
  { id: "genre",    label: "Genre"        },
  { id: "audience", label: "Audience"     },
  { id: "duration", label: "Duration"     },
  { id: "details",  label: "Details"      },
];

/* ─── AI generation stages ─────────────────────────── */
const generationStages = [
  { icon: Cpu,       label: "Initialising AI Engine",      sub: "Spinning up neural networks…",          color: "#8b5cf6", duration: 900  },
  { icon: FileText,  label: "Analysing Story Parameters",  sub: "Processing genre, tone & structure…",   color: "#3b82f6", duration: 1100 },
  { icon: Users,     label: "Generating Character Seeds",  sub: "Crafting cast archetypes…",             color: "#10b981", duration: 900  },
  { icon: Layers,    label: "Building World Framework",    sub: "Constructing environments & lore…",     color: "#f59e0b", duration: 1000 },
  { icon: Film,      label: "Structuring Scene Blueprint", sub: "Mapping acts, beats & transitions…",    color: "#ec4899", duration: 1000 },
  { icon: Zap,       label: "Optimising Production Plan",  sub: "Calibrating workflow & timelines…",     color: "#06b6d4", duration: 700  },
  { icon: CheckCircle2, label: "Finalising Your Project",  sub: "Assembling your studio workspace…",     color: "#10b981", duration: 600  },
];

/* ─── Component ─────────────────────────────────────── */
export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    type: "", genre: "", audience: "", duration: "", title: "", description: "",
  });
  const [ideaLoaded, setIdeaLoaded] = useState(false);
  const [creating, setCreating] = useState(false);
  const [genStage, setGenStage] = useState(0);
  const [genProgress, setGenProgress] = useState(0);
  const [genDone, setGenDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const draft = readProjectDraft();
    if (!draft) return;
    const audience = draft.audience.toLowerCase().includes("teen") ? "teens" : draft.audience.toLowerCase().includes("adult") ? "adults" : draft.audience.toLowerCase().includes("child") ? "kids" : "all";
    const minutes = Number.parseInt(draft.duration, 10) || 8;
    const frame = requestAnimationFrame(() => {
      setForm({
        type: draft.type,
        genre: draft.genre,
        audience,
        duration: minutes <= 3 ? "1-3" : minutes <= 8 ? "4-8" : minutes <= 15 ? "9-15" : minutes <= 30 ? "16-30" : "30+",
        title: draft.title,
        description: draft.description,
      });
      setIdeaLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const createProject = () => {
    const duration = selectedDuration?.id === "1-3" ? 3 : selectedDuration?.id === "4-8" ? 8 : selectedDuration?.id === "9-15" ? 15 : selectedDuration?.id === "16-30" ? 30 : 45;
    const id = `project-${Date.now()}`;

    // Save project immediately so it exists when we navigate
    saveProject({
      id,
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type as ProjectType,
      genre: form.genre as Genre,
      status: "planning",
      scenes: 0,
      duration,
      updatedAt: new Date(),
      createdAt: new Date(),
      characters: [],
      progress: { characters: false, voices: false, worlds: false, script: false, scenes: false, review: false, generate: false },
    });
    clearProjectDraft();

    // Start the AI generation animation
    setCreating(true);
    setGenStage(0);
    setGenProgress(0);
    setGenDone(false);

    const totalDuration = generationStages.reduce((s, g) => s + g.duration, 0);
    let elapsed = 0;

    const runStage = (idx: number) => {
      if (idx >= generationStages.length) {
        setGenDone(true);
        timerRef.current = setTimeout(() => router.push(`/projects/${id}`), 900);
        return;
      }
      setGenStage(idx);
      const stageDur = generationStages[idx].duration;
      const stageStart = elapsed;

      // Animate progress bar within stage
      const fps = 30;
      const interval = 1000 / fps;
      const ticks = Math.ceil(stageDur / interval);
      let tick = 0;

      const tick_fn = () => {
        tick++;
        const stageElapsed = tick * interval;
        elapsed = stageStart + stageElapsed;
        const newProgress = Math.min(100, Math.round((elapsed / totalDuration) * 100));
        setGenProgress(newProgress);
        if (tick < ticks) {
          timerRef.current = setTimeout(tick_fn, interval);
        } else {
          elapsed = stageStart + stageDur;
          runStage(idx + 1);
        }
      };
      timerRef.current = setTimeout(tick_fn, interval);
    };

    runStage(0);
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const canNext =
    (step === 0 && !!form.type)     ||
    (step === 1 && !!form.genre)    ||
    (step === 2 && !!form.audience) ||
    (step === 3 && !!form.duration) ||
    (step === 4 && !!form.title);

  const selectedType     = projectTypes.find(t => t.id === form.type);
  const selectedGenre    = genres.find(g => g.id === form.genre);
  const selectedAudience = audiences.find(a => a.id === form.audience);
  const selectedDuration = durations.find(d => d.id === form.duration);

  /* preview gradient driven by genre */
  const previewGrad = selectedGenre
    ? `linear-gradient(135deg, ${selectedGenre.color}22 0%, var(--surface) 60%)`
    : "var(--surface)";

  /* ── AI Generation Screen ── */
  if (creating) {
    const stage = generationStages[Math.min(genStage, generationStages.length - 1)];
    const StageIcon = stage.icon;
    const genreEmoji = selectedGenre?.emoji ?? "🎬";
    const genreColor = selectedGenre?.color ?? "#8b5cf6";

    return (
      <div className="gen-overlay">
        {/* Animated background particles */}
        <div className="gen-bg">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="gen-particle" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
              width: `${2 + Math.random() * 4}px`,
              height: `${2 + Math.random() * 4}px`,
              background: [stage.color, genreColor, "#a855f7"][i % 3],
            }} />
          ))}
        </div>

        <div className="gen-panel">
          {/* Top: project identity */}
          <div className="gen-identity">
            <div className="gen-emoji-ring" style={{ borderColor: `${genreColor}44`, background: `${genreColor}12` }}>
              <span className="gen-emoji">{genreEmoji}</span>
            </div>
            <div>
              <div className="gen-project-label">Creating Project</div>
              <div className="gen-project-name">{form.title || selectedType?.label || "New Project"}</div>
              <div className="gen-project-meta">
                {selectedType?.label} · {selectedGenre?.label} · {selectedAudience?.label}
              </div>
            </div>
          </div>

          {/* Central orb */}
          <div className="gen-orb-wrap">
            <div className="gen-orb-pulse" style={{ borderColor: `${stage.color}33` }} />
            <div className="gen-orb-pulse gen-orb-pulse--2" style={{ borderColor: `${stage.color}22` }} />
            <div className="gen-orb" style={{ background: `radial-gradient(circle at 35% 35%, ${stage.color}cc, ${stage.color}66 60%, ${stage.color}22)` }}>
              {genDone
                ? <CheckCircle2 size={32} color="#fff" />
                : <StageIcon size={28} color="#fff" className="gen-orb-icon" />
              }
            </div>
          </div>

          {/* Stage label */}
          <div className="gen-stage-info">
            <div className="gen-stage-name" style={{ color: stage.color }}>
              {genDone ? "Project Ready!" : stage.label}
            </div>
            <div className="gen-stage-sub">
              {genDone ? "Launching your studio workspace…" : stage.sub}
            </div>
          </div>

          {/* Global progress bar */}
          <div className="gen-progress-wrap">
            <div className="gen-progress-bar">
              <div
                className="gen-progress-fill"
                style={{ width: `${genProgress}%`, background: `linear-gradient(90deg, #7c3aed, ${stage.color})` }}
              />
            </div>
            <div className="gen-progress-pct">{genProgress}%</div>
          </div>

          {/* Stage pills */}
          <div className="gen-stages">
            {generationStages.map((s, i) => {
              const SIcon = s.icon;
              const isDone = i < genStage || genDone;
              const isActive = i === genStage && !genDone;
              return (
                <div
                  key={i}
                  className={`gen-stage-pill${isActive ? " gen-stage-pill--active" : ""}${isDone ? " gen-stage-pill--done" : ""}`}
                  style={isActive ? { borderColor: s.color, background: `${s.color}14` } : {}}
                >
                  <div className="gen-stage-pill__icon" style={{ background: isDone || isActive ? `${s.color}22` : undefined }}>
                    {isDone ? <Check size={10} color={s.color} /> : <SIcon size={10} color={isActive ? s.color : undefined} />}
                  </div>
                  <span style={{ color: isActive ? s.color : isDone ? "var(--text)" : undefined }}>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <style>{`
          .gen-overlay {
            position: fixed; inset: 0; z-index: 1000;
            background: var(--bg);
            display: flex; align-items: center; justify-content: center;
            overflow: hidden;
          }
          .gen-bg {
            position: absolute; inset: 0; overflow: hidden; pointer-events: none;
          }
          .gen-particle {
            position: absolute; border-radius: 50%;
            animation: gen-float linear infinite;
            opacity: 0.35;
            bottom: -10px;
          }
          @keyframes gen-float {
            0%   { transform: translateY(0) scale(1); opacity: 0.35; }
            50%  { opacity: 0.6; }
            100% { transform: translateY(-100vh) scale(0.4); opacity: 0; }
          }
          .gen-panel {
            position: relative; z-index: 1;
            width: 100%; max-width: 540px;
            padding: 0 20px;
            display: flex; flex-direction: column; align-items: center; gap: 28px;
          }
          .gen-identity {
            display: flex; align-items: center; gap: 16px;
            width: 100%;
          }
          .gen-emoji-ring {
            width: 64px; height: 64px; border-radius: 20px;
            border: 2px solid; flex-shrink: 0;
            display: flex; align-items: center; justify-content: center;
          }
          .gen-emoji { font-size: 30px; line-height: 1; }
          .gen-project-label {
            font-size: 10px; font-weight: 800; text-transform: uppercase;
            letter-spacing: 0.12em; color: var(--muted); margin-bottom: 3px;
          }
          .gen-project-name {
            font-size: 20px; font-weight: 800; color: var(--text); line-height: 1.2;
          }
          .gen-project-meta {
            font-size: 11.5px; color: var(--muted); margin-top: 3px; text-transform: capitalize;
          }

          /* Orb */
          .gen-orb-wrap {
            position: relative;
            width: 120px; height: 120px;
            display: flex; align-items: center; justify-content: center;
          }
          .gen-orb-pulse {
            position: absolute; border-radius: 50%;
            border: 2px solid;
            animation: gen-pulse 2s ease-in-out infinite;
          }
          .gen-orb-pulse { width: 110px; height: 110px; }
          .gen-orb-pulse--2 { width: 130px; height: 130px; animation-delay: 0.5s; }
          @keyframes gen-pulse {
            0%, 100% { transform: scale(1); opacity: 0.6; }
            50% { transform: scale(1.06); opacity: 1; }
          }
          .gen-orb {
            width: 80px; height: 80px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 0 40px rgba(0,0,0,0.2);
            transition: background 0.6s ease;
          }
          .gen-orb-icon { animation: gen-spin 3s linear infinite; }
          @keyframes gen-spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          /* Stage info */
          .gen-stage-info { text-align: center; }
          .gen-stage-name {
            font-size: 18px; font-weight: 800; margin-bottom: 5px;
            transition: color 0.4s ease;
          }
          .gen-stage-sub { font-size: 13px; color: var(--muted); }

          /* Progress bar */
          .gen-progress-wrap { width: 100%; display: flex; align-items: center; gap: 10px; }
          .gen-progress-bar {
            flex: 1; height: 6px; border-radius: 99px;
            background: var(--border); overflow: hidden;
          }
          .gen-progress-fill {
            height: 100%; border-radius: 99px;
            transition: width 0.08s linear, background 0.6s ease;
          }
          .gen-progress-pct {
            font-size: 12px; font-weight: 800; color: var(--muted);
            min-width: 36px; text-align: right;
          }

          /* Stage pills */
          .gen-stages {
            display: flex; flex-direction: column; gap: 6px; width: 100%;
          }
          .gen-stage-pill {
            display: flex; align-items: center; gap: 8px;
            padding: 7px 12px; border-radius: 10px;
            border: 1px solid var(--border);
            background: var(--surface);
            transition: all 0.3s ease;
          }
          .gen-stage-pill--active {
            border-color: currentColor;
          }
          .gen-stage-pill--done { opacity: 0.55; }
          .gen-stage-pill__icon {
            width: 20px; height: 20px; border-radius: 6px;
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0; background: var(--border);
            transition: background 0.3s;
          }
          .gen-stage-pill span {
            font-size: 11.5px; font-weight: 600; color: var(--muted);
            transition: color 0.3s;
          }

          @media (max-width: 560px) {
            .gen-panel { gap: 20px; }
            .gen-orb-wrap { width: 90px; height: 90px; }
            .gen-orb { width: 64px; height: 64px; }
            .gen-orb-pulse { width: 84px; height: 84px; }
            .gen-orb-pulse--2 { width: 100px; height: 100px; }
            .gen-stage-name { font-size: 15px; }
            .gen-stages { gap: 4px; }
            .gen-stage-pill { padding: 6px 10px; }
            .gen-stage-pill span { font-size: 10.5px; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="np-root">
      {/* ── Back link ── */}
      <Link href="/projects" className="np-back">
        <ArrowLeft size={13} /> Back to Projects
      </Link>

      <div className="np-body">
        {/* ══ LEFT PANEL ══ */}
        <div className="np-left">
          {/* Page title */}
          <div className="np-page-title">
            <span className="np-eyebrow"><Sparkles size={11} /> New Production</span>
            <h1>Create a Project</h1>
            <p>Answer a few questions and PlotCore will set up your entire production workspace.</p>
            {ideaLoaded && <p className="text-sm text-violet-600 mt-2">Your Pabu story idea is ready to review and create.</p>}
          </div>

          {/* Step indicator */}
          <div className="np-steps">
            {steps.map((s, idx) => {
              const state = idx < step ? "done" : idx === step ? "active" : "pending";
              return (
                <button
                  key={s.id}
                  className={`np-step np-step--${state}`}
                  onClick={() => idx < step && setStep(idx)}
                  disabled={idx > step}
                >
                  <span className="np-step__dot">
                    {state === "done" ? <Check size={11} /> : <span>{idx + 1}</span>}
                  </span>
                  <span className="np-step__label">{s.label}</span>
                </button>
              );
            })}
            <div
              className="np-steps__track"
              style={{ "--prog": `${(step / (steps.length - 1)) * 100}%` } as React.CSSProperties}
            />
          </div>

          {/* Live preview card */}
          <div className="np-preview" style={{ background: previewGrad }}>
            <div className="np-preview__label">Preview</div>
            <div className="np-preview__emoji">
              {selectedGenre?.emoji ?? selectedType ? "🎬" : "✦"}
            </div>
            <div className="np-preview__title">
              {form.title || (selectedType ? selectedType.label : "Your Project")}
            </div>
            <div className="np-preview__chips">
              {selectedType     && <span style={{ background: selectedType.bg,     color: selectedType.color }}>{selectedType.label}</span>}
              {selectedGenre    && <span style={{ background: `${selectedGenre.color}18`, color: selectedGenre.color }}>{selectedGenre.emoji} {selectedGenre.label}</span>}
              {selectedAudience && <span>{selectedAudience.emoji} {selectedAudience.label}</span>}
              {selectedDuration && <span>⏱ {selectedDuration.label}</span>}
            </div>
          </div>
        </div>

        {/* ══ RIGHT PANEL ══ */}
        <div className="np-right">
          <div className="np-card">
            {/* Progress bar */}
            <div className="np-progress">
              <div
                className="np-progress__fill"
                style={{ width: `${((step + 1) / steps.length) * 100}%` }}
              />
            </div>

            <div className="np-card__inner">
              {/* ── Step 0: Type ── */}
              {step === 0 && (
                <div className="np-step-content">
                  <div className="np-step-head">
                    <h2>What are you creating?</h2>
                    <p>Choose the format of your animated project.</p>
                  </div>
                  <div className="np-type-grid">
                    {projectTypes.map((t) => {
                      const Icon = t.Icon;
                      const on = form.type === t.id;
                      return (
                        <button
                          key={t.id}
                          className={`np-type-card${on ? " np-type-card--on" : ""}`}
                          style={on ? { borderColor: t.color, background: t.bg } as React.CSSProperties : {}}
                          onClick={() => setForm(f => ({ ...f, type: t.id }))}
                        >
                          <div className="np-type-card__icon" style={{ background: t.bg, color: t.color }}>
                            <Icon size={20} />
                          </div>
                          <div className="np-type-card__label">{t.label}</div>
                          <div className="np-type-card__desc">{t.desc}</div>
                          {on && <div className="np-type-card__bar" style={{ background: t.color }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Step 1: Genre ── */}
              {step === 1 && (
                <div className="np-step-content">
                  <div className="np-step-head">
                    <h2>Pick a Genre</h2>
                    <p>What kind of story will this be?</p>
                  </div>
                  <div className="np-genre-grid">
                    {genres.map((g) => {
                      const Icon = g.Icon;
                      const on = form.genre === g.id;
                      return (
                        <button
                          key={g.id}
                          className={`np-genre-card${on ? " np-genre-card--on" : ""}`}
                          style={on ? { borderColor: g.color, background: `${g.color}10` } as React.CSSProperties : {}}
                          onClick={() => setForm(f => ({ ...f, genre: g.id }))}
                        >
                          <span className="np-genre-card__emoji">{g.emoji}</span>
                          <div className="np-genre-card__icon" style={{ color: g.color, background: `${g.color}15` }}>
                            <Icon size={14} />
                          </div>
                          <span className="np-genre-card__label">{g.label}</span>
                          {on && <Check size={12} className="np-genre-card__check" style={{ color: g.color }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Step 2: Audience ── */}
              {step === 2 && (
                <div className="np-step-content">
                  <div className="np-step-head">
                    <h2>Target Audience</h2>
                    <p>Who is this story made for?</p>
                  </div>
                  <div className="np-aud-grid">
                    {audiences.map((a) => {
                      const on = form.audience === a.id;
                      return (
                        <button
                          key={a.id}
                          className={`np-aud-card${on ? " np-aud-card--on" : ""}`}
                          style={on ? { borderColor: a.color, background: `${a.color}10` } as React.CSSProperties : {}}
                          onClick={() => setForm(f => ({ ...f, audience: a.id }))}
                        >
                          <span className="np-aud-card__emoji">{a.emoji}</span>
                          <strong>{a.label}</strong>
                          <span>{a.sub}</span>
                          {on && <div className="np-aud-card__tick" style={{ background: a.color }}><Check size={10} /></div>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Step 3: Duration ── */}
              {step === 3 && (
                <div className="np-step-content">
                  <div className="np-step-head">
                    <h2>Story Duration</h2>
                    <p>How long will your animated story run?</p>
                  </div>
                  <div className="np-dur-list">
                    {durations.map((d) => {
                      const on = form.duration === d.id;
                      return (
                        <button
                          key={d.id}
                          className={`np-dur-row${on ? " np-dur-row--on" : ""}`}
                          onClick={() => setForm(f => ({ ...f, duration: d.id }))}
                        >
                          <span className="np-dur-row__icon">{d.icon}</span>
                          <div className="np-dur-row__body">
                            <strong>{d.label}</strong>
                            <span>{d.desc}</span>
                          </div>
                          <span className="np-dur-row__scenes">{d.scenes}</span>
                          <span className="np-dur-row__check">
                            {on ? <Check size={13} /> : <ChevronRight size={13} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Step 4: Details ── */}
              {step === 4 && (
                <div className="np-step-content">
                  <div className="np-step-head">
                    <h2>Name your project</h2>
                    <p>Give it a title and an optional description.</p>
                  </div>
                  <div className="np-details-form">
                    <div className="np-field">
                      <label htmlFor="np-title">Project Title <span>*</span></label>
                      <input
                        id="np-title"
                        type="text"
                        placeholder="e.g. The Lost Kingdom"
                        value={form.title}
                        onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                        autoFocus
                      />
                    </div>
                    <div className="np-field">
                      <label htmlFor="np-desc">Story Description <em>(optional)</em></label>
                      <textarea
                        id="np-desc"
                        placeholder="Briefly describe your story idea — setting, characters, plot…"
                        value={form.description}
                        onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                        rows={4}
                      />
                    </div>

                    {/* Summary */}
                    <div className="np-summary">
                      <div className="np-summary__head"><Sparkles size={12} /> Project Summary</div>
                      <div className="np-summary__grid">
                        {[
                          { k: "Type",     v: selectedType?.label,     emoji: "🎬" },
                          { k: "Genre",    v: selectedGenre ? `${selectedGenre.emoji} ${selectedGenre.label}` : undefined, emoji: "" },
                          { k: "Audience", v: selectedAudience ? `${selectedAudience.emoji} ${selectedAudience.label}` : undefined, emoji: "" },
                          { k: "Duration", v: selectedDuration?.label, emoji: "⏱" },
                        ].map(({ k, v }) => (
                          <div key={k} className="np-summary__row">
                            <span>{k}</span>
                            <strong>{v ?? "—"}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Nav footer ── */}
            <div className="np-nav">
              <button
                className="np-nav__back"
                onClick={() => step > 0 ? setStep(s => s - 1) : router.push("/projects")}
              >
                <ChevronLeft size={15} />
                {step > 0 ? "Back" : "Cancel"}
              </button>

              {/* Progress dots */}
              <div className="np-dots">
                {steps.map((_, i) => (
                  <span
                    key={i}
                    className={`np-dot${i === step ? " np-dot--active" : i < step ? " np-dot--done" : ""}`}
                    onClick={() => i < step && setStep(i)}
                  />
                ))}
              </div>

              {step < steps.length - 1 ? (
                <button
                  className="np-nav__next"
                  disabled={!canNext}
                  onClick={() => setStep(s => s + 1)}
                >
                  Continue <ChevronRight size={15} />
                </button>
              ) : (
                <button
                  className="np-nav__next np-nav__next--create"
                  disabled={!canNext}
                  onClick={createProject}
                >
                  <Sparkles size={14} /> Create Project
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── All styles ─────────────────────────────────── */}
      <style>{`
        /* Root */
        .np-root {
          max-width: 1100px;
          margin: 0 auto;
          padding: 16px 0 60px;
          color: var(--text);
        }
        .np-back {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 12px; font-weight: 600; color: var(--muted);
          text-decoration: none; margin-bottom: 24px;
          transition: color 0.15s;
        }
        .np-back:hover { color: var(--text); }

        /* Two-column layout */
        .np-body {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 28px;
          align-items: start;
        }

        /* ── LEFT ── */
        .np-left { display: flex; flex-direction: column; gap: 24px; position: sticky; top: 80px; }

        .np-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: 0.1em;
          text-transform: uppercase; color: #8b5cf6; margin-bottom: 6px;
        }
        .np-page-title h1 { font-size: 22px; font-weight: 800; margin-bottom: 6px; }
        .np-page-title p  { font-size: 12.5px; color: var(--muted); line-height: 1.6; }

        /* Step list */
        .np-steps {
          display: flex; flex-direction: column; gap: 4px;
          position: relative; padding-left: 4px;
        }
        .np-steps__track {
          position: absolute; left: 15px; top: 18px; bottom: 18px; width: 2px;
          background: var(--border); border-radius: 99px; z-index: 0;
        }
        .np-steps__track::after {
          content: ""; position: absolute; top: 0; left: 0; right: 0;
          height: var(--prog, 0%);
          background: linear-gradient(180deg, #7c3aed, #a855f7);
          border-radius: 99px; transition: height 0.4s ease;
        }
        .np-step {
          display: flex; align-items: center; gap: 10px;
          background: none; border: none; cursor: pointer;
          padding: 7px 8px; border-radius: 10px;
          transition: background 0.15s; z-index: 1; position: relative;
          text-align: left;
        }
        .np-step:disabled { cursor: default; }
        .np-step--active { background: rgba(139,92,246,0.08); }
        .np-step--done:hover { background: var(--surface2); }
        .np-step__dot {
          width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 800;
          transition: all 0.2s;
        }
        .np-step--done  .np-step__dot { background: #10b981; color: #fff; }
        .np-step--active .np-step__dot {
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          color: #fff; box-shadow: 0 3px 10px rgba(124,58,237,0.45);
        }
        .np-step--pending .np-step__dot { background: var(--border); color: var(--muted); }
        .np-step__label { font-size: 12.5px; font-weight: 600; color: var(--muted); }
        .np-step--active .np-step__label  { color: var(--text); font-weight: 700; }
        .np-step--done   .np-step__label  { color: var(--text); }

        /* Preview card */
        .np-preview {
          border: 1px solid var(--border); border-radius: 16px;
          padding: 20px; display: flex; flex-direction: column; align-items: center;
          text-align: center; gap: 8px; min-height: 150px; justify-content: center;
          transition: background 0.4s ease;
        }
        .np-preview__label { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.12em; color: var(--muted2); }
        .np-preview__emoji { font-size: 44px; line-height: 1; }
        .np-preview__title { font-size: 14px; font-weight: 700; color: var(--text); max-width: 200px; }
        .np-preview__chips { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; margin-top: 4px; }
        .np-preview__chips span {
          padding: 3px 9px; border-radius: 999px; font-size: 10px; font-weight: 700;
          background: var(--surface2); color: var(--muted);
        }

        /* ── RIGHT ── */
        .np-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 20px; overflow: hidden;
          display: flex; flex-direction: column;
        }
        .np-progress { height: 3px; background: var(--border); }
        .np-progress__fill {
          height: 100%;
          background: linear-gradient(90deg, #7c3aed, #a855f7, #ec4899);
          border-radius: 0 3px 3px 0;
          transition: width 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .np-card__inner { padding: 28px; flex: 1; min-height: 380px; }

        .np-step-content { display: flex; flex-direction: column; gap: 20px; }
        .np-step-head h2 { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
        .np-step-head p  { font-size: 13px; color: var(--muted); }

        /* Type grid */
        .np-type-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;
        }
        .np-type-card {
          border: 1.5px solid var(--border); border-radius: 14px;
          padding: 16px 14px; text-align: left; background: var(--surface2);
          cursor: pointer; transition: all 0.18s; position: relative; overflow: hidden;
          display: flex; flex-direction: column; gap: 8px;
        }
        .np-type-card:hover { border-color: rgba(139,92,246,0.45); transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
        .np-type-card--on  { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
        .np-type-card__icon {
          width: 42px; height: 42px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .np-type-card__label { font-size: 13px; font-weight: 700; color: var(--text); }
        .np-type-card__desc  { font-size: 11px; color: var(--muted); line-height: 1.4; }
        .np-type-card__bar   { height: 3px; border-radius: 99px; width: 40%; margin-top: 4px; }

        /* Genre grid */
        .np-genre-grid {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
        }
        .np-genre-card {
          border: 1.5px solid var(--border); border-radius: 14px;
          padding: 14px 10px; text-align: center; background: var(--surface2);
          cursor: pointer; transition: all 0.18s; position: relative;
          display: flex; flex-direction: column; align-items: center; gap: 6px;
        }
        .np-genre-card:hover { border-color: rgba(139,92,246,0.4); transform: translateY(-2px); }
        .np-genre-card--on   { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
        .np-genre-card__emoji { font-size: 28px; line-height: 1; }
        .np-genre-card__icon  {
          width: 26px; height: 26px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .np-genre-card__label { font-size: 11.5px; font-weight: 700; color: var(--text); }
        .np-genre-card__check { position: absolute; top: 8px; right: 8px; }

        /* Audience grid */
        .np-aud-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
        }
        .np-aud-card {
          border: 1.5px solid var(--border); border-radius: 14px;
          padding: 18px 14px; text-align: center; background: var(--surface2);
          cursor: pointer; transition: all 0.18s; position: relative;
          display: flex; flex-direction: column; align-items: center; gap: 6px;
        }
        .np-aud-card:hover { border-color: rgba(139,92,246,0.4); transform: translateY(-2px); }
        .np-aud-card--on   { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
        .np-aud-card__emoji { font-size: 30px; line-height: 1; }
        .np-aud-card strong { font-size: 12.5px; font-weight: 700; color: var(--text); }
        .np-aud-card span   { font-size: 11px; color: var(--muted); }
        .np-aud-card__tick  {
          position: absolute; top: 8px; right: 8px;
          width: 18px; height: 18px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; color: #fff;
        }

        /* Duration list */
        .np-dur-list { display: flex; flex-direction: column; gap: 8px; }
        .np-dur-row {
          display: flex; align-items: center; gap: 14px;
          border: 1.5px solid var(--border); border-radius: 14px;
          padding: 14px 16px; background: var(--surface2);
          cursor: pointer; transition: all 0.18s; text-align: left;
        }
        .np-dur-row:hover  { border-color: rgba(139,92,246,0.4); background: rgba(139,92,246,0.04); transform: translateX(3px); }
        .np-dur-row--on    {
          border-color: #7c3aed; background: rgba(124,58,237,0.07);
          transform: translateX(3px);
        }
        .np-dur-row__icon  { font-size: 22px; flex-shrink: 0; }
        .np-dur-row__body  { flex: 1; min-width: 0; }
        .np-dur-row__body strong { display: block; font-size: 13.5px; font-weight: 700; color: var(--text); }
        .np-dur-row__body span   { font-size: 11.5px; color: var(--muted); }
        .np-dur-row__scenes { font-size: 11px; color: var(--muted2); flex-shrink: 0; white-space: nowrap; }
        .np-dur-row__check  { color: var(--muted); flex-shrink: 0; }
        .np-dur-row--on .np-dur-row__check { color: #7c3aed; }

        /* Details form */
        .np-details-form { display: flex; flex-direction: column; gap: 16px; }
        .np-field { display: flex; flex-direction: column; gap: 6px; }
        .np-field label {
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
          color: var(--text2);
        }
        .np-field label span { color: var(--danger); }
        .np-field label em   { font-style: normal; text-transform: none; font-weight: 500; color: var(--muted2); }
        .np-field input, .np-field textarea {
          width: 100%; padding: 11px 14px;
          border-radius: 12px; border: 1.5px solid var(--border);
          background: var(--bg); color: var(--text);
          font-family: inherit; font-size: 14px; outline: none; resize: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .np-field input:focus, .np-field textarea:focus {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
        }
        .np-field input::placeholder, .np-field textarea::placeholder { color: var(--muted2); }

        /* Summary box */
        .np-summary {
          border: 1px solid var(--border); border-radius: 14px;
          padding: 16px; background: var(--bg);
        }
        .np-summary__head {
          display: flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 800; text-transform: uppercase;
          letter-spacing: 0.08em; color: #8b5cf6; margin-bottom: 12px;
        }
        .np-summary__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .np-summary__row  { display: flex; flex-direction: column; gap: 2px; }
        .np-summary__row span   { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.07em; }
        .np-summary__row strong { font-size: 12.5px; color: var(--text); }

        /* Nav footer */
        .np-nav {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 28px; border-top: 1px solid var(--border);
          background: var(--bg);
        }
        .np-nav__back {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600;
          border: 1.5px solid var(--border2); background: var(--surface);
          color: var(--text); cursor: pointer; transition: background 0.15s;
        }
        .np-nav__back:hover { background: var(--surface2); }
        .np-nav__next {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 20px; border-radius: 10px; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          color: #fff; border: none; cursor: pointer;
          box-shadow: 0 4px 14px rgba(109,40,217,0.35);
          transition: opacity 0.16s, transform 0.16s;
        }
        .np-nav__next:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); }
        .np-nav__next:disabled { opacity: 0.4; cursor: not-allowed; }
        .np-nav__next--create {
          background: linear-gradient(135deg, #059669, #10b981);
          box-shadow: 0 4px 14px rgba(16,185,129,0.35);
        }

        /* Progress dots */
        .np-dots { display: flex; align-items: center; gap: 6px; }
        .np-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--border2); transition: all 0.2s; cursor: default;
        }
        .np-dot--done   { background: #10b981; cursor: pointer; }
        .np-dot--active { width: 18px; border-radius: 99px; background: #7c3aed; }

        /* Responsive */
        @media (max-width: 860px) {
          .np-body { grid-template-columns: 1fr; }
          .np-left { position: static; }
          .np-steps { flex-direction: row; overflow-x: auto; padding-bottom: 4px; }
          .np-steps__track { display: none; }
          .np-step { flex-direction: column; gap: 4px; align-items: center; min-width: 70px; }
          .np-step__label { font-size: 10px; text-align: center; }
          .np-preview { display: none; }
          .np-type-grid  { grid-template-columns: repeat(2,1fr); }
          .np-genre-grid { grid-template-columns: repeat(3,1fr); }
        }
        @media (max-width: 560px) {
          .np-root { padding: 12px 0 40px; }
          .np-card__inner { padding: 20px; }
          .np-nav { padding: 14px 20px; }
          .np-type-grid  { grid-template-columns: 1fr 1fr; }
          .np-genre-grid { grid-template-columns: repeat(2,1fr); }
          .np-aud-grid   { grid-template-columns: repeat(2,1fr); }
          .np-summary__grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
