"use client";
import type { ReactNode } from "react";
import { useSidebar } from "@/context/SidebarContext";

export function MainContent({ children }: { children: ReactNode }) {
  const { collapsed, mobileOpen } = useSidebar();

  // On mobile (≤1024px) the sidebar slides over the content — no margin needed.
  // On desktop the content shifts with the sidebar width.
  // The CSS already overrides margin-left to 0 on ≤1024px via !important,
  // but we still track mobileOpen to allow future per-class overrides.
  const cls = [
    "main-content",
    collapsed && "main-content-collapsed",
    mobileOpen && "main-content-mobile",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <main className={cls} style={{ minWidth: 0 }}>
      {children}
    </main>
  );
}
