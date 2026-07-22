"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Zap,
  Plus,
  X,
  List,
  LayoutGrid,
  Film,
  Clock,
  Users,
  Camera,
  Music,
  Volume2,
  Pencil,
  ChevronRight,
  Sparkles,
  FileVideo,
  CheckCircle2,
  Trash2,
  Check,
} from "lucide-react";
import { mockScenes, mockCharacters } from "@/lib/mock-data";
import { Scene } from "@/lib/types";
import { readUserScenes, saveScene, deleteScene, uid } from "@/lib/studio-store";
import { markActiveProjectStep } from "@/lib/project-store";

/* ─────────────────────────── helpers ─────────────────────────── */

type StatusFilter = "all" | "generated" | "reviewed" | "planned";
type ViewMode = "list" | "grid";

const STATUS_COLOR: Record<string, string> = {
  generated: "#10b981",
  reviewed:  "#8b5cf6",
  planned:   "#f59e0b",
};
const STATUS_BG: Record<string, string> = {
  generated: "rgba(16,185,129,.15)",
  reviewed:  "rgba(139,92,246,.15)",
  planned:   "rgba(245,158,11,.15)",
};
const STATUS_BORDER: Record<string, string> = {
  generated: "rgba(16,185,129,.35)",
  reviewed:  "rgba(139,92,246,.35)",
  planned:   "rgba(245,158,11,.35)",
};
const STATUS_LABEL: Record<string, string> = {
  generated: "Generated",
  reviewed:  "Reviewed",
  planned:   "Planned",
};

const THUMB_GRADIENTS = [
  "linear-gradient(135deg,#0f4c75,#1b6ca8)",
  "linear-gradient(135deg,#2d1b69,#6b3fa0)",
  "linear-gradient(135deg,#1a3a1a,#2d6a2d)",
  "linear-gradient(135deg,#4a1a1a,#8b3030)",
  "linear-gradient(135deg,#0d3d4f,#1a7a8c)",
];

function thumbGradient(id: string) {
  const n = id.charCodeAt(id.length - 1) % THUMB_GRADIENTS.length;
  return THUMB_GRADIENTS[n];
}

