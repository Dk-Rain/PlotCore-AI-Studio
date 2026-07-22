"use client";
import "./dashboard.css";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users, Mic, Globe2, FileText, Film, Eye, Sparkles,
  Plus, Play, MoreHorizontal, Clock, ChevronRight, Clapperboard,
} from "lucide-react";
import { usePabu } from "@/context/PabuContext";

/* ── Image paths (from /public) ── */
const heroImg = "/hero-panda.jpg";
const p1 = "/project-lost-kingdom.jpg";
const p2 = "/project-galactic.jpg";
const p3 = "/project-dragon.jpg";
const p4 = "/project-neon.jpg";
const p5 = "/project-jungle.jpg";

/* ── Data ── */
const workflow = [
  { n: 1, label: "Characters", sub: "Create your cast",        icon: Users,     grad: "linear-gradient(135deg,#d946ef,#9333ea)" },
  { n: 2, label: "Voices",     sub: "Add or transform voices", icon: Mic,       grad: "linear-gradient(135deg,#ec4899,#f43f5e)" },
  { n: 3, label: "Worlds",     sub: "Design environments",     icon: Globe2,    grad: "linear-gradient(135deg,#06b6d4,#2563eb)" },
  { n: 4, label: "Script",     sub: "Write your story",        icon: FileText,  grad: "linear-gradient(135deg,#fbbf24,#f97316)" },
  { n: 5, label: "Scenes",     sub: "Plan your scenes",        icon: Film,      grad: "linear-gradient(135deg,#8b5cf6,#d946ef)" },
  { n: 6, label: "Review",     sub: "AI Director review",      icon: Eye,       grad: "linear-gradient(135deg,#f87171,#ec4899)" },
  { n: 7, label: "Generate",   sub: "Produce your story",      icon: Sparkles,  grad: "linear-gradient(135deg,#fb923c,#fbbf24)" },
];

const projects = [
  { title: "The Lost Kingdom", scenes: 12, mins: 8,  edited: "2h ago", img: p1 },
  { title: "Galactic Odyssey", scenes: 18, mins: 12, edited: "1d ago", img: p2 },
  { title: "Dragon's Legacy",  scenes: 15, mins: 10, edited: "2d ago", img: p3 },
  { title: "Neon Warriors",    scenes: 20, mins: 11, edited: "3d ago", img: p4 },
  { title: "Jungle Quest",     scenes: 10, mins: 6,  edited: "4d ago", img: p5 },
];

const recent = [
  { title: "Magic Academy",   scenes: 8,  mins: 5, edited: "5h ago", img: p1 },
  { title: "Space Explorers", scenes: 12, mins: 9, edited: "1d ago", img: p2 },
  { title: "Pirate Island",   scenes: 9,  mins: 7, edited: "2d ago", img: p3 },
  { title: "Robot & Friends", scenes: 6,  mins: 4, edited: "3d ago", img: p5 },
];

const quickStartItems = [
  { icon: Plus,         label: "Create New Project", sub: "Start a new storytelling project", grad: "linear-gradient(135deg,#d946ef,#9333ea)", href: "/projects/new" },
  { icon: FileText,     label: "Import Script",      sub: "Upload your script file",           grad: "linear-gradient(135deg,#ec4899,#f43f5e)", href: "/script" },
  { icon: Sparkles,     label: "AI Idea Generator",  sub: "Get story ideas with AI",           grad: "linear-gradient(135deg,#fbbf24,#f97316)", href: "/story-ideas" },
  { icon: Clapperboard, label: "Tutorials & Guides", sub: "Learn how to create",               grad: "linear-gradient(135deg,#06b6d4,#2563eb)", href: "#" },
];

const overviewStats = [
  { label: "Completed",   value: 8,  color: "#22d3ee" },
  { label: "In Progress", value: 10, color: "#d946ef" },
  { label: "Planning",    value: 4,  color: "#fbbf24" },
  { label: "Archived",    value: 2,  color: "#a78bfa" },
];

/* ════════════════════════════════
   PAGE
   ════════════════════════════════ */
