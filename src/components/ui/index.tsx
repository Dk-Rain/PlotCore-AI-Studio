import React from "react";
import { cn } from "@/lib/utils";

/* ─────────────── Card ─────────────── */
interface CardProps {
  className?: string;
  children: React.ReactNode;
  hover?: boolean;
  padding?: boolean;
}
export function Card({ className, children, hover, padding = true }: CardProps) {
  return (
    <div className={cn(
      "rounded-2xl border bg-(--surface) border-(--border)",
      hover && "card-hover cursor-pointer",
      padding && "p-5",
      className
    )}>
      {children}
    </div>
  );
}

/* ─────────────── Badge ─────────────── */
interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "purple" | "info" | "blue";
  size?: "sm" | "md";
  className?: string;
  dot?: boolean;
}
export function Badge({ children, variant = "default", size = "sm", dot, className }: BadgeProps) {
  const variants: Record<string, string> = {
    default: "bg-(--border) text-(--muted)",
    success: "bg-green-500/12 text-green-500 border border-green-500/20",
    warning: "bg-yellow-500/12 text-yellow-500 border border-yellow-500/20",
    danger: "bg-red-500/12 text-red-500 border border-red-500/20",
    purple: "bg-purple-500/12 text-purple-400 border border-purple-500/20",
    info: "bg-blue-500/12 text-blue-400 border border-blue-500/20",
    blue: "bg-blue-500/12 text-blue-400 border border-blue-500/20",
  };
  const sizes = { sm: "px-2 py-0.5 text-[11px]", md: "px-2.5 py-1 text-xs" };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full font-semibold", variants[variant], sizes[size], className)}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

/* ─────────────── Button ─────────────── */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "xs" | "sm" | "md" | "lg";
  children: React.ReactNode;
  loading?: boolean;
}
export function Button({ variant = "primary", size = "md", children, className, loading, disabled, ...props }: ButtonProps) {
  const variants: Record<string, string> = {
    primary: "btn-gradient text-white font-semibold",
    secondary: "bg-(--surface) border border-(--border2) text-(--text) hover:bg-(--surface2) hover:border-(--border2)",
    ghost: "text-(--muted) hover:text-(--text) hover:bg-(--surface)",
    outline: "border border-(--accent) text-(--accent) hover:bg-purple-50 dark:hover:bg-purple-900/20",
    danger: "bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/20",
  };
  const sizes: Record<string, string> = {
    xs: "px-2.5 py-1 text-xs rounded-lg gap-1",
    sm: "px-3 py-1.5 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2 text-sm rounded-xl gap-2",
    lg: "px-5 py-2.5 text-sm rounded-xl gap-2",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center transition-all font-medium",
        variants[variant], sizes[size],
        (loading || disabled) && "opacity-50 cursor-not-allowed",
        className
      )}
      disabled={loading || disabled}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}

/* ─────────────── PageHeader ─────────────── */
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: string;
}
export function PageHeader({ title, subtitle, actions, breadcrumb }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6 gap-4">
      <div>
        {breadcrumb && (
          <div className="text-xs text-(--muted) mb-1 flex items-center gap-1">
            <span>{breadcrumb}</span>
            <span className="text-(--border2)">›</span>
            <span>{title}</span>
          </div>
        )}
        <h1 className="text-xl font-bold text-(--text) leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-(--muted) mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

/* ─────────────── StatCard ─────────────── */
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
  change?: string;
  changeUp?: boolean;
}
export function StatCard({ label, value, icon, color = "#7c3aed", change, changeUp }: StatCardProps) {
  return (
    <div className="bg-(--surface) border border-(--border) rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        {icon && (
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
            <span style={{ color }}>{icon}</span>
          </div>
        )}
        {change && (
          <span className={cn("text-[11px] font-semibold px-1.5 py-0.5 rounded-lg", changeUp !== false ? "text-green-500 bg-green-500/10" : "text-red-400 bg-red-500/10")}>
            {changeUp !== false ? "↑" : "↓"} {change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-(--text) mb-0.5" style={{ color }}>{value}</div>
      <div className="text-xs text-(--muted) font-medium">{label}</div>
    </div>
  );
}

/* ─────────────── EmptyState ─────────────── */
interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}
export function EmptyState({ emoji = "📭", title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-60">{emoji}</div>
      <h3 className="font-semibold text-(--text) mb-1">{title}</h3>
      {description && <p className="text-sm text-(--muted) max-w-xs mb-4">{description}</p>}
      {action}
    </div>
  );
}

/* ─────────────── SectionTitle ─────────────── */
export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-semibold text-(--text) text-sm">{children}</h2>
      {action && <div>{action}</div>}
    </div>
  );
}