function fmtDuration(s: number) {
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function charName(id: string) {
  return mockCharacters.find((c) => c.id === id)?.name ?? id;
}

/* ═══════════════════════════ PAGE ═══════════════════════════════ */

export default function ScenesPage() {
  const [view, setView] = useState<ViewMode>("list");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [userScenes,   setUserScenes]   = useState<Scene[]>([]);
  const [savedToast,   setSavedToast]   = useState(false);

  /* add-form state */
  const [form, setForm] = useState({
    title: "",
    cameraAngle: "",
    dialogue: "",
    actions: "",
    duration: "",
    status: "planned",
  });

  /* Load persisted scenes on mount */
  useEffect(() => { setUserScenes(readUserScenes()); }, []);
  function refreshScenes() { setUserScenes(readUserScenes()); }

  /* combined list — user first, then mock seed */
  const allScenes = useMemo(() => [...userScenes, ...mockScenes], [userScenes]);

  /* derived */
  const generated = allScenes.filter((s) => s.status === "generated").length;
  const reviewed  = allScenes.filter((s) => s.status === "reviewed").length;

  const filtered = allScenes.filter(
    (s) => statusFilter === "all" || s.status === statusFilter,
  );

  /* save new scene */
  function handleCreateScene() {
    if (!form.title.trim()) return;
    const scene: Scene = {
      id:             uid("s"),
      projectId:      "user",
      number:         allScenes.length + 1,
      title:          form.title.trim(),
      characters:     [],
      dialogue:       form.dialogue,
      actions:        form.actions,
      cameraAngle:    form.cameraAngle,
      expressions:    "",
      environmentId:  "",
      soundEffects:   "",
      backgroundMusic:"",
      duration:       parseInt(form.duration) || 30,
      status:         (form.status as Scene["status"]),
    };
    saveScene(scene);
    markActiveProjectStep("scenes");
    refreshScenes();
    setShowAddPanel(false);
    setForm({ title: "", cameraAngle: "", dialogue: "", actions: "", duration: "", status: "planned" });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  /* delete a user scene */
  function handleDeleteScene(id: string) {
    deleteScene(id);
    refreshScenes();
    if (selectedScene?.id === id) setSelectedScene(null);
  }

  /* close either panel */
  function closeAll() {
    setSelectedScene(null);
    setShowAddPanel(false);
  }

  const panelOpen = !!selectedScene || showAddPanel;

  return (
    <>
      {/* ─── styles ─── */}
      <style>{`
        /* ── page ── */
        .sn-page {
          color: var(--text);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 36px 32px 80px;
          transition: padding-right .25s;
        }
        .sn-page-shifted { padding-right: 432px; }

        /* ── header ── */
        .sn-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 32px;
        }
        .sn-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .15em;
          color: #06b6d4;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .sn-h1 {
          font-size: 32px;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.15;
          background: linear-gradient(120deg, var(--text) 40%, #06b6d4);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .sn-subtitle {
          margin-top: 6px;
          font-size: 14px;
          color: var(--muted);
          max-width: 480px;
        }
        .sn-header-actions {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-shrink: 0;
          padding-top: 4px;
        }

        /* ── buttons ── */
        .sn-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 9px 16px;
          border-radius: var(--r-md);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          transition: opacity .15s, transform .1s;
        }
        .sn-btn:active { transform: scale(.97); }
        .sn-btn-ghost {
          background: var(--surface2);
          color: var(--text);
          border: 1px solid var(--border2);
        }
        .sn-btn-ghost:hover { background: #252c42; }
        .sn-btn-primary {
          background: linear-gradient(135deg, #06b6d4, #6366f1);
          color: #fff;
        }
        .sn-btn-primary:hover { opacity: .88; }
        .sn-btn-green {
          background: linear-gradient(135deg, #059669, #10b981);
          color: #fff;
          width: 100%;
          justify-content: center;
          padding: 12px 20px;
          font-size: 14px;
          border-radius: var(--r-lg);
        }
        .sn-btn-green:hover { opacity: .88; }

        /* ── stats ── */
        .sn-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 28px;
        }
        .sn-stat {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--r-lg);
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .sn-stat-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--r-md);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .sn-stat-label {
          font-size: 12px;
          color: var(--muted);
          margin-bottom: 3px;
        }
        .sn-stat-value {
          font-size: 24px;
          font-weight: 800;
          line-height: 1;
        }

        /* ── toolbar ── */
        .sn-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .sn-chips {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .sn-chip {
          padding: 7px 14px;
          border-radius: 99px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--border2);
          background: var(--surface);
          color: var(--muted);
          transition: all .15s;
        }
        .sn-chip:hover { color: var(--text); }
        .sn-chip-active-all      { background: rgba(6,182,212,.15);   border-color: #06b6d4;  color: #06b6d4; }
        .sn-chip-active-generated{ background: rgba(16,185,129,.15);  border-color: #10b981;  color: #10b981; }
        .sn-chip-active-reviewed { background: rgba(139,92,246,.15);  border-color: #8b5cf6;  color: #8b5cf6; }
        .sn-chip-active-planned  { background: rgba(245,158,11,.15);  border-color: #f59e0b;  color: #f59e0b; }
        .sn-view-toggle {
          display: flex;
          gap: 4px;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: var(--r-md);
          padding: 4px;
        }
        .sn-view-btn {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: none;
          background: transparent;
          color: var(--muted2);
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: background .15s, color .15s;
        }
        .sn-view-btn:hover { color: var(--text); }
        .sn-view-btn-active { background: var(--surface2); color: #06b6d4; }

        /* ── LIST VIEW ── */
        .sn-list {
          display: flex;
          flex-direction: column;
          position: relative;
        }
        .sn-list-connector {
          position: absolute;
          left: 27px;
          top: 0;
          bottom: 0;
          width: 2px;
          background: var(--border);
          z-index: 0;
        }
        .sn-row {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 18px 20px 18px 0;
          border-radius: var(--r-lg);
          cursor: pointer;
          transition: background .15s;
          position: relative;
          z-index: 1;
        }
        .sn-row:hover { background: rgba(255,255,255,.02); }
        .sn-row-num {
          width: 56px;
          flex-shrink: 0;
          display: flex;
          justify-content: center;
          padding-top: 4px;
          z-index: 2;
        }
        .sn-num-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 13px;
          font-weight: 800;
          border: 2px solid currentColor;
          background: var(--bg);
          flex-shrink: 0;
        }
        .sn-row-thumb {
          width: 80px;
          height: 60px;
          border-radius: var(--r-md);
          overflow: hidden;
          flex-shrink: 0;
          position: relative;
          background: var(--surface2);
        }
        .sn-row-body {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .sn-row-top {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .sn-row-title {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.3;
        }
        .sn-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          border-radius: 99px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .07em;
          flex-shrink: 0;
          border: 1px solid transparent;
        }
        .sn-row-meta {
          font-size: 12px;
          color: var(--muted);
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .sn-meta-dot { color: var(--muted2); }
        .sn-row-dialogue {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.45;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
          font-style: italic;
        }
        .sn-row-chips {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }
        .sn-mini-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 99px;
          font-size: 11px;
          font-weight: 600;
          background: var(--surface2);
          border: 1px solid var(--border);
          color: var(--muted);
        }
        .sn-row-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
          padding-top: 2px;
        }
        .sn-icon-btn {
          width: 32px;
          height: 32px;
          border-radius: var(--r-md);
          background: var(--surface2);
          border: 1px solid var(--border);
          color: var(--muted);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: background .15s, color .15s, border-color .15s;
        }
        .sn-icon-btn:hover { background: #252c42; color: var(--text); border-color: var(--border2); }
        .sn-gen-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 12px;
          border-radius: var(--r-md);
          font-size: 11px;
          font-weight: 700;
          background: rgba(245,158,11,.12);
          border: 1px solid rgba(245,158,11,.3);
          color: #f59e0b;
          cursor: pointer;
          transition: background .15s;
        }
        .sn-gen-btn:hover { background: rgba(245,158,11,.22); }

        /* ── GRID VIEW ── */
        .sn-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }
        .sn-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--r-lg);
          overflow: hidden;
          cursor: pointer;
          transition: box-shadow .2s, transform .15s, border-color .2s;
          display: flex;
          flex-direction: column;
        }
        .sn-card:hover {
          box-shadow: var(--shadow-lg);
          transform: translateY(-2px);
          border-color: var(--border2);
        }
        .sn-card-thumb {
          width: 100%;
          height: 140px;
          position: relative;
          overflow: hidden;
          background: var(--surface2);
          flex-shrink: 0;
        }
        .sn-card-num {
          position: absolute;
          top: 10px;
          left: 10px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 12px;
          font-weight: 800;
          border: 2px solid currentColor;
          background: rgba(0,0,0,.6);
          z-index: 2;
        }
        .sn-card-body {
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }
        .sn-card-title {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.3;
        }
        .sn-card-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          flex-wrap: wrap;
        }
        .sn-card-dialogue {
          font-size: 12px;
          color: var(--muted);
          font-style: italic;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .sn-cam-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 99px;
          font-size: 11px;
          font-weight: 600;
          background: rgba(6,182,212,.1);
          border: 1px solid rgba(6,182,212,.25);
          color: #06b6d4;
        }

        /* ── right panel (detail + add) ── */
        .sn-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.4);
          z-index: 40;
        }
        .sn-panel {
          position: fixed;
          top: 0;
          right: 0;
          width: 400px;
          height: 100vh;
          background: var(--surface);
          border-left: 1px solid var(--border2);
          z-index: 50;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-lg);
          animation: sn-slide-in .22s cubic-bezier(.4,0,.2,1);
          overflow: hidden;
        }
        @keyframes sn-slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        .sn-panel-header {
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }
        .sn-panel-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .12em;
          color: var(--muted2);
          margin-bottom: 2px;
        }
        .sn-panel-title {
          font-size: 16px;
          font-weight: 800;
        }
        .sn-close-btn {
          width: 32px;
          height: 32px;
          border-radius: var(--r-md);
          background: var(--surface2);
          border: 1px solid var(--border2);
          display: grid;
          place-items: center;
          cursor: pointer;
          color: var(--muted);
          transition: background .15s, color .15s;
          flex-shrink: 0;
        }
        .sn-close-btn:hover { background: #252c42; color: var(--text); }
        .sn-panel-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          scrollbar-width: thin;
          scrollbar-color: var(--border2) transparent;
        }
        .sn-panel-thumb {
          width: 100%;
          height: 160px;
          border-radius: var(--r-lg);
          overflow: hidden;
          position: relative;
          background: var(--surface2);
          flex-shrink: 0;
        }
        .sn-pf {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .sn-pf-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .1em;
          color: var(--muted2);
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .sn-pf-value {
          font-size: 13px;
          color: var(--text);
          line-height: 1.55;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: var(--r-md);
          padding: 10px 12px;
        }
        .sn-panel-footer {
          padding: 16px 20px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }

        /* ── add-panel form ── */
        .sn-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .sn-form-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--muted);
        }
        .sn-input, .sn-select, .sn-textarea {
          background: var(--surface2);
          border: 1px solid var(--border2);
          border-radius: var(--r-md);
          padding: 9px 12px;
          font-size: 13px;
          color: var(--text);
          outline: none;
          transition: border-color .15s;
          font-family: inherit;
          width: 100%;
        }
        .sn-input::placeholder, .sn-textarea::placeholder { color: var(--muted2); }
        .sn-input:focus, .sn-select:focus, .sn-textarea:focus { border-color: #06b6d4; }
        .sn-select { appearance: none; cursor: pointer; }
        .sn-textarea { resize: vertical; min-height: 90px; line-height: 1.5; }

        /* ── empty ── */
        .sn-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 80px 20px;
          color: var(--muted2);
          text-align: center;
        }
        .sn-empty-title { font-size: 15px; font-weight: 700; color: var(--muted); }
        .sn-empty-sub   { font-size: 13px; }

        /* ── responsive ── */
        @media (max-width: 1100px) {
          .sn-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 860px) {
          .sn-grid { grid-template-columns: repeat(2, 1fr); }
          .sn-stats { grid-template-columns: repeat(2, 1fr); }
          .sn-page-shifted { padding-right: 32px; }
        }
        @media (max-width: 640px) {
          .sn-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 560px) {
          .sn-page { padding: 24px 16px 60px; }
          .sn-h1   { font-size: 26px; }
          .sn-panel { width: 100%; }
          .sn-row-thumb { display: none; }
          .sn-header { flex-direction: column; }
        }
        @media (max-width: 480px) {
          .sn-stats { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      {/* ── Saved toast ── */}
      {savedToast && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#06b6d4", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(6,182,212,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <Check size={14} /> Scene added to your shot list!
        </div>
      )}

      <div className={`sn-page${panelOpen ? " sn-page-shifted" : ""}`}>

        {/* ─── Header ─── */}
        <div className="sn-header">
          <div>
            <p className="sn-eyebrow">Shot List</p>
            <h1 className="sn-h1">Scenes</h1>
            <p className="sn-subtitle">
              Plan and build every scene beat — dialogue, camera, expressions, sound.
            </p>
          </div>
          <div className="sn-header-actions">
            <button className="sn-btn sn-btn-ghost">
              <Zap size={15} />
              Auto-Plan
            </button>
            <button
              className="sn-btn sn-btn-primary"
              onClick={() => { setSelectedScene(null); setShowAddPanel(true); }}
            >
              <Plus size={15} />
              Add Scene
            </button>
          </div>
        </div>

        {/* ─── Stats ─── */}
        <div className="sn-stats">
          <div className="sn-stat">
            <div className="sn-stat-icon" style={{ background: "rgba(6,182,212,.15)" }}>
              <Film size={18} color="#06b6d4" />
            </div>
            <div>
              <div className="sn-stat-label">Total Scenes</div>
              <div className="sn-stat-value" style={{ color: "#06b6d4" }}>15</div>
            </div>
          </div>
          <div className="sn-stat">
            <div className="sn-stat-icon" style={{ background: "rgba(16,185,129,.15)" }}>
              <FileVideo size={18} color="#10b981" />
            </div>
            <div>
              <div className="sn-stat-label">Generated</div>
              <div className="sn-stat-value" style={{ color: "#10b981" }}>{generated}</div>
            </div>
          </div>
          <div className="sn-stat">
            <div className="sn-stat-icon" style={{ background: "rgba(139,92,246,.15)" }}>
              <CheckCircle2 size={18} color="#8b5cf6" />
            </div>
            <div>
              <div className="sn-stat-label">Reviewed</div>
              <div className="sn-stat-value" style={{ color: "#8b5cf6" }}>{reviewed}</div>
            </div>
          </div>
          <div className="sn-stat">
            <div className="sn-stat-icon" style={{ background: "rgba(245,158,11,.15)" }}>
              <Sparkles size={18} color="#f59e0b" />
            </div>
            <div>
              <div className="sn-stat-label">Planned</div>
              <div className="sn-stat-value" style={{ color: "#f59e0b" }}>12</div>
            </div>
          </div>
        </div>

        {/* ─── Toolbar ─── */}
        <div className="sn-toolbar">
          <div className="sn-chips">
            {(["all", "generated", "reviewed", "planned"] as StatusFilter[]).map((s) => (
              <button
                key={s}
                className={`sn-chip${statusFilter === s ? ` sn-chip-active-${s}` : ""}`}
                onClick={() => setStatusFilter(s)}
              >
                {s === "all" ? "All" : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
          <div className="sn-view-toggle">
            <button
              className={`sn-view-btn${view === "list" ? " sn-view-btn-active" : ""}`}
              onClick={() => setView("list")}
              title="List view"
            >
              <List size={15} />
            </button>
            <button
              className={`sn-view-btn${view === "grid" ? " sn-view-btn-active" : ""}`}
              onClick={() => setView("grid")}
              title="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>

        {/* ─── Content ─── */}
        {filtered.length === 0 ? (
          <div className="sn-empty">
            <Film size={40} style={{ opacity: 0.3 }} />
            <div className="sn-empty-title">No scenes yet</div>
            <div className="sn-empty-sub">Add your first scene or change the filter.</div>
          </div>
        ) : view === "list" ? (
          <ListView
            scenes={filtered}
            onSelect={setSelectedScene}
            selectedId={selectedScene?.id ?? null}
          />
        ) : (
          <GridView
            scenes={filtered}
            onSelect={setSelectedScene}
            selectedId={selectedScene?.id ?? null}
          />
        )}
      </div>

      {/* ─── Overlay ─── */}
      {panelOpen && (
        <div className="sn-overlay" onClick={closeAll} />
      )}

      {/* ─── Detail panel ─── */}
      {selectedScene && (
        <DetailPanel
          scene={selectedScene}
          onClose={() => setSelectedScene(null)}
          onGenerate={(id) => {
            const updated = { ...selectedScene, status: "generated" as const };
            saveScene(updated);
            refreshScenes();
          }}
        />
      )}

      {/* ─── Add panel ─── */}
      {showAddPanel && (
        <AddPanel
          form={form}
          setForm={setForm}
          onClose={() => setShowAddPanel(false)}
          onCreate={handleCreateScene}
        />
      )}
    </>
  );
}

/* ════════════════════════ LIST VIEW ════════════════════════════ */

function ListView({
  scenes,
  onSelect,
  selectedId,
}: {
  scenes: Scene[];
  onSelect: (s: Scene) => void;
  selectedId: string | null;
}) {
  return (
    <div className="sn-list">
      <div className="sn-list-connector" />
      {scenes.map((scene) => {
        const sc = STATUS_COLOR[scene.status] ?? "#8b92a9";
        const sb = STATUS_BG[scene.status]    ?? "transparent";
        const sbrd = STATUS_BORDER[scene.status] ?? "transparent";
        const isSelected = scene.id === selectedId;
        return (
          <div
            key={scene.id}
            className="sn-row"
            style={isSelected ? { background: "rgba(6,182,212,.04)", borderRadius: "var(--r-lg)" } : {}}
            onClick={() => onSelect(scene)}
          >
            {/* number badge */}
            <div className="sn-row-num">
              <div
                className="sn-num-badge"
                style={{ color: sc, borderColor: sc }}
              >
                {scene.number}
              </div>
            </div>

            {/* thumbnail */}
            <div className="sn-row-thumb">
              {scene.thumbnail ? (
                <Image
                  src={scene.thumbnail}
                  alt={scene.title}
                  fill
                  style={{ objectFit: "cover" }}
                  sizes="80px"
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: thumbGradient(scene.id),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Film size={20} color="rgba(255,255,255,.35)" />
                </div>
              )}
            </div>

            {/* body */}
            <div className="sn-row-body">
              <div className="sn-row-top">
                <span className="sn-row-title">{scene.title}</span>
                <span
                  className="sn-status-pill"
                  style={{ background: sb, color: sc, borderColor: sbrd }}
                >
                  {STATUS_LABEL[scene.status]}
                </span>
              </div>
              <div className="sn-row-meta">
                <span>Project {scene.projectId}</span>
                <span className="sn-meta-dot">·</span>
                <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <Camera size={11} />
                  {scene.cameraAngle}
                </span>
              </div>
              <div className="sn-row-dialogue">
                &ldquo;{scene.dialogue}&rdquo;
              </div>
              <div className="sn-row-chips">
                <span className="sn-mini-chip">
                  <Clock size={10} />
                  {fmtDuration(scene.duration)}
                </span>
                <span className="sn-mini-chip">
                  <Users size={10} />
                  {scene.characters.length} char
                </span>
              </div>
            </div>

            {/* actions */}
            <div
              className="sn-row-actions"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="sn-icon-btn" title="Edit">
                <Pencil size={13} />
              </button>
              <button
                className="sn-icon-btn"
                title="Expand"
                onClick={() => onSelect(scene)}
              >
                <ChevronRight size={13} />
              </button>
              {scene.status === "planned" && (
                <button className="sn-gen-btn">
                  <Zap size={11} />
                  Generate
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════ GRID VIEW ════════════════════════════ */

function GridView({
  scenes,
  onSelect,
  selectedId,
}: {
  scenes: Scene[];
  onSelect: (s: Scene) => void;
  selectedId: string | null;
}) {
  return (
    <div className="sn-grid">
      {scenes.map((scene) => {
        const sc = STATUS_COLOR[scene.status] ?? "#8b92a9";
        const sb = STATUS_BG[scene.status]    ?? "transparent";
        const sbrd = STATUS_BORDER[scene.status] ?? "transparent";
        const isSelected = scene.id === selectedId;
        return (
          <div
            key={scene.id}
            className="sn-card"
            style={isSelected ? { borderColor: "#06b6d4" } : {}}
            onClick={() => onSelect(scene)}
          >
            {/* thumbnail */}
            <div className="sn-card-thumb">
              {scene.thumbnail ? (
                <Image
                  src={scene.thumbnail}
                  alt={scene.title}
                  fill
                  style={{ objectFit: "cover" }}
                  sizes="(max-width:860px) 50vw, 33vw"
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background: thumbGradient(scene.id),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Film size={28} color="rgba(255,255,255,.3)" />
                </div>
              )}
              {/* scene number overlay */}
              <div
                className="sn-card-num"
                style={{ color: sc, borderColor: sc }}
              >
                {scene.number}
              </div>
            </div>

            {/* body */}
            <div className="sn-card-body">
              <div className="sn-card-row">
                <span className="sn-card-title">{scene.title}</span>
                <span
                  className="sn-status-pill"
                  style={{ background: sb, color: sc, borderColor: sbrd }}
                >
                  {STATUS_LABEL[scene.status]}
                </span>
              </div>
              <div className="sn-card-row">
                <span className="sn-mini-chip">
                  <Clock size={10} />
                  {fmtDuration(scene.duration)}
                </span>
              </div>
              <div className="sn-card-dialogue">
                &ldquo;{scene.dialogue}&rdquo;
              </div>
              <div className="sn-cam-chip">
                <Camera size={11} />
                {scene.cameraAngle}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════ DETAIL PANEL ════════════════════════════ */

function DetailPanel({
  scene,
  onClose,
  onGenerate,
}: {
  scene: Scene;
  onClose: () => void;
  onGenerate: (id: string) => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [done,       setDone]       = useState(scene.status === "generated");

  const sc   = STATUS_COLOR[done ? "generated" : scene.status] ?? "#8b92a9";
  const sb   = STATUS_BG[done ? "generated" : scene.status]    ?? "transparent";
  const sbrd = STATUS_BORDER[done ? "generated" : scene.status] ?? "transparent";
  const chars = scene.characters.map(charName).join(", ") || "—";

  function handleGenerate() {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setDone(true);
      onGenerate(scene.id);
    }, 2400);
  }

  return (
    <div className="sn-panel">
      <div className="sn-panel-header">
        <div>
          <div className="sn-panel-label">Scene Detail</div>
          <div className="sn-panel-title">Scene {scene.number}</div>
        </div>
        <button className="sn-close-btn" onClick={onClose}><X size={15} /></button>
      </div>

      <div className="sn-panel-body">
        {/* thumbnail / generate preview */}
        <div className="sn-panel-thumb" style={{ position: "relative", overflow: "hidden" }}>
          {generating && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(6,182,212,0.15)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, zIndex: 2 }}>
              <span style={{ width: 32, height: 32, border: "3px solid rgba(6,182,212,0.3)", borderTopColor: "#06b6d4", borderRadius: "50%", animation: "sn-genspin 0.8s linear infinite", display: "inline-block" }} />
              <span style={{ fontSize: 12, color: "#06b6d4", fontWeight: 700 }}>Generating…</span>
              <style>{`@keyframes sn-genspin { to { transform: rotate(360deg); } }`}</style>
            </div>
          )}
          {done && !generating && (
            <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(16,185,129,0.9)", borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 5, zIndex: 2 }}>
              <CheckCircle2 size={12} /> Generated
            </div>
          )}
          {scene.thumbnail ? (
            <Image src={scene.thumbnail} alt={scene.title} fill style={{ objectFit: "cover" }} sizes="400px" />
          ) : (
            <div style={{ width: "100%", height: "100%", background: thumbGradient(scene.id), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Film size={36} color="rgba(255,255,255,.3)" />
            </div>
          )}
        </div>

        {/* status + duration row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="sn-status-pill" style={{ background: sb, color: sc, borderColor: sbrd, fontSize: 11, padding: "4px 12px" }}>
            {STATUS_LABEL[done ? "generated" : scene.status]}
          </span>
          <span className="sn-mini-chip"><Clock size={11} />{fmtDuration(scene.duration)}</span>
          <span className="sn-mini-chip"><Users size={11} />{scene.characters.length} char</span>
        </div>

        <PanelField icon={<Film size={12} />} label="Title" value={scene.title} />
        <PanelField icon={<Camera size={12} />} label="Camera Angle" value={scene.cameraAngle} />
        <PanelField icon={<Users size={12} />} label="Characters" value={chars} />
        <PanelField label="Dialogue" value={scene.dialogue} />
        <PanelField label="Actions" value={scene.actions} />
        <PanelField label="Expressions" value={scene.expressions} />
        <PanelField icon={<Volume2 size={12} />} label="Sound Effects" value={scene.soundEffects} />
        <PanelField icon={<Music size={12} />} label="Background Music" value={scene.backgroundMusic} />
      </div>

      <div className="sn-panel-footer">
        <button
          className="sn-btn sn-btn-green"
          disabled={generating || done}
          onClick={handleGenerate}
          style={{ opacity: done ? 0.6 : 1 }}
        >
          {generating
            ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "sn-genspin 0.8s linear infinite", display: "inline-block" }} /> Generating…</>
            : done
            ? <><CheckCircle2 size={15} /> Scene Generated</>
            : <><Zap size={15} /> Generate Scene</>
          }
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════ ADD PANEL ════════════════════════════ */

function AddPanel({
  form,
  setForm,
  onClose,
  onCreate,
}: {
  form: {
    title: string;
    cameraAngle: string;
    dialogue: string;
    actions: string;
    duration: string;
    status: string;
  };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  onClose: () => void;
  onCreate: () => void;
}) {
  return (
    <div className="sn-panel">
      <div className="sn-panel-header">
        <div>
          <div className="sn-panel-label">Shot List</div>
          <div className="sn-panel-title">New Scene</div>
        </div>
        <button className="sn-close-btn" onClick={onClose}><X size={15} /></button>
      </div>

      <div className="sn-panel-body">
        <div className="sn-form-group">
          <label className="sn-form-label">Scene Title</label>
          <input
            className="sn-input"
            placeholder="Enter scene title…"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </div>

        <div className="sn-form-group">
          <label className="sn-form-label">Camera Angle</label>
          <select
            className="sn-select"
            value={form.cameraAngle}
            onChange={(e) => setForm((f) => ({ ...f, cameraAngle: e.target.value }))}
          >
            <option value="">Select angle…</option>
            <option>Wide shot</option>
            <option>Close-up</option>
            <option>Over-the-shoulder</option>
            <option>Low angle</option>
            <option>High angle</option>
            <option>Tracking shot</option>
            <option>POV shot</option>
            <option>Dutch angle</option>
          </select>
        </div>

        <div className="sn-form-group">
          <label className="sn-form-label">Dialogue</label>
          <textarea
            className="sn-textarea"
            placeholder="Character dialogue for this scene…"
            value={form.dialogue}
            onChange={(e) => setForm((f) => ({ ...f, dialogue: e.target.value }))}
          />
        </div>

        <div className="sn-form-group">
          <label className="sn-form-label">Actions</label>
          <textarea
            className="sn-textarea"
            placeholder="Describe character actions and movements…"
            style={{ minHeight: 72 }}
            value={form.actions}
            onChange={(e) => setForm((f) => ({ ...f, actions: e.target.value }))}
          />
        </div>

        <div className="sn-form-group">
          <label className="sn-form-label">Duration (seconds)</label>
          <input
            type="number"
            className="sn-input"
            placeholder="e.g. 45"
            min={1}
            value={form.duration}
            onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
          />
        </div>

        <div className="sn-form-group">
          <label className="sn-form-label">Status</label>
          <select
            className="sn-select"
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="planned">Planned</option>
            <option value="generated">Generated</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>
      </div>

      <div className="sn-panel-footer">
        <button
          className="sn-btn sn-btn-green"
          disabled={!form.title.trim()}
          onClick={onCreate}
        >
          <Plus size={15} />
          Create Scene
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════ PANEL FIELD ═══════════════════════════ */

function PanelField({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="sn-pf">
      <div className="sn-pf-label">
        {icon}
        {label}
      </div>
      <div className="sn-pf-value">{value || "—"}</div>
    </div>
  );
}