export default function DashboardPage() {
  const router = useRouter();
  const { setUsername } = usePabu();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("pc_user");
    if (!raw) {
      router.replace("/auth");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);
      // Push the first name into PabuContext so the floater can use it
      const first = parsed?.name?.split(" ")[0] ?? "";
      if (first) setUsername(first);
    } catch {
      router.replace("/auth");
    }
    setChecked(true);
  }, [router, setUsername]);

  const firstName = user?.name?.split(" ")[0] ?? "Creator";

  if (!checked) return null; // wait for localStorage read before rendering

  /* donut segments */
  const donutTotal = overviewStats.reduce((s, x) => s + x.value, 0);
  const donutSegments = overviewStats
    .reduce<{ total: number; segments: string[] }>((state, s) => {
      const start = (state.total / donutTotal) * 360;
      const total = state.total + s.value;
      const end = (total / donutTotal) * 360;

      return {
        total,
        segments: [...state.segments, `${s.color} ${start}deg ${end}deg`],
      };
    }, { total: 0, segments: [] })
    .segments.join(", ");

  const storagePct = 23.4;

  return (
    <div className="dash-page">

      {/* ── HERO ── */}
      <div className="dash-hero">
        <div className="dash-hero__left">
          <div className="dash-hero__pill">
            <Sparkles size={11} color="#ec4899" />
            Welcome back, {firstName}
          </div>
          <h1 className="dash-hero__h1">
            Bring your stories to life{" "}
            <span className="gradient-text">with AI Power</span>
          </h1>
          <p className="dash-hero__sub">
            PlotCore is your all-in-one studio to create characters, worlds,
            scripts and stunning animated stories — faster and easier than ever.
          </p>
          <div className="dash-hero__btns">
            <Link href="/projects/new" className="btn btn-primary btn-lg">
              <Plus size={16} /> Create New Project
            </Link>
            <button className="btn btn-outline btn-lg dash-hero__outline-btn">
              <Play size={16} /> Watch Tutorial
            </button>
          </div>
        </div>
        <div className="dash-hero__img-wrap">
          <Image
            src={heroImg}
            alt="AI panda director in studio"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="dash-hero__img"
          />
          <div className="dash-hero__img-fade" />
        </div>
      </div>

      {/* ── MAIN CONTENT GRID ── */}
      <div className="dash-layout">

        {/* ═══ LEFT COLUMN ═══ */}
        <div className="dash-col-main">

          {/* Workflow */}
          <div className="dash-card">
            <div className="dash-card__hd">
              <h2 className="dash-card__title">The PlotCore Workflow</h2>
              <span className="dash-card__note">7 steps, one studio</span>
            </div>
            <div className="dash-wf-row">
              {workflow.map((w) => {
                const Icon = w.icon;
                return (
                  <div key={w.n} className="dash-wf-step">
                    <div className="dash-wf-step__icon" style={{ background: w.grad }}>
                      <Icon size={20} color="#fff" />
                    </div>
                    <div className="dash-wf-step__label">{w.n}. {w.label}</div>
                    <div className="dash-wf-step__sub">{w.sub}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* My Projects */}
          <div className="dash-section">
            <div className="dash-section__hd">
              <h2 className="dash-section__title">My Projects</h2>
              <Link href="/projects" className="dash-section__link">
                View All Projects <ChevronRight size={13} />
              </Link>
            </div>
            <div className="dash-proj-grid">
              {projects.map((p) => {
                return (
                  <div key={p.title} className="dash-pc">
                    <div className="dash-pc__thumb-wrap">
                      <Image
                        src={p.img}
                        alt={p.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 240px"
                        className="dash-pc__thumb"
                      />
                      <div className="dash-pc__overlay" />
                      <button className="dash-pc__play" aria-label="Play">
                        <Play size={14} color="#fff" style={{ marginLeft: 2 }} />
                      </button>
                    </div>
                    <div className="dash-pc__body">
                      <div className="dash-pc__row">
                        <span className="dash-pc__title">{p.title}</span>
                        <button className="dash-pc__more" aria-label="More">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                      <div className="dash-pc__meta">
                        <span><Film size={10} /> {p.scenes} Scenes</span>
                        <span><Clock size={10} /> {p.mins} min</span>
                      </div>
                      <div className="dash-pc__edited">Edited {p.edited}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Projects */}
          <div className="dash-card">
            <div className="dash-card__hd">
              <h2 className="dash-card__title">Recent Projects</h2>
              <Link href="/projects" className="dash-section__link">
                See all <ChevronRight size={13} />
              </Link>
            </div>
            <div className="dash-recent-grid">
              {recent.map((r) => (
                <div key={r.title} className="dash-recent-item">
                  <Image
                    src={r.img}
                    alt=""
                    width={56}
                    height={44}
                    className="dash-recent-item__thumb"
                  />
                  <div className="dash-recent-item__body">
                    <div className="dash-recent-item__title">{r.title}</div>
                    <div className="dash-recent-item__meta">{r.scenes} scenes · {r.mins} min</div>
                    <div className="dash-recent-item__meta">Edited {r.edited}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>{/* /left */}

        {/* ═══ RIGHT SIDEBAR ═══ */}
        <aside className="dash-col-aside">

          {/* Quick Start */}
          <div className="dash-card">
            <h2 className="dash-card__title dash-card__title--mb">Quick Start</h2>
            <ul className="dash-qs-list">
              {quickStartItems.map((it) => {
                const Icon = it.icon;
                return (
                  <li key={it.label}>
                    <Link href={it.href} className="dash-qs-item">
                      <div className="dash-qs-item__icon" style={{ background: it.grad }}>
                        <Icon size={16} color="#fff" />
                      </div>
                      <div className="dash-qs-item__body">
                        <div className="dash-qs-item__label">{it.label}</div>
                        <div className="dash-qs-item__sub">{it.sub}</div>
                      </div>
                      <ChevronRight size={14} className="dash-qs-item__chevron" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Project Overview */}
          <div className="dash-card">
            <h2 className="dash-card__title dash-card__title--mb">Project Overview</h2>
            <div className="dash-donut-wrap">
              <div className="dash-donut" style={{ background: `conic-gradient(${donutSegments})` }}>
                <div className="dash-donut__inner">
                  <span className="dash-donut__val">{donutTotal}</span>
                  <span className="dash-donut__lbl">Projects</span>
                </div>
              </div>
              <ul className="dash-donut-legend">
                {overviewStats.map((s) => (
                  <li key={s.label} className="dash-donut-legend__row">
                    <span className="dash-donut-legend__dot" style={{ background: s.color }} />
                    <span className="dash-donut-legend__name">{s.label}</span>
                    <span className="dash-donut-legend__val">{s.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Storage */}
          <div className="dash-card">
            <div className="dash-storage-hd">
              <h2 className="dash-card__title">Storage Usage</h2>
              <span className="dash-storage-pct gradient-text">{Math.round(storagePct)}%</span>
            </div>
            <div className="dash-storage-nums">23.4 GB / 100 GB</div>
            <div className="dash-bar-track">
              <div className="dash-bar-fill" style={{ width: `${storagePct}%` }} />
            </div>
            <button className="btn btn-outline btn-sm btn-full" style={{ marginTop: 14 }}>
              Manage Storage
            </button>
          </div>

        </aside>{/* /aside */}

      </div>{/* /layout */}
    </div>
  );
}
