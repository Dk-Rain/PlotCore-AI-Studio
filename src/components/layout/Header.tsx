"use client";
import { Search, Bell, HelpCircle, Plus, Moon, Sun, Menu, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useSidebar } from "@/context/SidebarContext";
import Link from "next/link";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

/* React type needed for IconBtn prop */
import type { ReactNode } from "react";

const notifications = [
  { id: 1, icon: "✅", title: "Generation complete",  desc: "The Lost Kingdom is ready to export",             time: "2m ago",  unread: true  },
  { id: 2, icon: "⚠️", title: "AI Director warning",  desc: "5 consistency issues found in Galactic Odyssey",  time: "1h ago",  unread: true  },
  { id: 3, icon: "🎬", title: "Scene render queued",  desc: "Dragon's Legacy scenes 1–5 added to queue",        time: "3h ago",  unread: false },
];

function IconBtn({ children, onClick, title }: {
  children: ReactNode;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <button className="hdr-icon-btn" onClick={onClick} title={title}>
      {children}
    </button>
  );
}

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { mobileOpen, setMobileOpen } = useSidebar();
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery]         = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router   = useRouter();
  const unread   = notifications.filter(n => n.unread).length;

  function handleSearch() {
    const q = query.trim();
    if (!q) { inputRef.current?.focus(); return; }
    router.push(`/dashboard?q=${encodeURIComponent(q)}`);
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") handleSearch();
  }

  return (
    <>
      <header className="app-header">
        {/* Mobile hamburger — toggles sidebar open/closed on ≤1024px */}
        <button
          className="hdr-icon-btn hdr-hamburger"
          onClick={() => setMobileOpen(!mobileOpen)}
          title={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        {/* Search */}
        <div className="search-wrap">
          <span className="search-icon"><Search size={14} /></span>
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            placeholder="Search projects, characters, scenes…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            aria-label="Search"
          />
          <button
            type="button"
            className="search-btn"
            onClick={handleSearch}
            aria-label="Run search"
            title="Search"
          >
            <Search size={13} />
          </button>
        </div>

        {/* Right actions */}
        <div className="hdr-actions">
          <IconBtn onClick={toggleTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </IconBtn>

          <IconBtn title="Help">
            <HelpCircle size={17} />
          </IconBtn>

          {/* Notifications */}
          <div className="hdr-notif-wrap">
            <IconBtn onClick={() => setNotifOpen(!notifOpen)} title="Notifications">
              <Bell size={17} />
              {unread > 0 && <span className="notif-dot">{unread}</span>}
            </IconBtn>

            {notifOpen && (
              <>
                <div className="hdr-notif-backdrop" onClick={() => setNotifOpen(false)} />
                <div className="dropdown hdr-notif-dropdown">
                  <div className="hdr-notif-hd">
                    <span className="hdr-notif-hd__title">Notifications</span>
                    <div className="hdr-notif-hd__actions">
                      <span className="hdr-notif-mark-read">Mark all read</span>
                      <button className="hdr-notif-close-btn" onClick={() => setNotifOpen(false)}>
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="hdr-notif-list">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        className={`hdr-notif-item${n.unread ? " hdr-notif-item--unread" : ""}`}
                      >
                        <span className="hdr-notif-item__icon">{n.icon}</span>
                        <div className="hdr-notif-item__body">
                          <div className="hdr-notif-item__row">
                            <span className="hdr-notif-item__title">{n.title}</span>
                            {n.unread && <span className="hdr-notif-item__unread-dot" />}
                          </div>
                          <p className="hdr-notif-item__desc">{n.desc}</p>
                          <span className="hdr-notif-item__time">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="hdr-notif-footer">
                    <button className="hdr-notif-footer__btn">View all notifications</button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="hdr-divider" />

          <Link href="/projects/new" className="btn btn-sm btn-primary">
            <Plus size={14} />
            <span className="hide-sm">New Project</span>
          </Link>
        </div>
      </header>

      <style>{`
        .hdr-icon-btn {
          width: 36px; height: 36px;
          border-radius: var(--r-md);
          display: flex; align-items: center; justify-content: center;
          background: none; border: none;
          color: var(--muted); cursor: pointer;
          transition: background 0.15s, color 0.15s;
          flex-shrink: 0; position: relative;
        }
        .hdr-icon-btn:hover { background: var(--surface2); color: var(--text); }

        /* Mobile hamburger: only visible on ≤1024px */
        .hdr-hamburger { display: none; }
        @media (max-width: 1024px) {
          .hdr-hamburger { display: flex !important; }
        }

        .hdr-actions {
          display: flex; align-items: center; gap: 4px;
          margin-left: auto;
          flex-shrink: 0;
        }

        .hdr-notif-wrap { position: relative; }
        .hdr-notif-backdrop { position: fixed; inset: 0; z-index: 40; }

        /* Dropdown anchors to right edge to avoid off-screen overflow on mobile */
        .hdr-notif-dropdown {
          right: 0;
          left: auto;
          min-width: min(320px, 92vw);
        }

        .hdr-notif-hd {
          display: flex; align-items: center; justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
        }
        .hdr-notif-hd__title { font-weight: 600; font-size: 13px; color: var(--text); }
        .hdr-notif-hd__actions { display: flex; align-items: center; gap: 10px; }
        .hdr-notif-mark-read { font-size: 11px; color: var(--brand-mid); cursor: pointer; font-weight: 500; }
        .hdr-notif-close-btn {
          background: none; border: none; color: var(--muted);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }

        .hdr-notif-list { max-height: 280px; overflow-y: auto; }
        .hdr-notif-item {
          display: flex; align-items: flex-start; gap: 12px;
          padding: 12px 16px; cursor: pointer;
          background: transparent;
          border-bottom: 1px solid var(--border);
          transition: background 0.15s;
        }
        .hdr-notif-item:hover { background: var(--surface2); }
        .hdr-notif-item--unread { background: var(--brand-subtle); }
        .hdr-notif-item--unread:hover { background: var(--surface2); }
        .hdr-notif-item__icon { font-size: 16px; flex-shrink: 0; margin-top: 2px; }
        .hdr-notif-item__body { flex: 1; min-width: 0; }
        .hdr-notif-item__row { display: flex; align-items: center; gap: 6px; }
        .hdr-notif-item__title {
          font-size: 12px; font-weight: 600; color: var(--text);
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .hdr-notif-item__unread-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--brand-mid); flex-shrink: 0;
        }
        .hdr-notif-item__desc {
          font-size: 11px; color: var(--muted); margin-top: 2px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .hdr-notif-item__time { font-size: 10px; color: var(--muted2); margin-top: 2px; display: block; }

        .hdr-notif-footer {
          padding: 10px 16px;
          border-top: 1px solid var(--border);
          text-align: center;
        }
        .hdr-notif-footer__btn {
          background: none; border: none;
          font-size: 12px; color: var(--brand-mid);
          cursor: pointer; font-weight: 500;
          font-family: inherit;
        }

        .hdr-divider {
          width: 1px; height: 20px;
          background: var(--border);
          margin: 0 4px;
        }

        /* Tighten header on very small screens */
        @media (max-width: 480px) {
          .hdr-divider { display: none; }
          .hdr-icon-btn { width: 32px; height: 32px; }
        }
      `}</style>
    </>
  );
}
