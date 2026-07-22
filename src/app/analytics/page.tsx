"use client";

import { useState } from "react";
import {
  BarChart2, ArrowUpRight, ArrowDownRight, Eye, Download,
  Share2, Users, TrendingUp, Calendar, ChevronRight,
  Globe, Film, Repeat2,
} from "lucide-react";

type Range = "7D" | "30D" | "3M" | "1Y";

const RANGES: Range[] = ["7D", "30D", "3M", "1Y"];

/* Sparkline data per range (normalised 0–100) */
const SPARKLINES: Record<Range, number[]> = {
  "7D":  [30, 45, 38, 60, 72, 55, 80],
  "30D": [20, 30, 42, 38, 55, 60, 48, 65, 70, 58, 75, 80, 72, 68, 85, 78, 82, 90, 76, 84, 70, 88, 92, 80, 95, 86, 78, 88, 94, 100],
  "3M":  [15, 25, 20, 40, 35, 50, 45, 60, 55, 70, 65, 80, 75, 68, 85, 78, 90, 82, 70, 88, 92, 76, 86, 80, 95, 88, 72, 84, 90, 100, 78, 88, 82, 92, 86, 95, 100, 90, 95, 88, 92, 100, 96, 88, 92, 98, 94, 100, 90, 95, 88, 94, 100, 92, 96, 100, 88, 95, 96, 100, 92, 96, 98, 100, 90, 95, 98, 100, 92, 96, 100, 88, 95, 96, 100, 88, 92, 96, 100, 88, 94, 100, 92, 95, 98, 100, 88, 92, 96, 100],
  "1Y":  [10, 18, 25, 20, 35, 30, 45, 40, 55, 50, 65, 60, 75, 70, 80, 85, 78, 88, 82, 92, 86, 95, 90, 100],
};

const TOP_PROJECTS = [
  { id: "p1", title: "The Lost Kingdom",  type: "Movie",    views: 534,  shares: 42, downloads: 128, color: "#84cc16", pct: 100 },
  { id: "p2", title: "Galactic Odyssey",  type: "Short",    views: 389,  shares: 29, downloads: 95,  color: "#0ea5e9", pct: 73  },
  { id: "p3", title: "Dragon's Legacy",   type: "Cartoon",  views: 221,  shares: 11, downloads: 76,  color: "#f59e0b", pct: 41  },
  { id: "p4", title: "Jungle Quest",      type: "Edu",      views: 140,  shares: 8,  downloads: 43,  color: "#ec4899", pct: 26  },
];

const PLATFORM_STATS = [
  { label: "YouTube",   pct: 48, views: 617,  color: "#ef4444" },
  { label: "TikTok",    pct: 24, views: 308,  color: "#111827" },
  { label: "Instagram", pct: 16, views: 205,  color: "#e1306c" },
  { label: "Direct",    pct: 12, views: 154,  color: "#8b5cf6" },
];

const TIMELINE = [
  { label: "Launch Spike",    meta: "Day 1",   desc: "Initial publishing drove the largest single-session view count.",       value: "534 views", color: "#84cc16" },
  { label: "Share Lift",      meta: "Week 2",  desc: "Social shares created a second discovery wave across TikTok.",           value: "+24%",      color: "#22c55e" },
  { label: "Download Surge",  meta: "Week 4",  desc: "Education and team downloads increased steadily as word spread.",        value: "342 files", color: "#0ea5e9" },
  { label: "New Follower Run",meta: "Month 2", desc: "Channel followers grew after a playlist feature on YouTube Shorts.",     value: "+56",       color: "#f59e0b" },
];

