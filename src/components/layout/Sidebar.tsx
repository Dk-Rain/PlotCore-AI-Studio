"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Users, Mic, Globe, FileText, Film, BookOpen,
  Eye, Sparkles, ListVideo, Download, Share2, BarChart2,
  Crown, ChevronLeft, ChevronRight, X, FolderOpen, Lightbulb, Settings, LogOut,
} from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";

type NavSection = { section: string };
type NavLink    = {
  label: string;
  href: string;
  icon: React.ElementType;
  accent: string;
  desc?: string;
  badge?: string;
  badgeColor?: string;
};
type NavItem    = NavSection | NavLink;

const navItems: NavItem[] = [
  { label: "Dashboard",    href: "/dashboard",   icon: LayoutDashboard, accent: "#6d28d9", desc: "Overview" },
  { label: "Projects",     href: "/projects",    icon: FolderOpen,      accent: "#2563eb", desc: "Studio library" },
  { label: "Story Ideas",  href: "/story-ideas", icon: Lightbulb,       accent: "#7c3aed", desc: "Prompt lab", badge: "AI", badgeColor: "#7c3aed" },
  { section: "STORY CREATION" },
  { label: "Characters",   href: "/characters",  icon: Users,          accent: "#0d9488", desc: "Cast design" },
  { label: "Voices",       href: "/voices",      icon: Mic,            accent: "#db2777", desc: "Voice casting" },
  { label: "Worlds",       href: "/worlds",      icon: Globe,          accent: "#16a34a", desc: "Lore bible" },
  { label: "Script",       href: "/script",      icon: FileText,       accent: "#b45309", desc: "Draft pages" },
  { label: "Scenes",       href: "/scenes",      icon: Film,           accent: "#0891b2", desc: "Shot list" },
  { label: "Storyboard",   href: "/storyboard",  icon: BookOpen,       accent: "#7c3aed", desc: "Visual beats" },
  { section: "PRODUCTION" },
  { label: "PABU Director", href: "/ai-director", icon: Eye,            accent: "#b45309", desc: "Creative AI", badge: "5",   badgeColor: "#b45309" },
  { label: "Generate",     href: "/generate",    icon: Sparkles,       accent: "#059669", desc: "Create media", badge: "NEW", badgeColor: "#059669" },
  { label: "Render Queue", href: "/render-queue",icon: ListVideo,      accent: "#4f46e5", desc: "Jobs status" },
  { section: "DISTRIBUTE" },
  { label: "Export",          href: "/export",   icon: Download,       accent: "#0284c7", desc: "Deliverables" },
  { label: "Share & Publish", href: "/share",    icon: Share2,         accent: "#9333ea", desc: "Campaign links" },
  { label: "Analytics",       href: "/analytics",icon: BarChart2,      accent: "#4d7c0f", desc: "Audience signals" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();

  function handleSignOut() {
    localStorage.removeItem("pc_user");
    router.replace("/auth");
  }

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay hide-lg" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={["sidebar", collapsed ? "sidebar-collapsed" : "", mobileOpen ? "mobile-open" : ""].join(" ")} style={{ overflow: "visible" }}>

        {/* Inner clipping wrapper — clips logo/nav/footer but lets collapse pill overhang */}
        <div className="sb-inner">

        {/* ── Logo ── */}
        <div className="sb-logo" style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          <div className="sb-logo__icon">
            <Image src="/plotcore-logo.png" alt="" width={32} height={32} priority />
          </div>
          {!collapsed && (
            <div className="sb-logo__text">
              <div className="sb-logo__name">
                PlotCore
              </div>
              <div className="sb-logo__tagline">AI Storytelling Studio</div>
            </div>
          )}
          <button
            className="show-mobile-only sb-close-btn"
            onClick={() => setMobileOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Nav ── */}
        <nav className="sb-nav">
          {navItems.map((item, idx) => {
            if ("section" in item) {
              return collapsed ? (
                <div key={idx} className="sb-nav__section-mark" />
              ) : (
                <div key={idx} className="nav-label">
                  <span>{item.section}</span>
                </div>
              );
            }
            const Icon   = item.icon;
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item${active ? " nav-item-active" : ""}`}
                style={{
                  "--nav-accent": item.accent,
                  "--nav-accent-soft": `${item.accent}18`,
                  "--nav-accent-border": `${item.accent}35`,
                  justifyContent: collapsed ? "center" : "flex-start",
                  padding: collapsed ? "8px 0" : "9px 10px",
                } as React.CSSProperties}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
              >
                <span className="sb-nav__icon">
                  <Icon size={16} />
                </span>
                {!collapsed && (
                  <>
                    <span className="sb-nav__copy">
                      <span className="sb-nav__label">{item.label}</span>
                      {item.desc && <span className="sb-nav__desc">{item.desc}</span>}
                    </span>
                    {item.badge && !active && (
                      <span
                        className="sb-nav__badge"
                        style={{
                          background: item.badgeColor ? `${item.badgeColor}18` : "var(--border2)",
                          color:      item.badgeColor ?? "var(--muted)",
                          border:     item.badgeColor ? `1px solid ${item.badgeColor}35` : "none",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {collapsed && <div className="tooltip">{item.label}</div>}
              </Link>
            );
          })}
        </nav>

        {/* ── Pro Banner ── */}
        {!collapsed && (
          <div className="sb-pro">
            <div className="sb-pro__blob" />
            <div className="sb-pro__hd">
              <Crown size={12} className="sb-pro__crown" />
              <span className="sb-pro__plan-name">Pro Plan</span>
              <span className="sb-pro__tier">Free</span>
            </div>
            <div className="sb-pro__bar">
              <div className="sb-pro__bar-fill" />
            </div>
            <p className="sb-pro__note">23 GB / 100 GB. Upgrade for unlimited renders.</p>
            <button className="sb-pro__btn">Upgrade to Pro</button>
          </div>
        )}

        {/* ── Sign-out row ── */}
        <div className="sb-signout-row">
          <button
            className={`sb-signout-btn${collapsed ? " sb-signout-btn--collapsed" : ""}`}
            onClick={handleSignOut}
            title="Sign out"
          >
            <LogOut size={15} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>

        {/* ── User row ── */}
        <div className="sb-user" style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          <div className="sb-user__avatar-wrap">
            <div className="sb-user__avatar">JC</div>
            <div className="sb-user__status-dot" />
          </div>
          {!collapsed && (
            <>
              <div className="sb-user__info">
                <div className="sb-user__name">John Creator</div>
                <div className="sb-user__plan">Free Plan</div>
              </div>
              <Link href="/dashboard/settings" className="sb-user__settings-btn" title="Settings">
                <Settings size={14} />
              </Link>
            </>
          )}
          {collapsed && (
            <Link href="/dashboard/settings" className="sb-user__settings-btn sb-user__settings-btn--solo" title="Settings">
              <Settings size={14} />
            </Link>
          )}
        </div>

        </div>{/* /sb-inner */}

        {/* ── Collapse toggle — desktop only ── */}
        <button
          className="sb-collapse-btn show-desktop-collapse"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      <style>{`
        .sb-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          height: var(--header-h);
          padding: 0 14px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .sb-logo__icon {
          width: 32px; height: 32px;
          border-radius: 9px;
          background: #050510;
          box-shadow: 0 2px 12px var(--brand-glow);
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .sb-logo__icon :global(img) {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .sb-logo__text { min-width: 0; flex: 1; }
        .sb-logo__name { font-weight: 700; font-size: 15px; line-height: 1.25; color: var(--text); }
        .sb-logo__tagline { font-size: 10px; color: var(--muted2); letter-spacing: 0.06em; }
        .sb-close-btn {
          margin-left: auto; background: none; border: none;
          color: var(--muted); padding: 4px; cursor: pointer;
        }

        /* Inner clip wrapper — all sidebar chrome sits here */
        .sb-inner {
          display: flex;
          flex-direction: column;
          flex: 1;
          height: 100%;
          overflow: hidden;
          background: var(--surface);
          border-right: 1px solid var(--border);
        }

        .sb-nav {
          flex: 1; overflow-y: auto;
          padding: 12px 8px 10px;
          display: flex; flex-direction: column; gap: 4px;
        }
        .sb-nav__section-mark {
          inline-size: 22px;
          block-size: 1px;
          background: var(--border2);
          margin: 10px auto 5px;
          opacity: 0.8;
        }
        .sb-nav__icon {
          inline-size: 30px;
          block-size: 30px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: var(--nav-accent-soft);
          color: var(--nav-accent);
          border: 1px solid var(--nav-accent-border);
          transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
        }
        .sb-nav__copy {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1px;
        }
        .sb-nav__label {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          line-height: 1.2;
        }
        .sb-nav__desc {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 10.5px;
          font-weight: 500;
          line-height: 1.2;
          color: var(--muted2);
        }
        .sb-nav__badge {
          font-size: 10px; font-weight: 700;
          padding: 2px 6px; border-radius: var(--r-sm);
          flex-shrink: 0;
          line-height: 1.2;
        }
        .nav-label {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 16px 12px 5px;
        }
        .nav-label::after {
          content: "";
          block-size: 1px;
          flex: 1;
          background: linear-gradient(90deg, var(--border2), transparent);
        }
        .nav-item {
          position: relative;
          min-block-size: 48px;
          border: 1px solid transparent;
        }
        .nav-item:hover {
          background: var(--surface2);
          border-color: var(--border);
        }
        .nav-item:hover .sb-nav__icon {
          transform: translateY(-1px);
          background: var(--nav-accent);
          border-color: var(--nav-accent);
          color: #fff;
        }
        .nav-item-active {
          background:
            linear-gradient(90deg, var(--nav-accent-soft), transparent 72%),
            var(--surface2);
          color: var(--text) !important;
          border-color: var(--nav-accent-border);
          box-shadow: none;
        }
        .nav-item-active::before {
          content: "";
          position: absolute;
          left: 0;
          top: 9px;
          bottom: 9px;
          inline-size: 3px;
          border-radius: 0 999px 999px 0;
          background: var(--nav-accent);
        }
        .nav-item-active .sb-nav__icon {
          background: var(--nav-accent);
          border-color: var(--nav-accent);
          color: #fff;
          box-shadow: 0 6px 16px var(--nav-accent-soft);
        }
        .nav-item-active .sb-nav__label {
          font-weight: 750;
        }
        .nav-item-active .sb-nav__desc {
          color: var(--muted);
        }

        .sb-pro {
          margin: 0 10px 10px;
          border-radius: var(--r-lg);
          padding: 14px;
          background: linear-gradient(135deg, #3b0764, var(--brand));
          position: relative; overflow: hidden;
        }
        .sb-pro__blob {
          position: absolute; top: 0; right: 0;
          width: 80px; height: 80px; border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.12), transparent);
          transform: translate(25%,-25%);
        }
        .sb-pro__hd { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
        .sb-pro__crown { color: #fde047; }
        .sb-pro__plan-name { font-size: 12px; font-weight: 700; color: #fff; }
        .sb-pro__tier { margin-left: auto; font-size: 10px; color: rgba(255,255,255,0.5); }
        .sb-pro__bar {
          height: 3px; border-radius: 99px;
          background: rgba(255,255,255,0.15);
          margin-bottom: 8px; overflow: hidden;
        }
        .sb-pro__bar-fill { height: 100%; width: 23%; border-radius: 99px; background: #fde047; }
        .sb-pro__note { font-size: 11px; color: rgba(255,255,255,0.55); margin-bottom: 10px; line-height: 1.5; }
        .sb-pro__btn {
          width: 100%; background: #fff; color: var(--brand);
          font-size: 11px; font-weight: 700;
          border-radius: 8px; padding: 7px 0;
          border: none; cursor: pointer;
        }

        .sb-user {
          display: flex; align-items: center; gap: 10px;
          padding: 12px; border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .sb-user__avatar-wrap { position: relative; flex-shrink: 0; }
        .sb-user__avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg, var(--brand), #ec4899);
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 11px; font-weight: 700;
        }
        .sb-user__status-dot {
          position: absolute; bottom: -2px; right: -2px;
          width: 10px; height: 10px; border-radius: 50%;
          background: #22c55e; border: 2px solid var(--surface);
        }
        .sb-user__info { flex: 1; min-width: 0; }
        .sb-user__name { font-size: 13px; font-weight: 600; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sb-user__plan { font-size: 11px; color: var(--muted); }
        .sb-user__settings-btn {
          background: none; border: none; color: var(--muted);
          padding: 6px; border-radius: var(--r-sm); cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          text-decoration: none; flex-shrink: 0;
        }
        .sb-user__settings-btn:hover { background: var(--surface2); color: var(--text); }
        .sb-user__settings-btn--solo { margin-left: -6px; }

        .sb-signout-row {
          padding: 6px 10px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .sb-signout-btn {
          display: flex; align-items: center; gap: 9px;
          width: 100%; padding: 9px 10px;
          border-radius: var(--r-md);
          border: 1px solid transparent;
          background: none;
          color: var(--danger);
          font-size: 13px; font-weight: 600;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }
        .sb-signout-btn:hover {
          background: var(--danger-bg);
          border-color: rgba(220,38,38,0.18);
        }
        .sb-signout-btn--collapsed {
          justify-content: center;
          padding: 9px 0;
        }

        .sb-collapse-btn {
          position: absolute;
          /* sit exactly on the right edge — half in, half out */
          right: -13px;
          top: 72px;
          width: 26px; height: 26px; border-radius: 50%;
          background: var(--surface);
          border: 1.5px solid var(--border2);
          display: none; align-items: center; justify-content: center;
          color: var(--muted); cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.14);
          z-index: 60;
          transition: background 0.15s, color 0.15s, border-color 0.15s, transform 0.15s;
        }
        .sb-collapse-btn:hover {
          background: var(--brand-subtle);
          border-color: var(--brand-mid);
          color: var(--brand-mid);
          transform: scale(1.1);
        }
        /* Desktop-only: sidebar collapse pill */
        @media (min-width: 1025px) {
          .sb-collapse-btn.show-desktop-collapse { display: flex !important; }
          /* Sidebar must be overflow:visible for the pill to show — set inline */
        }
        /* Mobile: sidebar slides in as an overlay with z-index above content */
        @media (max-width: 1024px) {
          .sidebar { z-index: 50; }
          .sb-inner { border-right: none; }
          .sb-close-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
