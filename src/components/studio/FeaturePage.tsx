"use client";

import React from "react";
import { ArrowRight, Plus } from "lucide-react";

export type StudioStat = {
  label: string;
  value: string;
  detail?: string;
  accent?: string;
};

export type StudioCard = {
  title: string;
  meta?: string;
  description?: string;
  accent?: string;
  status?: string;
  progress?: number;
  details?: string[];
};

export type StudioTimelineItem = {
  title: string;
  meta?: string;
  description?: string;
  status?: string;
  accent?: string;
};

type StudioPageProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: string;
  secondaryAccent?: string;
  actions?: React.ReactNode;
  stats?: StudioStat[];
  children: React.ReactNode;
  aside?: React.ReactNode;
};

export function StudioButton({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <button className={`studio-btn studio-btn--${variant}`}>
      {children}
    </button>
  );
}

export function StudioPage({
  eyebrow,
  title,
  subtitle,
  accent,
  secondaryAccent = "#0ea5e9",
  actions,
  stats,
  children,
  aside,
}: StudioPageProps) {
  return (
    <div
      className="studio-page"
      style={{
        "--studio-accent": accent,
        "--studio-accent-2": secondaryAccent,
        "--studio-accent-soft": `${accent}14`,
        "--studio-accent-border": `${accent}35`,
      } as React.CSSProperties}
    >
      <StudioStyles />
      <section className="studio-hero">
        <div className="studio-hero__content">
          <div className="studio-eyebrow">{eyebrow}</div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {actions && <div className="studio-hero__actions">{actions}</div>}
      </section>

      {stats && <StudioStats stats={stats} />}

      {aside ? (
        <div className="studio-layout">
          <main className="studio-layout__main">{children}</main>
          <aside className="studio-layout__aside">{aside}</aside>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export function StudioStats({ stats }: { stats: StudioStat[] }) {
  return (
    <div className="studio-stats">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="studio-stat"
          style={{
            "--stat-accent": stat.accent ?? "var(--studio-accent)",
            "--stat-soft": `${stat.accent ?? "var(--studio-accent)"}14`,
          } as React.CSSProperties}
        >
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
          {stat.detail && <small>{stat.detail}</small>}
        </div>
      ))}
    </div>
  );
}

export function StudioSection({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="studio-section">
      <div className="studio-section__head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StudioGrid({
  cards,
  addLabel,
}: {
  cards: StudioCard[];
  addLabel?: string;
}) {
  return (
    <div className="studio-grid">
      {cards.map((card) => (
        <StudioFeatureCard key={card.title} card={card} />
      ))}
      {addLabel && (
        <button className="studio-add">
          <Plus size={18} />
          <span>{addLabel}</span>
        </button>
      )}
    </div>
  );
}

export function StudioFeatureCard({ card }: { card: StudioCard }) {
  return (
    <article
      className="studio-card"
      style={{
        "--card-accent": card.accent ?? "var(--studio-accent)",
        "--card-soft": `${card.accent ?? "var(--studio-accent)"}14`,
        "--card-border": `${card.accent ?? "var(--studio-accent)"}35`,
      } as React.CSSProperties}
    >
      <div className="studio-card__stripe" />
      <div className="studio-card__top">
        <div>
          <h3>{card.title}</h3>
          {card.meta && <p>{card.meta}</p>}
        </div>
        {card.status && <span className="studio-pill">{card.status}</span>}
      </div>
      {card.description && <p className="studio-card__desc">{card.description}</p>}
      {typeof card.progress === "number" && <StudioProgress value={card.progress} />}
      {card.details && (
        <div className="studio-card__details">
          {card.details.map((detail) => (
            <span key={detail}>{detail}</span>
          ))}
        </div>
      )}
    </article>
  );
}

export function StudioTimeline({ items }: { items: StudioTimelineItem[] }) {
  return (
    <div className="studio-timeline">
      {items.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className="studio-step"
          style={{
            "--step-accent": item.accent ?? "var(--studio-accent)",
            "--step-soft": `${item.accent ?? "var(--studio-accent)"}14`,
          } as React.CSSProperties}
        >
          <div className="studio-step__index">{String(index + 1).padStart(2, "0")}</div>
          <div className="studio-step__body">
            <div className="studio-step__top">
              <h3>{item.title}</h3>
              {item.status && <span className="studio-pill">{item.status}</span>}
            </div>
            {item.meta && <p className="studio-step__meta">{item.meta}</p>}
            {item.description && <p className="studio-step__desc">{item.description}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}

export function StudioPanel({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="studio-panel">
      <div className="studio-panel__head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function StudioChips({
  items,
  active,
}: {
  items: string[];
  active?: string;
}) {
  return (
    <div className="studio-chips">
      {items.map((item) => (
        <button key={item} className={item === active ? "active" : ""}>
          {item}
        </button>
      ))}
    </div>
  );
}

export function StudioProgress({ value }: { value: number }) {
  return (
    <div className="studio-progress">
      <span style={{ inlineSize: `${value}%` }} />
    </div>
  );
}

export function StudioList({
  rows,
}: {
  rows: Array<{ label: string; value: string; accent?: string }>;
}) {
  return (
    <div className="studio-list">
      {rows.map((row) => (
        <div key={row.label}>
          <span>{row.label}</span>
          <strong style={{ color: row.accent }}>{row.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function StudioNextAction({ label }: { label: string }) {
  return (
    <button className="studio-next">
      <span>{label}</span>
      <ArrowRight size={14} />
    </button>
  );
}

function StudioStyles() {
  return (
    <style>{`
      .studio-page {
        max-width: 1180px;
        margin: 0 auto;
        color: var(--text);
      }
      .studio-hero {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 20px;
        padding: 22px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background:
          linear-gradient(135deg, var(--studio-accent-soft), transparent 55%),
          linear-gradient(90deg, var(--surface), var(--bg));
        margin-bottom: 16px;
      }
      .studio-eyebrow {
        color: var(--studio-accent);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 8px;
      }
      .studio-hero h1 {
        font-size: 30px;
        line-height: 1.1;
        letter-spacing: 0;
        margin-bottom: 8px;
      }
      .studio-hero p {
        color: var(--muted);
        max-width: 660px;
        font-size: 14px;
      }
      .studio-hero__actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .studio-btn {
        min-height: 36px;
        border-radius: 8px;
        border: 1px solid transparent;
        padding: 0 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        font-size: 13px;
        font-weight: 700;
        transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
      }
      .studio-btn:hover { transform: translateY(-1px); }
      .studio-btn--primary {
        background: linear-gradient(135deg, var(--studio-accent), var(--studio-accent-2));
        color: white;
        box-shadow: 0 8px 18px var(--studio-accent-soft);
      }
      .studio-btn--secondary {
        background: var(--surface);
        color: var(--text);
        border-color: var(--border2);
      }
      .studio-stats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }
      .studio-stat {
        padding: 14px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: linear-gradient(135deg, var(--stat-soft), transparent 70%), var(--surface);
      }
      .studio-stat span,
      .studio-stat small {
        display: block;
        color: var(--muted);
        font-size: 11px;
        font-weight: 650;
      }
      .studio-stat strong {
        display: block;
        color: var(--stat-accent);
        font-size: 24px;
        line-height: 1.1;
        margin: 4px 0 2px;
      }
      .studio-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 310px;
        gap: 18px;
        align-items: start;
      }
      .studio-layout__main,
      .studio-layout__aside {
        min-width: 0;
      }
      .studio-layout__aside {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .studio-section,
      .studio-panel {
        margin-bottom: 18px;
      }
      .studio-section__head,
      .studio-panel__head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 10px;
      }
      .studio-section h2,
      .studio-panel h2 {
        font-size: 15px;
        line-height: 1.2;
      }
      .studio-section__head p {
        color: var(--muted);
        font-size: 12px;
        margin-top: 3px;
      }
      .studio-panel {
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 14px;
        background: var(--surface);
      }
      .studio-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .studio-card {
        position: relative;
        min-width: 0;
        overflow: hidden;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
        padding: 14px;
        transition: border-color 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
      }
      .studio-card:hover {
        transform: translateY(-2px);
        border-color: var(--card-border);
        box-shadow: 0 10px 24px rgba(0,0,0,0.08);
      }
      .studio-card__stripe {
        position: absolute;
        inset: 0 auto 0 0;
        inline-size: 3px;
        background: var(--card-accent);
      }
      .studio-card__top {
        display: flex;
        justify-content: space-between;
        gap: 10px;
        align-items: flex-start;
        margin-bottom: 8px;
      }
      .studio-card h3,
      .studio-step h3 {
        font-size: 14px;
        line-height: 1.25;
      }
      .studio-card__top p,
      .studio-card__desc,
      .studio-step__meta,
      .studio-step__desc {
        color: var(--muted);
        font-size: 12px;
      }
      .studio-card__desc {
        line-height: 1.5;
        margin-bottom: 12px;
      }
      .studio-card__details {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 12px;
      }
      .studio-card__details span,
      .studio-pill {
        border-radius: 999px;
        border: 1px solid var(--card-border, var(--studio-accent-border));
        background: var(--card-soft, var(--studio-accent-soft));
        color: var(--card-accent, var(--studio-accent));
        font-size: 10px;
        font-weight: 800;
        padding: 3px 7px;
        white-space: nowrap;
      }
      .studio-add {
        min-height: 180px;
        border: 1.5px dashed var(--border2);
        border-radius: 8px;
        color: var(--muted);
        background: transparent;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-weight: 750;
      }
      .studio-add:hover {
        color: var(--studio-accent);
        border-color: var(--studio-accent);
        background: var(--studio-accent-soft);
      }
      .studio-progress {
        block-size: 7px;
        border-radius: 99px;
        background: var(--border);
        overflow: hidden;
      }
      .studio-progress span {
        display: block;
        block-size: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--card-accent, var(--studio-accent)), var(--studio-accent-2));
      }
      .studio-timeline {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .studio-step {
        display: flex;
        gap: 12px;
        padding: 13px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
      }
      .studio-step__index {
        inline-size: 38px;
        block-size: 38px;
        border-radius: 8px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--step-accent);
        background: var(--step-soft);
        font-size: 12px;
        font-weight: 900;
        font-family: monospace;
      }
      .studio-step__body {
        min-width: 0;
        flex: 1;
      }
      .studio-step__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 3px;
      }
      .studio-step__desc {
        line-height: 1.5;
        margin-top: 4px;
      }
      .studio-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }
      .studio-chips button {
        border: 1px solid var(--border);
        background: var(--surface);
        color: var(--muted);
        border-radius: 999px;
        padding: 6px 10px;
        font-size: 12px;
        font-weight: 700;
      }
      .studio-chips button.active,
      .studio-chips button:hover {
        color: var(--studio-accent);
        border-color: var(--studio-accent-border);
        background: var(--studio-accent-soft);
      }
      .studio-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .studio-list div {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border);
        font-size: 12px;
      }
      .studio-list div:last-child {
        padding-bottom: 0;
        border-bottom: 0;
      }
      .studio-list span { color: var(--muted); }
      .studio-list strong { color: var(--text); }
      .studio-next {
        inline-size: 100%;
        min-height: 38px;
        border-radius: 8px;
        border: 1px solid var(--studio-accent-border);
        background: var(--studio-accent-soft);
        color: var(--studio-accent);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        font-size: 13px;
        font-weight: 800;
      }
      @media (max-width: 1100px) {
        .studio-layout { grid-template-columns: 1fr; }
        .studio-layout__aside { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 860px) {
        .studio-hero { align-items: flex-start; flex-direction: column; }
        .studio-hero__actions { justify-content: flex-start; }
        .studio-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .studio-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 560px) {
        .studio-hero { padding: 17px; }
        .studio-hero h1 { font-size: 24px; }
        .studio-stats,
        .studio-grid,
        .studio-layout__aside { grid-template-columns: 1fr; }
      }
    `}</style>
  );
}