/* Tiny SVG sparkline */
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const h = 40;
  const w = 200;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data
    .map((v, i) => `${i * step},${h - ((v - min) / range) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ overflow: "visible" }}>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={`${color}18`}
        stroke="none"
      />
    </svg>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("30D");

  const stats = [
    { label: "Views",     value: "1,284", change: "+12%", up: true,  color: "#84cc16", icon: Eye       },
    { label: "Downloads", value: "342",   change: "+8%",  up: true,  color: "#0ea5e9", icon: Download  },
    { label: "Shares",    value: "89",    change: "+24%", up: true,  color: "#22c55e", icon: Share2    },
    { label: "Followers", value: "56",    change: "+5%",  up: true,  color: "#f59e0b", icon: Users     },
    { label: "Completion",value: "68%",   change: "-2%",  up: false, color: "#ec4899", icon: Repeat2   },
  ];

  return (
    <div className="an-page">

      {/* Hero */}
      <div className="an-hero">
        <div className="an-hero__glow" />
        <div className="an-hero__left">
          <div className="an-eyebrow"><BarChart2 size={10} /> Distribute · Analytics</div>
          <h1 className="an-h1">Analytics &amp; <span className="an-h1-accent">Audience</span></h1>
          <p className="an-sub">Track views, downloads, shares, completion rates, and audience signals across all published stories.</p>
        </div>
        <div className="an-hero__right">
          <div className="an-range-tabs">
            {RANGES.map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`an-range-tab ${range === r ? "an-range-tab--on" : ""}`}
              >
                {r}
              </button>
            ))}
          </div>
          <button className="an-btn an-btn--ghost">
            <ArrowUpRight size={14} /> Export Report
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="an-stats">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="an-stat" style={{ "--anc": s.color } as React.CSSProperties}>
              <div className="an-stat__top">
                <div className="an-stat__icon"><Icon size={15} /></div>
                <span className={`an-stat__change ${s.up ? "an-stat__change--up" : "an-stat__change--dn"}`}>
                  {s.up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                  {s.change}
                </span>
              </div>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* Body */}
      <div className="an-layout">

        {/* Main */}
        <div className="an-main">

          {/* Trend chart card */}
          <div className="an-chart-card">
            <div className="an-chart-card__head">
              <div>
                <h2>Views Over Time</h2>
                <p className="an-chart-sub">The Lost Kingdom · {range} window · total 1,284 views</p>
              </div>
              <div className="an-chart-legend">
                <span style={{ background: "#84cc16" }} /> Views
              </div>
            </div>
            <div className="an-chart-wrap">
              <Sparkline data={SPARKLINES[range]} color="#84cc16" />
            </div>
            <div className="an-chart-foot">
              <div className="an-chart-metric">
                <TrendingUp size={13} style={{ color: "#84cc16" }} />
                <span>Peak: <strong>92 views</strong> in a single day</span>
              </div>
              <div className="an-chart-metric">
                <Eye size={13} style={{ color: "#0ea5e9" }} />
                <span>Avg: <strong>43 views/day</strong></span>
              </div>
            </div>
          </div>

          {/* Top projects */}
          <div className="an-section-head">
            <h2>Top Projects</h2>
            <span className="an-section-note">{TOP_PROJECTS.length} published</span>
          </div>
          <div className="an-projects">
            {TOP_PROJECTS.map((p, i) => (
              <div key={p.id} className="an-project" style={{ "--prc": p.color } as React.CSSProperties}>
                <div className="an-project__rank">#{i + 1}</div>
                <div className="an-project__body">
                  <div className="an-project__row">
                    <h3>{p.title}</h3>
                    <span className="an-project__type">{p.type}</span>
                  </div>
                  <div className="an-project__bar-row">
                    <div className="an-project__bar">
                      <div className="an-project__fill" style={{ width: `${p.pct}%` }} />
                    </div>
                    <span className="an-project__views">{p.views.toLocaleString()} views</span>
                  </div>
                  <div className="an-project__metrics">
                    <span><Share2 size={10} /> {p.shares} shares</span>
                    <span><Download size={10} /> {p.downloads} downloads</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Platform breakdown */}
          <div className="an-section-head">
            <h2>Platform Breakdown</h2>
          </div>
          <div className="an-platforms">
            {PLATFORM_STATS.map(p => (
              <div key={p.label} className="an-platform-row">
                <span className="an-platform-label">{p.label}</span>
                <div className="an-platform-track">
                  <div className="an-platform-fill" style={{ width: `${p.pct}%`, background: p.color }} />
                </div>
                <span className="an-platform-pct" style={{ color: p.color }}>{p.pct}%</span>
                <span className="an-platform-views">{p.views.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {/* Timeline */}
          <div className="an-section-head">
            <h2>Performance Timeline</h2>
            <span className="an-section-note">Key events this period</span>
          </div>
          <div className="an-timeline">
            {TIMELINE.map((t, i) => (
              <div key={i} className="an-event" style={{ "--ec": t.color } as React.CSSProperties}>
                <div className="an-event__dot" />
                {i < TIMELINE.length - 1 && <div className="an-event__line" />}
                <div className="an-event__body">
                  <div className="an-event__row">
                    <h3>{t.label}</h3>
                    <span className="an-event__val">{t.value}</span>
                  </div>
                  <span className="an-event__meta">{t.meta}</span>
                  <p className="an-event__desc">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Aside */}
        <aside className="an-aside">

          {/* Audience signals */}
          <div className="an-panel">
            <div className="an-panel__head"><h3>Audience Signals</h3></div>
            {[
              { label: "Best platform", value: "YouTube",  color: "#ef4444" },
              { label: "Top region",    value: "United States", color: undefined },
              { label: "Completion",    value: "68%",      color: "#84cc16" },
              { label: "CTR",           value: "9.4%",     color: "#0ea5e9" },
              { label: "Avg watch time",value: "5m 12s",   color: undefined },
              { label: "Return viewers",value: "34%",      color: "#f59e0b" },
            ].map(r => (
              <div key={r.label} className="an-row">
                <span>{r.label}</span>
                <strong style={{ color: r.color ?? "var(--text)" }}>{r.value}</strong>
              </div>
            ))}
          </div>

          {/* Completion funnel */}
          <div className="an-panel">
            <div className="an-panel__head"><h3>Viewer Funnel</h3></div>
            {[
              { label: "Started watching", pct: 100, color: "#84cc16" },
              { label: "Watched 25%",      pct: 88,  color: "#84cc16" },
              { label: "Watched 50%",      pct: 76,  color: "#f59e0b" },
              { label: "Watched 75%",      pct: 68,  color: "#f59e0b" },
              { label: "Completed",        pct: 52,  color: "#ec4899" },
            ].map(f => (
              <div key={f.label} className="an-funnel-row">
                <span>{f.label}</span>
                <div className="an-funnel-track">
                  <div className="an-funnel-fill" style={{ width: `${f.pct}%`, background: f.color }} />
                </div>
                <span className="an-funnel-val" style={{ color: f.color }}>{f.pct}%</span>
              </div>
            ))}
          </div>

          {/* Growth */}
          <div className="an-panel an-panel--growth">
            <div className="an-panel__growth-icon"><TrendingUp size={18} /></div>
            <strong>Growing audience</strong>
            <p>Your stories have gained 56 new followers this period — up 5% on last month.</p>
            <div className="an-growth-metrics">
              <div className="an-growth-metric">
                <span>Followers</span>
                <strong style={{ color: "#84cc16" }}>+56</strong>
              </div>
              <div className="an-growth-metric">
                <span>Reach</span>
                <strong style={{ color: "#0ea5e9" }}>1,284</strong>
              </div>
            </div>
            <button className="an-cta-btn">
              Full Report <ChevronRight size={13} />
            </button>
          </div>

        </aside>
      </div>

      <style>{`
        .an-page { max-width: 1180px; margin: 0 auto; padding: 0 0 48px; color: var(--text); }

        .an-hero {
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: space-between; gap: 24px;
          padding: 28px; border: 1px solid var(--border); border-radius: 20px;
          background: linear-gradient(135deg, rgba(132,204,22,.07), rgba(14,165,233,.04) 60%, transparent);
          margin-bottom: 18px; flex-wrap: wrap;
        }
        .an-hero__glow {
          position: absolute; top: -50px; right: 60px;
          width: 220px; height: 140px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(132,204,22,.15), transparent 70%);
          pointer-events: none;
        }
        .an-eyebrow {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 800; letter-spacing: .1em;
          text-transform: uppercase; color: #84cc16; margin-bottom: 6px;
        }
        .an-h1 { font-size: 26px; font-weight: 800; margin-bottom: 5px; line-height: 1.15; }
        .an-h1-accent {
          background: linear-gradient(90deg, #84cc16, #0ea5e9);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .an-sub { font-size: 13px; color: var(--muted); max-width: 480px; line-height: 1.6; }
        .an-hero__left { flex: 1; min-width: 0; }
        .an-hero__right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; flex-wrap: wrap; }
        .an-range-tabs {
          display: flex; border: 1px solid var(--border);
          border-radius: 10px; overflow: hidden;
        }
        .an-range-tab {
          padding: 7px 14px; font-size: 12px; font-weight: 700;
          border: none; background: var(--surface); color: var(--muted);
          cursor: pointer; transition: background .15s, color .15s;
        }
        .an-range-tab:hover { background: var(--surface2); color: var(--text); }
        .an-range-tab--on { background: rgba(132,204,22,.12); color: #84cc16; }
        .an-btn {
          display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px;
          border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; border: none;
          transition: opacity .15s, transform .12s;
        }
        .an-btn:hover { opacity: .88; transform: translateY(-1px); }
        .an-btn--ghost { background: var(--surface); border: 1px solid var(--border2); color: var(--text); }

        /* Stats */
        .an-stats {
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 20px;
        }
        .an-stat {
          padding: 16px; border-radius: 14px; border: 1px solid var(--border);
          background: var(--surface);
          display: flex; flex-direction: column; gap: 3px;
        }
        .an-stat__top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
        .an-stat__icon {
          width: 30px; height: 30px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--anc) 14%, var(--surface2));
          color: var(--anc);
        }
        .an-stat__change {
          display: inline-flex; align-items: center; gap: 2px;
          font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 999px;
        }
        .an-stat__change--up { color: #10b981; background: rgba(16,185,129,.12); }
        .an-stat__change--dn { color: #ef4444; background: rgba(239,68,68,.12); }
        .an-stat strong { font-size: 22px; font-weight: 800; color: var(--anc); line-height: 1.1; }
        .an-stat > span  { font-size: 11px; color: var(--muted); font-weight: 600; }

        /* Layout */
        .an-layout { display: grid; grid-template-columns: minmax(0,1fr) 288px; gap: 18px; align-items: start; }
        .an-main { display: flex; flex-direction: column; gap: 16px; }

        /* Chart card */
        .an-chart-card {
          padding: 20px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface);
        }
        .an-chart-card__head {
          display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px;
        }
        .an-chart-card__head h2 { font-size: 15px; font-weight: 700; }
        .an-chart-sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
        .an-chart-legend {
          display: flex; align-items: center; gap: 6px;
          font-size: 11px; color: var(--muted); font-weight: 600;
        }
        .an-chart-legend span {
          width: 10px; height: 3px; border-radius: 99px; display: inline-block;
        }
        .an-chart-wrap {
          width: 100%; overflow: hidden;
          height: 60px; display: flex; align-items: flex-end; margin-bottom: 12px;
        }
        .an-chart-wrap svg { width: 100%; height: 100%; }
        .an-chart-foot { display: flex; gap: 20px; flex-wrap: wrap; }
        .an-chart-metric {
          display: flex; align-items: center; gap: 5px;
          font-size: 11.5px; color: var(--muted);
        }
        .an-chart-metric strong { color: var(--text); font-weight: 700; }

        /* Section head */
        .an-section-head { display: flex; align-items: center; justify-content: space-between; }
        .an-section-head h2 { font-size: 15px; font-weight: 700; }
        .an-section-note { font-size: 11px; color: var(--muted); }

        /* Top projects */
        .an-projects { display: flex; flex-direction: column; gap: 8px; }
        .an-project {
          display: flex; gap: 14px; align-items: flex-start;
          padding: 14px 16px; border-radius: 14px;
          border: 1px solid var(--border); background: var(--surface);
          transition: border-color .15s;
        }
        .an-project:hover { border-color: var(--prc); }
        .an-project__rank {
          font-size: 18px; font-weight: 900; color: var(--prc);
          flex-shrink: 0; width: 28px; line-height: 1;
          padding-top: 2px;
        }
        .an-project__body { flex: 1; min-width: 0; }
        .an-project__row {
          display: flex; align-items: center; justify-content: space-between;
          gap: 8px; margin-bottom: 8px;
        }
        .an-project__row h3 { font-size: 13.5px; font-weight: 700; }
        .an-project__type {
          font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 999px;
          background: var(--surface2); border: 1px solid var(--border); color: var(--muted);
          flex-shrink: 0;
        }
        .an-project__bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 7px; }
        .an-project__bar { flex: 1; height: 5px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .an-project__fill { height: 100%; border-radius: 99px; background: var(--prc); transition: width .5s ease; }
        .an-project__views { font-size: 11px; font-weight: 700; color: var(--prc); flex-shrink: 0; }
        .an-project__metrics { display: flex; gap: 12px; }
        .an-project__metrics span {
          display: flex; align-items: center; gap: 4px;
          font-size: 11px; color: var(--muted);
        }

        /* Platforms */
        .an-platforms { display: flex; flex-direction: column; gap: 10px; }
        .an-platform-row { display: flex; align-items: center; gap: 10px; }
        .an-platform-label { font-size: 12px; font-weight: 600; color: var(--muted); width: 72px; flex-shrink: 0; }
        .an-platform-track { flex: 1; height: 7px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .an-platform-fill { height: 100%; border-radius: 99px; transition: width .5s ease; }
        .an-platform-pct { font-size: 11.5px; font-weight: 700; width: 32px; text-align: right; flex-shrink: 0; }
        .an-platform-views { font-size: 11px; color: var(--muted2); width: 36px; text-align: right; flex-shrink: 0; }

        /* Timeline */
        .an-timeline { display: flex; flex-direction: column; gap: 0; }
        .an-event {
          display: flex; gap: 16px; align-items: flex-start;
          padding-bottom: 18px; position: relative;
        }
        .an-event:last-child { padding-bottom: 0; }
        .an-event__dot {
          width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; margin-top: 3px;
          background: var(--ec); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ec) 20%, transparent);
          position: relative; z-index: 1;
        }
        .an-event__line {
          position: absolute; left: 5px; top: 14px; bottom: 0;
          width: 1.5px; background: var(--border);
        }
        .an-event__body { flex: 1; min-width: 0; }
        .an-event__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
        .an-event__row h3 { font-size: 13.5px; font-weight: 700; }
        .an-event__val {
          font-size: 11px; font-weight: 800; color: var(--ec);
          background: color-mix(in srgb, var(--ec) 12%, transparent);
          border: 1px solid color-mix(in srgb, var(--ec) 25%, transparent);
          padding: 2px 8px; border-radius: 999px; flex-shrink: 0;
        }
        .an-event__meta { font-size: 10.5px; color: var(--muted2); display: block; margin-bottom: 4px; }
        .an-event__desc { font-size: 12px; color: var(--muted); line-height: 1.55; }

        /* Aside */
        .an-aside { display: flex; flex-direction: column; gap: 14px; }
        .an-panel { padding: 16px; border: 1px solid var(--border); border-radius: 16px; background: var(--surface); }
        .an-panel__head { margin-bottom: 14px; }
        .an-panel__head h3 { font-size: 13px; font-weight: 700; }
        .an-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12px;
        }
        .an-row:last-child { border-bottom: none; }
        .an-row span { color: var(--muted); }
        .an-row strong { font-weight: 700; }
        .an-funnel-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
        .an-funnel-row:last-child { margin-bottom: 0; }
        .an-funnel-row > span:first-child { font-size: 11px; color: var(--muted); width: 100px; flex-shrink: 0; }
        .an-funnel-track { flex: 1; height: 5px; border-radius: 99px; background: var(--border); overflow: hidden; }
        .an-funnel-fill { height: 100%; border-radius: 99px; transition: width .5s ease; }
        .an-funnel-val { font-size: 11px; font-weight: 700; width: 30px; text-align: right; flex-shrink: 0; }
        .an-panel--growth {
          background: linear-gradient(135deg, rgba(132,204,22,.08), rgba(14,165,233,.05));
          border-color: rgba(132,204,22,.3);
          display: flex; flex-direction: column; gap: 6px;
        }
        .an-panel__growth-icon {
          width: 36px; height: 36px; border-radius: 10px; margin-bottom: 2px;
          background: rgba(132,204,22,.15); color: #84cc16;
          display: flex; align-items: center; justify-content: center;
        }
        .an-panel--growth strong { font-size: 13px; font-weight: 700; }
        .an-panel--growth p { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .an-growth-metrics {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 4px;
        }
        .an-growth-metric {
          padding: 10px; border-radius: 10px;
          background: var(--surface); border: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 2px;
        }
        .an-growth-metric span  { font-size: 10px; color: var(--muted); }
        .an-growth-metric strong { font-size: 18px; font-weight: 800; }
        .an-cta-btn {
          display: flex; align-items: center; justify-content: center; gap: 5px;
          width: 100%; margin-top: 6px; padding: 9px; border-radius: 10px;
          border: none; cursor: pointer; font-size: 13px; font-weight: 700;
          background: linear-gradient(135deg, #84cc16, #0ea5e9); color: #fff;
          transition: opacity .15s; box-shadow: 0 4px 12px rgba(132,204,22,.25);
        }
        .an-cta-btn:hover { opacity: .88; }

        @media (max-width: 1024px) {
          .an-layout { grid-template-columns: 1fr; }
          .an-aside { display: grid; grid-template-columns: repeat(2, 1fr); }
          .an-panel--growth { grid-column: 1 / -1; }
        }
        @media (max-width: 720px) {
          .an-stats { grid-template-columns: repeat(3, 1fr); }
          .an-hero__right { flex-direction: column; align-items: flex-start; }
          .an-aside { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .an-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
