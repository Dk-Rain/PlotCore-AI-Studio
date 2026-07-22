"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Globe,
  Clock,
  CloudRain,
  Sparkles,
  Link2,
  Camera,
  Plus,
  X,
  Pencil,
  Music2,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Wind,
  Lightbulb,
  Smile,
  ImagePlus,
  ChevronRight,
  ChevronLeft,
  Upload,
  Wand2,
  Mic,
  MicOff,
  Copy,
  Check,
  RefreshCw,
  MapPin,
  Layers,
  BookOpen,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { mockWorlds } from "@/lib/mock-data";
import { World } from "@/lib/types";
import { readUserWorlds, saveWorld, deleteWorld, uid } from "@/lib/studio-store";
import { markActiveProjectStep } from "@/lib/project-store";

/* ─────────────────────────── helpers ─────────────────────────── */

const TYPE_COLORS: Record<string, string> = {
  forest:  "#22c55e",
  school:  "#3b82f6",
  village: "#f59e0b",
  city:    "#6366f1",
  space:   "#a78bfa",
  ocean:   "#0ea5e9",
};

const TYPE_BG: Record<string, string> = {
  forest:  "rgba(34,197,94,.15)",
  school:  "rgba(59,130,246,.15)",
  village: "rgba(245,158,11,.15)",
  city:    "rgba(99,102,241,.15)",
  space:   "rgba(167,139,250,.15)",
  ocean:   "rgba(14,165,233,.15)",
};

const TYPE_GRADIENTS: Record<string, string> = {
  forest:  "linear-gradient(135deg,#14532d 0%,#22c55e 100%)",
  school:  "linear-gradient(135deg,#1e3a8a 0%,#3b82f6 100%)",
  village: "linear-gradient(135deg,#78350f 0%,#f59e0b 100%)",
  city:    "linear-gradient(135deg,#312e81 0%,#6366f1 100%)",
  space:   "linear-gradient(135deg,#0f172a 0%,#4c1d95 100%)",
  ocean:   "linear-gradient(135deg,#0c4a6e 0%,#0ea5e9 100%)",
};

function typeColor(type: string)    { return TYPE_COLORS[type]    ?? "#8b5cf6"; }
function typeBg(type: string)       { return TYPE_BG[type]        ?? "rgba(139,92,246,.15)"; }
function typeGradient(type: string) { return TYPE_GRADIENTS[type] ?? TYPE_GRADIENTS.space; }

const TIME_ICONS: Record<string, React.ReactNode> = {
  dawn:  <Sunrise  size={11} />,
  day:   <Sun      size={11} />,
  dusk:  <Sunset   size={11} />,
  night: <Moon     size={11} />,
};

const TIME_COLORS: Record<string, string> = {
  dawn:  "#f97316",
  day:   "#facc15",
  dusk:  "#f43f5e",
  night: "#818cf8",
};

type TypeFilter = "all" | "forest" | "school" | "village" | "city" | "space" | "ocean";

/* ── Pabu lore generation types ── */
interface GeneratedLore {
  worldName:   string;
  type:        string;
  era:         string;
  description: string;
  atmosphere:  string;
  geography:   string;
  inhabitants: string;
  magicTech:   string;
  conflicts:   string;
  sounds:      string;
  tags:        string[];
}

const WD_TYPES  = ["Auto-detect", "Fantasy", "Sci-Fi", "Forest", "City", "Ocean", "Desert", "Village", "Space"];
const WD_ERAS   = ["Auto", "Ancient", "Medieval", "Industrial", "Modern", "Post-Apocalyptic", "Far Future", "Timeless"];
const WD_MOODS  = ["Auto", "Mysterious", "Hopeful", "Ominous", "Peaceful", "Chaotic", "Ethereal", "Gritty"];

const WD_QUICK_PROMPTS = [
  "A floating city above the clouds powered by ancient crystals",
  "An underwater kingdom where time moves backwards",
  "A neon-lit megacity where memories can be bought and sold",
  "A forest world where the trees are sentient and ancient",
];

function generateLore(prompt: string, type: string, era: string, mood: string): GeneratedLore {
  const t = type === "Auto-detect" ? "Fantasy" : type;
  const e = era  === "Auto"        ? "Timeless" : era;
  const m = mood === "Auto"        ? "Mysterious" : mood;
  const words = prompt.trim().split(" ").filter(w => w.length > 3);
  const worldName = words.slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "The Unnamed World";
  return {
    worldName,
    type: t,
    era:  e,
    description: `${prompt.charAt(0).toUpperCase() + prompt.slice(1)}. A world of breathtaking scale, layered history, and ${m.toLowerCase()} undertones that permeate every corner.`,
    atmosphere:  `The air itself carries weight in ${worldName}. The ${m.toLowerCase()} mood is felt through the light, the sounds, and the way inhabitants carry themselves.`,
    geography:   `${t} terrain shaped by forces both natural and supernatural. Defining landmarks serve as narrative anchors — places of power, memory, and confrontation.`,
    inhabitants: `Diverse peoples shaped by their relationship with this world. Their culture, language, and beliefs all echo the ${m.toLowerCase()} atmosphere of ${worldName}.`,
    magicTech:   `${t === "Sci-Fi" ? "Advanced technology that blurs the line between tool and philosophy" : "Elemental forces that reward those who understand the world's ancient rules"} — integral to daily life and the story's central tensions.`,
    conflicts:   `The ${e} era has left deep scars. Factions, ideologies, and personal vendettas layer over each other, making every alliance fragile and every betrayal inevitable.`,
    sounds:      `${m} ambient soundscape: distant echoes, the hum of ${t === "Sci-Fi" ? "machinery" : "nature"}, and a melody that visitors can never quite place but never forget.`,
    tags: ["Original", t, e, m].filter(Boolean),
  };
}

/* ════════════════════════════ PAGE ════════════════════════════ */

export default function WorldsPage() {
  const [activeType,      setActiveType]      = useState<TypeFilter>("all");
  const [selectedWorld,   setSelectedWorld]   = useState<World | null>(null);
  const [userWorlds,      setUserWorlds]      = useState<World[]>([]);
  const [savedToast,      setSavedToast]      = useState(false);

  /* Edit-world modal */
  const [editOpen,  setEditOpen]  = useState(false);
  const [editWorld, setEditWorld] = useState<World | null>(null);
  const [editImgPrev, setEditImgPrev] = useState<string | null>(null);
  const [editImgUrl,  setEditImgUrl]  = useState<string | null>(null);
  /* Generate Background */
  const [genBgWorld, setGenBgWorld] = useState<string | null>(null);

  /* Create-world modal */
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMode,      setCreateMode]      = useState<"choose" | "manual" | "ai">("choose");
  const [uploadPreview,   setUploadPreview]   = useState<string | null>(null);
  const [uploadDataUrl,   setUploadDataUrl]   = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", type: "forest", era: "Modern", mood: "Mysterious", description: "" });

  /* Load persisted worlds on mount */
  useEffect(() => { setUserWorlds(readUserWorlds()); }, []);
  function refreshWorlds() { setUserWorlds(readUserWorlds()); }

  /* Open edit modal */
  function openWorldEdit(world: World) {
    setEditWorld({ ...world });
    setEditImgPrev(world.imageUrl ?? null);
    setEditImgUrl(null);
    setEditOpen(true);
  }

  /* Save edited world */
  function handleSaveWorldEdit() {
    if (!editWorld || !editWorld.name.trim()) return;
    const updated: World = { ...editWorld, imageUrl: editImgUrl ?? editWorld.imageUrl };
    saveWorld(updated);
    refreshWorlds();
    setSelectedWorld(updated);
    setEditOpen(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  /* Generate Background — calls /api/generate-image, updates world imageUrl in store */
  async function handleGenBackground(worldId: string) {
    const world = [...userWorlds, ...mockWorlds].find((w) => w.id === worldId);
    if (!world) return;
    setGenBgWorld(worldId);
    try {
      const prompt = [
        world.name,
        world.type,
        world.mood,
        world.lighting,
        world.weather,
        world.timeOfDay,
        "cinematic background, wide angle, anime style",
      ].filter(Boolean).join(", ");
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style: "cinematic anime", width: 1024, height: 576 }),
      });
      if (res.ok) {
        const { imageUrl } = await res.json() as { imageUrl: string };
        const updated: World = { ...world, imageUrl };
        saveWorld(updated);
        refreshWorlds();
        if (selectedWorld?.id === worldId) setSelectedWorld(updated);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
      }
    } catch {
      /* silently ignore — spinner already hides */
    } finally {
      setGenBgWorld(null);
    }
  }

  /* Pabu AI modal */
  const [pabuOpen,      setPabuOpen]      = useState(false);
  const [pabuPrompt,    setPabuPrompt]    = useState("");
  const [pabuType,      setPabuType]      = useState("Auto-detect");
  const [pabuEra,       setPabuEra]       = useState("Auto");
  const [pabuMood,      setPabuMood]      = useState("Auto");
  const [pabuLoading,   setPabuLoading]   = useState(false);
  const [pabuResult,    setPabuResult]    = useState<GeneratedLore | null>(null);
  const [pabuCopied,    setPabuCopied]    = useState(false);
  const [pabuRecording, setPabuRecording] = useState(false);
  const pabuRef = useRef<HTMLTextAreaElement>(null);

  function openPabu(prefill?: string) {
    if (prefill) setPabuPrompt(prefill);
    setPabuOpen(true);
    setTimeout(() => pabuRef.current?.focus(), 80);
  }
  function closePabu() { setPabuOpen(false); }

  function openCreate() {
    setCreateMode("choose");
    setUploadPreview(null);
    setForm({ name: "", type: "forest", era: "Modern", mood: "Mysterious", description: "" });
    setShowCreateModal(true);
  }

  const handleGenerate = useCallback((override?: string) => {
    const p = (override ?? pabuPrompt).trim();
    if (!p) return;
    setPabuLoading(true);
    setPabuResult(null);
    setTimeout(() => {
      setPabuResult(generateLore(p, pabuType, pabuEra, pabuMood));
      setPabuLoading(false);
    }, 1200 + Math.random() * 700);
  }, [pabuPrompt, pabuType, pabuEra, pabuMood]);

  const handleMic = useCallback(() => {
    if (pabuRecording) { setPabuRecording(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onstart  = () => setPabuRecording(true);
    rec.onend    = () => setPabuRecording(false);
    rec.onerror  = () => setPabuRecording(false);
    rec.onresult = (ev: any) => {
      const t = ev.results[0][0].transcript;
      if (t) { setPabuPrompt(t); setTimeout(() => handleGenerate(t), 300); }
    };
    rec.start();
  }, [pabuRecording, handleGenerate]);

  const handleCopy = () => {
    if (!pabuResult) return;
    const text = Object.entries(pabuResult)
      .filter(([k]) => k !== "tags")
      .map(([k, v]) => `${k.toUpperCase()}:\n${v}`)
      .join("\n\n");
    navigator.clipboard.writeText(text).then(() => {
      setPabuCopied(true);
      setTimeout(() => setPabuCopied(false), 2000);
    });
  };

  /* combined list — user first, then mock seed */
  const allWorlds = useMemo(() => [...userWorlds, ...mockWorlds], [userWorlds]);

  const filtered =
    activeType === "all"
      ? allWorlds
      : allWorlds.filter((w) => w.type === activeType);

  /* save manual form world */
  function handleSaveManual() {
    if (!form.name.trim()) return;
    const world: World = {
      id:              uid("w"),
      name:            form.name.trim(),
      type:            form.type,
      timeOfDay:       "day",
      weather:         "Clear",
      lighting:        form.mood,
      cameraStyle:     "Wide establishing shots",
      mood:            form.mood,
      backgroundSounds:"",
      imageUrl:        uploadDataUrl ?? undefined,
    };
    saveWorld(world);
    markActiveProjectStep("worlds");
    refreshWorlds();
    setShowCreateModal(false);
    setForm({ name: "", type: "forest", era: "Modern", mood: "Mysterious", description: "" });
    setUploadPreview(null);
    setUploadDataUrl(null);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  /* save AI-generated lore world */
  function handleSaveToLibrary() {
    if (!pabuResult) return;
    const world: World = {
      id:              uid("w"),
      name:            pabuResult.worldName,
      type:            pabuResult.type.toLowerCase().replace(/\s+/g, "-"),
      timeOfDay:       "day",
      weather:         pabuResult.atmosphere,
      lighting:        pabuResult.atmosphere,
      cameraStyle:     "Wide establishing shots",
      mood:            pabuResult.atmosphere,
      backgroundSounds:pabuResult.sounds,
      imageUrl:        undefined,
    };
    saveWorld(world);
    markActiveProjectStep("worlds");
    refreshWorlds();
    setPabuResult(null);
    setPabuPrompt("");
    closePabu();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  /* delete a user world */
  function handleDeleteWorld(id: string) {
    deleteWorld(id);
    refreshWorlds();
    if (selectedWorld?.id === id) setSelectedWorld(null);
  }

  /* ─── lore result sections ─── */
  const loreSections = pabuResult
    ? [
        { icon: <BookOpen  size={13} />, label: "Description",  value: pabuResult.description,  color: "#22c55e" },
        { icon: <Sparkles  size={13} />, label: "Atmosphere",   value: pabuResult.atmosphere,   color: "#14b8a6" },
        { icon: <MapPin    size={13} />, label: "Geography",    value: pabuResult.geography,    color: "#3b82f6" },
        { icon: <Smile     size={13} />, label: "Inhabitants",  value: pabuResult.inhabitants,  color: "#f59e0b" },
        { icon: <Lightbulb size={13} />, label: "Magic / Tech", value: pabuResult.magicTech,    color: "#a78bfa" },
        { icon: <Layers    size={13} />, label: "Conflicts",    value: pabuResult.conflicts,    color: "#f43f5e" },
        { icon: <Music2    size={13} />, label: "Soundscape",   value: pabuResult.sounds,       color: "#0ea5e9" },
      ]
    : [];

  return (
    <>
      {/* ─── styles ─── */}
      <style>{`
        .wd-page {
          color: var(--text);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 36px 32px 80px;
        }

        /* ── header ── */
        .wd-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 32px;
        }
        .wd-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .15em;
          color: #22c55e;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .wd-h1 {
          font-size: 32px;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.15;
          background: linear-gradient(120deg, var(--text) 40%, #22c55e);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .wd-subtitle {
          margin-top: 6px;
          font-size: 14px;
          color: var(--muted);
          max-width: 460px;
        }
        .wd-header-actions {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-shrink: 0;
          padding-top: 4px;
        }

        /* ── buttons ── */
        .wd-btn {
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
          font-family: inherit;
        }
        .wd-btn:active { transform: scale(.97); }
        .wd-btn-ghost {
          background: var(--surface2);
          color: var(--text);
          border: 1px solid var(--border2);
        }
        .wd-btn-ghost:hover { background: #252c42; }
        .wd-btn-primary {
          background: linear-gradient(135deg,#22c55e,#14b8a6);
          color: #fff;
        }
        .wd-btn-primary:hover { opacity: .88; }
        .wd-btn-green {
          background: linear-gradient(135deg,#22c55e,#16a34a);
          color: #fff;
        }
        .wd-btn-green:hover { opacity: .88; }

        /* Pabu AI header button */
        .wd-pabu-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: var(--r-md);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          border: none;
          font-family: inherit;
          background: linear-gradient(135deg, #22c55e 0%, #14b8a6 60%, #6366f1 100%);
          color: #fff;
          box-shadow: 0 4px 16px rgba(34,197,94,0.30);
          transition: opacity .15s, transform .1s, box-shadow .15s;
        }
        .wd-pabu-btn:hover  { opacity: .88; box-shadow: 0 6px 22px rgba(34,197,94,0.40); }
        .wd-pabu-btn:active { transform: scale(.97); }

        /* ── stats ── */
        .wd-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 28px;
        }
        .wd-stat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--r-lg);
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .wd-stat-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--r-md);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .wd-stat-label { font-size: 12px; color: var(--muted); margin-bottom: 3px; }
        .wd-stat-value { font-size: 24px; font-weight: 800; line-height: 1; }

        /* ── filter pills ── */
        .wd-filters {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          margin-bottom: 24px;
          align-items: center;
        }
        .wd-pill {
          padding: 7px 16px;
          border-radius: 99px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid var(--border2);
          background: var(--surface);
          color: var(--muted);
          transition: all .15s;
          font-family: inherit;
        }
        .wd-pill:hover { color: var(--text); }
        .wd-pill-active { border-color: #22c55e; color: #22c55e; background: rgba(34,197,94,.1); }

        /* ── grid ── */
        .wd-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 18px;
        }

        /* ── world card ── */
        .wd-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--r-lg);
          overflow: hidden;
          cursor: pointer;
          transition: box-shadow .2s, transform .15s, border-color .2s;
          display: flex;
          flex-direction: column;
          position: relative;
        }
        .wd-card:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); border-color: var(--border2); }

        /* thumbnail */
        .wd-thumb {
          position: relative;
          height: 160px;
          overflow: hidden;
          flex-shrink: 0;
        }
        .wd-thumb-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,.65) 0%, transparent 55%);
          z-index: 1;
          pointer-events: none;
        }
        .wd-time-badge {
          position: absolute;
          top: 10px; left: 10px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 99px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
          letter-spacing: .05em;
          background: rgba(0,0,0,.55);
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,.12);
        }

        /* body */
        .wd-card-body {
          padding: 14px 14px 10px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .wd-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }
        .wd-name { font-size: 15px; font-weight: 700; line-height: 1.25; }
        .wd-type-badge {
          display: inline-block;
          padding: 2px 9px;
          border-radius: 99px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .07em;
          flex-shrink: 0;
        }

        /* chips */
        .wd-chips { display: flex; flex-wrap: wrap; gap: 5px; }
        .wd-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 9px;
          border-radius: 99px;
          font-size: 11px;
          font-weight: 500;
          background: var(--surface2);
          border: 1px solid var(--border2);
          color: var(--muted);
        }
        .wd-camera-line {
          font-size: 12px;
          color: var(--muted);
          font-style: italic;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .wd-sound-line {
          font-size: 11px;
          color: var(--muted2);
          display: flex;
          align-items: center;
          gap: 5px;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        /* card footer */
        .wd-card-footer {
          padding: 10px 14px 13px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: auto;
        }
        .wd-use-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 600;
          color: #22c55e;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          font-family: inherit;
        }
        .wd-use-btn:hover { opacity: .75; }
        .wd-edit-btn {
          width: 30px; height: 30px;
          border-radius: var(--r-md);
          background: var(--surface2);
          border: 1px solid var(--border2);
          display: grid;
          place-items: center;
          cursor: pointer;
          color: var(--muted);
          transition: background .15s, color .15s;
        }
        .wd-edit-btn:hover { background: #252c42; color: var(--text); }

        /* ── add card ── */
        .wd-add-card {
          background: transparent;
          border: 2px dashed var(--border2);
          border-radius: var(--r-lg);
          min-height: 200px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          color: var(--muted2);
          transition: border-color .2s, color .2s, background .2s;
          padding: 24px;
          font-family: inherit;
          width: 100%;
        }
        .wd-add-card:hover { border-color: #22c55e; color: #22c55e; background: rgba(34,197,94,.04); }
        .wd-add-icon {
          width: 44px; height: 44px;
          border-radius: 50%;
          border: 2px dashed currentColor;
          display: grid;
          place-items: center;
        }
        .wd-add-label { font-size: 14px; font-weight: 600; }
        .wd-add-sub { font-size: 12px; text-align: center; max-width: 160px; line-height: 1.4; }

        /* ── detail panel ── */
        .wd-panel-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 40; }
        .wd-panel {
          position: fixed;
          top: 0; right: 0;
          width: 360px; height: 100vh;
          background: var(--surface);
          border-left: 1px solid var(--border2);
          z-index: 50;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-lg);
          animation: wd-slide-in .22s cubic-bezier(.4,0,.2,1);
          overflow: hidden;
        }
        @keyframes wd-slide-in { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .wd-panel-header {
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }
        .wd-panel-label { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: var(--muted2); }
        .wd-close-btn {
          width: 32px; height: 32px;
          border-radius: var(--r-md);
          background: var(--surface2);
          border: 1px solid var(--border2);
          display: grid;
          place-items: center;
          cursor: pointer;
          color: var(--muted);
          transition: background .15s, color .15s;
          font-family: inherit;
        }
        .wd-close-btn:hover { background: #252c42; color: var(--text); }
        .wd-panel-thumb {
          position: relative; height: 140px; flex-shrink: 0; overflow: hidden;
        }
        .wd-panel-thumb-shade {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 60%);
          z-index: 1;
        }
        .wd-panel-thumb-title {
          position: absolute; bottom: 12px; left: 14px; z-index: 2;
          font-size: 18px; font-weight: 800; color: #fff; line-height: 1.2;
        }
        .wd-panel-thumb-type {
          position: absolute; bottom: 12px; right: 14px; z-index: 2;
          padding: 3px 10px; border-radius: 99px;
          font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .07em;
        }
        .wd-panel-body {
          flex: 1; overflow-y: auto;
          padding: 18px 20px;
          display: flex; flex-direction: column; gap: 14px;
          scrollbar-width: thin;
          scrollbar-color: var(--border2) transparent;
        }
        .wd-field { display: flex; flex-direction: column; gap: 5px; }
        .wd-field-label {
          font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em;
          color: var(--muted2); display: flex; align-items: center; gap: 5px;
        }
        .wd-field-value {
          font-size: 13px; color: var(--text); line-height: 1.55;
          background: var(--surface2); border: 1px solid var(--border);
          border-radius: var(--r-md); padding: 10px 12px;
        }
        .wd-panel-footer {
          padding: 14px 20px 18px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
          display: flex; gap: 10px;
        }
        .wd-panel-footer .wd-btn { flex: 1; justify-content: center; }

        /* ── modal shared ── */
        .wd-modal-overlay {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(8,6,18,0.72);
          backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
        }
        .wd-modal {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 20px;
          width: 100%; max-width: 560px;
          max-height: 92vh;
          overflow-y: auto;
          display: flex; flex-direction: column;
          box-shadow: 0 24px 80px rgba(0,0,0,0.4);
          animation: wd-modal-in 0.22s cubic-bezier(0.34,1.3,0.64,1);
        }
        .wd-modal--wide { max-width: 640px; }
        @keyframes wd-modal-in { from{opacity:0;transform:scale(.94) translateY(12px)} to{opacity:1;transform:none} }
        @keyframes wd-spin     { to{transform:rotate(360deg)} }
        @keyframes wd-shimmer  { 0%,100%{opacity:.4}50%{opacity:.9} }
        @keyframes wd-fadein   { from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none} }
        .wd-modal-hdr {
          display: flex; align-items: center; gap: 12px;
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--border);
          position: sticky; top: 0;
          background: var(--surface); z-index: 2;
          border-radius: 20px 20px 0 0;
        }
        .wd-modal-hdr-icon {
          width: 38px; height: 38px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .wd-modal-hdr-title   { font-size: 15px; font-weight: 700; color: var(--text); }
        .wd-modal-hdr-sub     { font-size: 12px; color: var(--muted); margin-top: 1px; }
        .wd-modal-hdr-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
        .wd-modal-badge {
          font-size: 10px; font-weight: 700;
          border-radius: 99px; padding: 3px 9px; flex-shrink: 0;
        }
        .wd-modal-body { padding: 20px; display: flex; flex-direction: column; gap: 16px; }
        .wd-modal-footer { padding: 0 20px 20px; }

        /* ── form elements ── */
        .wd-form-group { display: flex; flex-direction: column; gap: 6px; }
        .wd-form-row   { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .wd-label      { font-size: 12px; font-weight: 600; color: var(--muted); }
        .wd-input, .wd-select, .wd-textarea {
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
          box-sizing: border-box;
        }
        .wd-input::placeholder, .wd-textarea::placeholder { color: var(--muted2); }
        .wd-input:focus, .wd-select:focus, .wd-textarea:focus { border-color: #22c55e; }
        .wd-select  { appearance: none; cursor: pointer; }
        .wd-textarea { resize: vertical; min-height: 90px; line-height: 1.5; }

        /* ── choose option buttons ── */
        .wd-create-option {
          display: flex; align-items: center; gap: 16px;
          width: 100%; background: var(--surface2);
          border: 1.5px solid var(--border2);
          border-radius: 14px; padding: 18px 20px;
          cursor: pointer; text-align: left;
          font-family: inherit;
          transition: border-color .15s, background .15s;
        }
        .wd-create-option:hover { border-color: #22c55e; background: rgba(34,197,94,.04); }
        .wd-create-option--ai {
          background: linear-gradient(135deg,rgba(34,197,94,.06),rgba(20,184,166,.06));
          border-color: rgba(34,197,94,.3);
        }
        .wd-create-option--ai:hover { border-color: #22c55e; background: rgba(34,197,94,.1); }
        .wd-create-option-icon {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .wd-create-option-title {
          font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 3px;
          display: flex; align-items: center; gap: 8px;
        }
        .wd-create-option-sub { font-size: 12px; color: var(--muted); }

        /* ── upload zone ── */
        .wd-upload-zone {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 8px;
          border: 2px dashed var(--border2);
          border-radius: 14px;
          padding: 24px 16px;
          cursor: pointer;
          background: var(--surface2);
          overflow: hidden;
          min-height: 120px;
          position: relative;
          transition: border-color .15s;
        }
        .wd-upload-zone:hover { border-color: #22c55e; }

        /* ── Pabu modal prompt area ── */
        .wd-pabu-prompt-wrap { position: relative; }
        .wd-pabu-textarea {
          width: 100%;
          background: var(--surface2);
          border: 1.5px solid var(--border2);
          border-radius: 12px;
          color: var(--text);
          font-size: 14px;
          font-family: inherit;
          padding: 14px 48px 14px 16px;
          resize: none;
          min-height: 110px;
          outline: none;
          line-height: 1.6;
          box-sizing: border-box;
          transition: border-color .15s;
        }
        .wd-pabu-textarea:focus { border-color: #22c55e; }
        .wd-pabu-mic-btn {
          position: absolute; top: 12px; right: 12px;
          width: 30px; height: 30px;
          border-radius: 50%;
          border: 1.5px solid var(--border2);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: background .15s, color .15s;
        }
        .wd-quick-prompt {
          display: flex; align-items: center; gap: 8px;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 7px 12px;
          font-size: 12px;
          color: var(--text2);
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          transition: border-color .15s, background .15s;
        }
        .wd-quick-prompt:hover { border-color: #22c55e; background: rgba(34,197,94,.04); color: var(--text); }
        .wd-controls-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; border-top: 1px solid var(--border); padding-top: 12px; }
        .wd-control-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: var(--muted2); margin-bottom: 4px; }
        .wd-control-select {
          width: 100%;
          background: var(--surface2); border: 1px solid var(--border2);
          border-radius: 8px; color: var(--text2);
          font-size: 12px; font-family: inherit;
          padding: 7px 10px; outline: none; cursor: pointer;
        }
        .wd-gen-btn {
          width: 100%;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: linear-gradient(135deg,#22c55e,#14b8a6);
          color: #fff; border: none;
          border-radius: 12px; padding: 15px 20px;
          font-size: 15px; font-weight: 700;
          cursor: pointer; font-family: inherit;
          transition: opacity .15s;
        }
        .wd-gen-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .wd-gen-btn:not(:disabled):hover { opacity: .9; }
        .wd-gen-spinner {
          width: 16px; height: 16px;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          animation: wd-spin 0.7s linear infinite;
          display: inline-block;
          flex-shrink: 0;
        }

        /* ── Pabu result card ── */
        .wd-result-card { background: var(--surface2); border: 1px solid var(--border2); border-radius: 16px; overflow: hidden; animation: wd-fadein .3s ease; }
        .wd-result-banner {
          background: linear-gradient(135deg,#14532d 0%,#22c55e 60%,#14b8a6 100%);
          padding: 20px 22px 16px;
        }
        .wd-result-banner-eyebrow { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.7); margin-bottom: 8px; display: flex; align-items: center; gap: 6px; }
        .wd-result-banner-name    { font-size: 24px; font-weight: 800; color: #fff; margin-bottom: 4px; }
        .wd-result-banner-meta    { font-size: 12px; color: rgba(255,255,255,0.8); }
        .wd-result-tags           { display: flex; flex-wrap: wrap; gap: 6px; padding: 14px 20px 8px; }
        .wd-result-tag            { font-size: 10px; font-weight: 700; padding: 3px 9px; border-radius: 99px; background: rgba(34,197,94,0.12); color: #22c55e; border: 1px solid rgba(34,197,94,0.3); }
        .wd-result-sections       { padding: 8px 20px 16px; display: flex; flex-direction: column; gap: 0; }
        .wd-result-section {
          padding: 12px 0;
          border-bottom: 1px solid var(--border);
          display: flex; gap: 12px; align-items: flex-start;
        }
        .wd-result-section:last-child { border-bottom: none; }
        .wd-result-section-icon {
          width: 28px; height: 28px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .wd-result-section-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
        .wd-result-section-value { font-size: 13px; color: var(--text2); line-height: 1.65; }
        .wd-result-actions { display: flex; gap: 8px; padding: 14px 20px 18px; border-top: 1px solid var(--border); flex-wrap: wrap; }
        .wd-result-save-btn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 7px;
          font-size: 13px; font-weight: 700; padding: 10px 14px;
          border-radius: 10px; cursor: pointer;
          background: linear-gradient(135deg,#22c55e,#14b8a6); color: #fff; border: none; font-family: inherit;
          transition: opacity .15s;
        }
        .wd-result-save-btn:hover { opacity: .88; }
        .wd-result-action-btn {
          display: flex; align-items: center; gap: 7px;
          font-size: 13px; font-weight: 600; padding: 10px 14px;
          border-radius: 10px; cursor: pointer;
          background: var(--surface); color: var(--text2); border: 1px solid var(--border2); font-family: inherit;
          transition: background .15s;
        }
        .wd-result-action-btn:hover { background: var(--surface2); }

        /* ── responsive ── */
        @media (max-width: 860px) {
          .wd-stats { grid-template-columns: repeat(2, 1fr); }
          .wd-grid  { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 560px) {
          .wd-page  { padding: 24px 16px 60px; }
          .wd-h1    { font-size: 26px; }
          .wd-stats { grid-template-columns: repeat(2, 1fr); }
          .wd-grid  { grid-template-columns: 1fr; }
          .wd-panel { width: 100%; }
          .wd-header { flex-direction: column; }
          .wd-controls-grid { grid-template-columns: 1fr 1fr; }
          .wd-form-row { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* ── Saved toast ── */}
      {savedToast && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#22c55e", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(34,197,94,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <Check size={14} /> World saved to your library!
        </div>
      )}

      <div className="wd-page">

        {/* ── Header ── */}
        <div className="wd-header">
          <div>
            <p className="wd-eyebrow">Lore Bible</p>
            <h1 className="wd-h1">Worlds</h1>
            <p className="wd-subtitle">
              Build reusable environments with mood, lighting, camera language and atmosphere.
            </p>
          </div>
          <div className="wd-header-actions">
            <button className="wd-btn wd-btn-ghost" type="button">
              <Camera size={15} />
              Camera Styles
            </button>
            <button className="wd-pabu-btn" type="button" onClick={() => openPabu()}>
              <Wand2 size={15} />
              Build with Pabu AI
            </button>
            <button className="wd-btn wd-btn-primary" type="button" onClick={openCreate}>
              <Plus size={15} />
              Create World
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="wd-stats">
          {[
            { icon: <Globe      size={18} color="#22c55e" />, bg: "rgba(34,197,94,.12)",   label: "Environments", value: mockWorlds.length },
            { icon: <Clock      size={18} color="#f97316" />, bg: "rgba(249,115,22,.12)",  label: "Time Variants", value: 4 },
            { icon: <CloudRain  size={18} color="#0ea5e9" />, bg: "rgba(14,165,233,.12)",  label: "Weather Types", value: 6 },
            { icon: <Link2      size={18} color="#a78bfa" />, bg: "rgba(167,139,250,.12)", label: "Scene Links",   value: 12 },
          ].map((s) => (
            <div className="wd-stat-card" key={s.label}>
              <div className="wd-stat-icon" style={{ background: s.bg }}>{s.icon}</div>
              <div>
                <p className="wd-stat-label">{s.label}</p>
                <p className="wd-stat-value">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Type Filter ── */}
        <div className="wd-filters">
          {(["all", "forest", "school", "village", "city", "space", "ocean"] as TypeFilter[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`wd-pill${activeType === t ? " wd-pill-active" : ""}`}
              style={activeType === t && t !== "all" ? { borderColor: typeColor(t), color: typeColor(t), background: typeBg(t) } : undefined}
              onClick={() => setActiveType(t)}
            >
              {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* ── Grid ── */}
        <div className="wd-grid">
          {filtered.map((world) => (
            <WorldCard key={world.id} world={world} onClick={() => setSelectedWorld(world)} />
          ))}

          {/* Add World dashed card */}
          <button className="wd-add-card" type="button" onClick={openCreate}>
            <div className="wd-add-icon"><Plus size={20} /></div>
            <p className="wd-add-label">Add World</p>
            <p className="wd-add-sub">Upload your own or build with Pabu AI</p>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          DETAIL PANEL
      ══════════════════════════════════════════════ */}
      {selectedWorld && (
        <>
          <div className="wd-panel-overlay" onClick={() => setSelectedWorld(null)} />
          <aside className="wd-panel">
            <div className="wd-panel-header">
              <span className="wd-panel-label">World Detail</span>
              <button className="wd-close-btn" type="button" onClick={() => setSelectedWorld(null)}>
                <X size={15} />
              </button>
            </div>

            <div
              className="wd-panel-thumb"
              style={selectedWorld.imageUrl ? undefined : { background: typeGradient(selectedWorld.type) }}
            >
              {selectedWorld.imageUrl && (
                <Image src={selectedWorld.imageUrl} alt={selectedWorld.name} fill sizes="360px" style={{ objectFit: "cover" }} />
              )}
              <div className="wd-panel-thumb-shade" />
              <span className="wd-panel-thumb-title">{selectedWorld.name}</span>
              <span
                className="wd-panel-thumb-type"
                style={{ background: typeBg(selectedWorld.type), color: typeColor(selectedWorld.type), border: `1px solid ${typeColor(selectedWorld.type)}55` }}
              >
                {selectedWorld.type}
              </span>
            </div>

            <div className="wd-panel-body">
              <PanelField icon={<Clock      size={12} />} label="Time of Day"       value={selectedWorld.timeOfDay.charAt(0).toUpperCase() + selectedWorld.timeOfDay.slice(1)} />
              <PanelField icon={<CloudRain  size={12} />} label="Weather"           value={selectedWorld.weather} />
              <PanelField icon={<Lightbulb  size={12} />} label="Lighting"          value={selectedWorld.lighting} />
              <PanelField icon={<Smile      size={12} />} label="Mood"              value={selectedWorld.mood} />
              <PanelField icon={<Camera     size={12} />} label="Camera Style"      value={selectedWorld.cameraStyle} />
              {selectedWorld.backgroundSounds && (
                <PanelField icon={<Music2   size={12} />} label="Background Sounds" value={selectedWorld.backgroundSounds} />
              )}
              <PanelField icon={<Globe      size={12} />} label="World ID"          value={selectedWorld.id.toUpperCase()} />
            </div>

            <div className="wd-panel-footer">
              {userWorlds.some((w) => w.id === selectedWorld.id) && (
                <button className="wd-btn wd-btn-ghost" type="button" style={{ color: "#ef4444", borderColor: "rgba(239,68,68,0.3)", flex: "0 0 auto" }} onClick={() => handleDeleteWorld(selectedWorld.id)}>
                  <Trash2 size={14} /> Delete
                </button>
              )}
              <button className="wd-btn wd-btn-ghost"  type="button" onClick={() => openWorldEdit(selectedWorld)}><Pencil   size={14} /> Edit</button>
              <button className="wd-btn wd-btn-green"  type="button" disabled={genBgWorld === selectedWorld.id} onClick={() => handleGenBackground(selectedWorld.id)}>
                {genBgWorld === selectedWorld.id ? <><span style={{ display: "inline-block", width: 13, height: 13, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "wd-spin 0.7s linear infinite" }} /> Generating…</> : <><ImagePlus size={14} /> Generate Background</>}
              </button>
              <style>{`@keyframes wd-spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          </aside>
        </>
      )}

      {/* ══════════════════════════════════════════════
          CREATE WORLD MODAL  (2-step)
      ══════════════════════════════════════════════ */}
      {showCreateModal && (
        <div
          className="wd-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}
        >
          <div className="wd-modal">

            {/* Header */}
            <div className="wd-modal-hdr">
              {createMode !== "choose" && (
                <button className="wd-close-btn" style={{ marginRight: 4 }} type="button" onClick={() => setCreateMode("choose")}>
                  <ChevronLeft size={15} />
                </button>
              )}
              <div className="wd-modal-hdr-icon" style={{ background: createMode === "ai" ? "linear-gradient(135deg,#22c55e,#14b8a6)" : "rgba(34,197,94,.12)" }}>
                {createMode === "manual" ? <Upload size={18} color="#22c55e" /> : <Globe size={18} color={createMode === "ai" ? "#fff" : "#22c55e"} />}
              </div>
              <div style={{ flex: 1 }}>
                <div className="wd-modal-hdr-title">
                  {createMode === "choose" ? "Add World" : createMode === "manual" ? "Upload World" : "Build with Pabu AI"}
                </div>
                <div className="wd-modal-hdr-sub">
                  {createMode === "choose" ? "Choose how you want to create this world" : createMode === "manual" ? "Upload a background and define the world details" : "Describe your world and Pabu builds the full lore bible"}
                </div>
              </div>
              <div className="wd-modal-hdr-actions">
                <button className="wd-close-btn" type="button" onClick={() => setShowCreateModal(false)}>
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* ── STEP 1: Choose mode ── */}
            {createMode === "choose" && (
              <div className="wd-modal-body">
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>How do you want to create this world?</p>

                {/* Upload option */}
                <button className="wd-create-option" type="button" onClick={() => setCreateMode("manual")}>
                  <div className="wd-create-option-icon" style={{ background: "rgba(34,197,94,.14)" }}>
                    <Upload size={20} color="#22c55e" />
                  </div>
                  <div>
                    <p className="wd-create-option-title">Upload my own world</p>
                    <p className="wd-create-option-sub">Upload a background image and fill in the world details manually</p>
                  </div>
                  <ChevronRight size={16} color="var(--muted2)" style={{ marginLeft: "auto", flexShrink: 0 }} />
                </button>

                {/* Pabu AI option */}
                <button className="wd-create-option wd-create-option--ai" type="button" onClick={() => { setShowCreateModal(false); openPabu(); }}>
                  <div className="wd-create-option-icon" style={{ background: "linear-gradient(135deg,#22c55e,#14b8a6)" }}>
                    <Wand2 size={20} color="#fff" />
                  </div>
                  <div>
                    <p className="wd-create-option-title">
                      Build with Pabu AI
                      <span style={{ fontSize: 10, fontWeight: 700, color: "#22c55e", background: "rgba(34,197,94,.12)", border: "1px solid rgba(34,197,94,.28)", borderRadius: 99, padding: "2px 8px" }}>AI</span>
                    </p>
                    <p className="wd-create-option-sub">Describe your world and Pabu writes the full lore bible automatically</p>
                  </div>
                  <ChevronRight size={16} color="var(--muted2)" style={{ marginLeft: "auto", flexShrink: 0 }} />
                </button>
              </div>
            )}

            {/* ── STEP 2: Manual upload form ── */}
            {createMode === "manual" && (
              <>
                <div className="wd-modal-body">

                  {/* Background image upload */}
                  <div className="wd-form-group">
                    <label className="wd-label">Background Image <span style={{ color: "var(--muted2)", fontWeight: 400 }}>(optional)</span></label>
                    <label className="wd-upload-zone">
                      {uploadPreview
                        ? <img src={uploadPreview} alt="preview" style={{ maxHeight: 150, borderRadius: 10, objectFit: "cover" }} />
                        : <>
                            <Upload size={24} color="var(--muted2)" />
                            <span style={{ fontSize: 13, color: "var(--muted)", textAlign: "center" }}>
                              Click to upload or drag &amp; drop<br />
                              <span style={{ fontSize: 11, color: "var(--muted2)" }}>PNG, JPG, WebP — max 8 MB</span>
                            </span>
                          </>
                      }
                      <input
                        type="file"
                        accept="image/*"
                        style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadPreview(URL.createObjectURL(file));
                          const reader = new FileReader();
                          reader.onload = (ev) => setUploadDataUrl(ev.target?.result as string ?? null);
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                  </div>

                  {/* World name */}
                  <div className="wd-form-group">
                    <label className="wd-label">World Name <span style={{ color: "#ef4444" }}>*</span></label>
                    <input className="wd-input" placeholder="e.g. The Ember Plains" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} />
                  </div>

                  {/* Type + Era */}
                  <div className="wd-form-row">
                    <div className="wd-form-group">
                      <label className="wd-label">World Type</label>
                      <select className="wd-select" value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}>
                        {["forest","school","village","city","space","ocean","desert","mountain","arctic"].map(t => (
                          <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="wd-form-group">
                      <label className="wd-label">Era</label>
                      <select className="wd-select" value={form.era} onChange={(e) => setForm(f => ({ ...f, era: e.target.value }))}>
                        {WD_ERAS.filter(e => e !== "Auto").map(e => <option key={e} value={e}>{e}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Mood */}
                  <div className="wd-form-group">
                    <label className="wd-label">Mood / Atmosphere</label>
                    <select className="wd-select" value={form.mood} onChange={(e) => setForm(f => ({ ...f, mood: e.target.value }))}>
                      {WD_MOODS.filter(m => m !== "Auto").map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>

                  {/* Description */}
                  <div className="wd-form-group">
                    <label className="wd-label">Description</label>
                    <textarea
                      className="wd-textarea"
                      placeholder="Describe this world's setting, history, and feel…"
                      value={form.description}
                      onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="wd-modal-footer">
                  <button
                    className="wd-btn wd-btn-primary"
                    type="button"
                    style={{ width: "100%", justifyContent: "center" }}
                    disabled={!form.name.trim()}
                    onClick={handleSaveManual}
                  >
                    <Plus size={15} /> Save World
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          PABU AI — LORE BIBLE MODAL  (upgraded)
      ══════════════════════════════════════════════ */}
      {pabuOpen && (
        <div
          className="wd-modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) closePabu(); }}
          role="dialog"
          aria-modal="true"
          aria-label="Pabu AI Lore Bible Builder"
        >
          <div className="wd-modal wd-modal--wide">

            {/* Header */}
            <div className="wd-modal-hdr">
              <div className="wd-modal-hdr-icon" style={{ background: "linear-gradient(135deg,#22c55e,#14b8a6)" }}>
                <Wand2 size={18} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="wd-modal-hdr-title">Pabu AI — Lore Bible Builder</div>
                <div className="wd-modal-hdr-sub">Describe your world and Pabu writes the full lore bible</div>
              </div>
              <div className="wd-modal-hdr-actions">
                <span className="wd-modal-badge" style={{ color: "#22c55e", background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.25)" }}>● Active</span>
                <button className="wd-close-btn" type="button" onClick={closePabu}><X size={16} /></button>
              </div>
            </div>

            <div className="wd-modal-body">

              {/* Prompt row */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>Describe your world</span>
                  <button
                    type="button"
                    onClick={() => handleGenerate()}
                    disabled={!pabuPrompt.trim() || pabuLoading}
                    style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 99, background: "linear-gradient(135deg,#22c55e,#14b8a6)", color: "#fff", border: "none", cursor: "pointer", opacity: !pabuPrompt.trim() || pabuLoading ? 0.45 : 1 }}
                  >
                    Generate ↵
                  </button>
                </div>
                <div className="wd-pabu-prompt-wrap">
                  <textarea
                    ref={pabuRef}
                    className="wd-pabu-textarea"
                    placeholder={"Describe the setting, atmosphere, or concept…\n\nExample: \"A floating city above the clouds powered by ancient crystals\""}
                    value={pabuPrompt}
                    onChange={(e) => setPabuPrompt(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); handleGenerate(); } }}
                    rows={4}
                  />
                  <button
                    type="button"
                    className="wd-pabu-mic-btn"
                    onClick={handleMic}
                    title={pabuRecording ? "Listening… click to stop" : "Voice input"}
                    style={{
                      background: pabuRecording ? "linear-gradient(135deg,#22c55e,#14b8a6)" : "var(--surface3)",
                      color:      pabuRecording ? "#fff" : "#22c55e",
                    }}
                  >
                    {pabuRecording ? <MicOff size={12} /> : <Mic size={12} />}
                  </button>
                </div>
              </div>

              {/* Quick prompts */}
              <div>
                <p className="wd-control-label" style={{ marginBottom: 6 }}>Quick prompts</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {WD_QUICK_PROMPTS.map((q) => (
                    <button key={q} type="button" className="wd-quick-prompt" onClick={() => { setPabuPrompt(q); pabuRef.current?.focus(); }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", flexShrink: 0, display: "inline-block" }} />
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type / Era / Mood selectors */}
              <div className="wd-controls-grid">
                {[
                  { label: "World Type", val: pabuType, set: setPabuType, opts: WD_TYPES },
                  { label: "Era",        val: pabuEra,  set: setPabuEra,  opts: WD_ERAS  },
                  { label: "Mood",       val: pabuMood, set: setPabuMood, opts: WD_MOODS },
                ].map(({ label, val, set, opts }) => (
                  <div key={label}>
                    <p className="wd-control-label">{label}</p>
                    <select className="wd-control-select" value={val} onChange={(e) => set(e.target.value)}>
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* Build button */}
              <button
                type="button"
                className="wd-gen-btn"
                onClick={() => handleGenerate()}
                disabled={!pabuPrompt.trim() || pabuLoading}
              >
                {pabuLoading
                  ? <><span className="wd-gen-spinner" /> Pabu is building the lore…</>
                  : <><Sparkles size={16} /> Build Lore Bible</>}
              </button>

              {/* Skeleton loader */}
              {pabuLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[75, 55, 85, 45, 70, 60].map((w, i) => (
                    <div key={i} style={{ height: 10, borderRadius: 99, background: "var(--surface2)", width: `${w}%`, animation: "wd-shimmer 1.6s ease-in-out infinite", animationDelay: `${i * 120}ms` }} />
                  ))}
                </div>
              )}

              {/* ── Lore result card ── */}
              {pabuResult && !pabuLoading && (
                <div className="wd-result-card">

                  {/* Banner */}
                  <div className="wd-result-banner">
                    <p className="wd-result-banner-eyebrow"><Sparkles size={10} /> Generated by Pabu AI</p>
                    <p className="wd-result-banner-name">{pabuResult.worldName}</p>
                    <p className="wd-result-banner-meta">{pabuResult.type} · {pabuResult.era}</p>
                  </div>

                  {/* Tags */}
                  <div className="wd-result-tags">
                    {pabuResult.tags.map((tag) => (
                      <span key={tag} className="wd-result-tag">{tag}</span>
                    ))}
                  </div>

                  {/* Lore sections — each with icon, label, value */}
                  <div className="wd-result-sections">
                    {loreSections.map(({ icon, label, value, color }) => (
                      <div key={label} className="wd-result-section">
                        <div className="wd-result-section-icon" style={{ background: `${color}18` }}>
                          <span style={{ color }}>{icon}</span>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p className="wd-result-section-label" style={{ color }}>{label}</p>
                          <p className="wd-result-section-value">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Action row */}
                  <div className="wd-result-actions">
                    <button type="button" className="wd-result-save-btn" onClick={handleSaveToLibrary}>
                      <Plus size={14} /> Save to Library
                    </button>
                    <button type="button" className="wd-result-action-btn" onClick={handleCopy} title="Copy lore bible">
                      {pabuCopied ? <Check size={14} /> : <Copy size={14} />}
                      {pabuCopied ? "Copied!" : "Copy"}
                    </button>
                    <button type="button" className="wd-result-action-btn" onClick={() => handleGenerate()} title="Regenerate">
                      <RefreshCw size={14} />
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          EDIT WORLD MODAL
      ══════════════════════════════════════════ */}
      {editOpen && editWorld && (
        <div className="wd-modal-overlay" onClick={(e) => e.target === e.currentTarget && setEditOpen(false)}>
          <div className="wd-modal" style={{ maxWidth: 500, maxHeight: "92vh", overflowY: "auto" }}>
            <div className="wd-modal-hdr" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "16px 16px 0 0" }}>
              <p className="wd-modal-hdr-title">Edit World</p>
              <button className="wd-close-btn" type="button" onClick={() => setEditOpen(false)}><X size={15} /></button>
            </div>
            <div className="wd-modal-body" style={{ gap: 14, padding: 20 }}>
              {/* Image */}
              <div>
                <label className="wd-label" style={{ marginBottom: 6, display: "block" }}>World Image</label>
                <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, border: "2px dashed var(--border2)", borderRadius: 14, padding: "20px 16px", cursor: "pointer", background: "var(--surface2)", overflow: "hidden", minHeight: 90, position: "relative" }}>
                  {editImgPrev
                    ? <img src={editImgPrev} alt="preview" style={{ maxHeight: 100, borderRadius: 8, objectFit: "cover" }} />
                    : <><Upload size={20} color="var(--muted2)" /><span style={{ fontSize: 12, color: "var(--muted)" }}>Click to change image</span></>
                  }
                  <input type="file" accept="image/*" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setEditImgPrev(URL.createObjectURL(file));
                      const reader = new FileReader();
                      reader.onload = (ev) => setEditImgUrl(ev.target?.result as string ?? null);
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              {/* Name */}
              <div className="wd-form-group">
                <label className="wd-label">World Name <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="wd-input" value={editWorld.name} onChange={(e) => setEditWorld(w => w ? { ...w, name: e.target.value } : w)} />
              </div>
              {/* Type + Time */}
              <div className="wd-form-row">
                <div className="wd-form-group">
                  <label className="wd-label">World Type</label>
                  <select className="wd-select" value={editWorld.type} onChange={(e) => setEditWorld(w => w ? { ...w, type: e.target.value } : w)}>
                    {["forest","school","village","city","space","ocean","desert","mountain","arctic"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="wd-form-group">
                  <label className="wd-label">Time of Day</label>
                  <select className="wd-select" value={editWorld.timeOfDay} onChange={(e) => setEditWorld(w => w ? { ...w, timeOfDay: e.target.value as World["timeOfDay"] } : w)}>
                    <option value="dawn">Dawn</option>
                    <option value="day">Day</option>
                    <option value="dusk">Dusk</option>
                    <option value="night">Night</option>
                  </select>
                </div>
              </div>
              {/* Mood */}
              <div className="wd-form-group">
                <label className="wd-label">Mood / Atmosphere</label>
                <input className="wd-input" value={editWorld.mood} onChange={(e) => setEditWorld(w => w ? { ...w, mood: e.target.value } : w)} />
              </div>
              {/* Weather */}
              <div className="wd-form-group">
                <label className="wd-label">Weather</label>
                <input className="wd-input" value={editWorld.weather} onChange={(e) => setEditWorld(w => w ? { ...w, weather: e.target.value } : w)} />
              </div>
              {/* Sounds */}
              <div className="wd-form-group">
                <label className="wd-label">Background Sounds</label>
                <input className="wd-input" value={editWorld.backgroundSounds ?? ""} onChange={(e) => setEditWorld(w => w ? { ...w, backgroundSounds: e.target.value } : w)} />
              </div>
            </div>
            <div className="wd-modal-footer" style={{ display: "flex", gap: 10, padding: 20, borderTop: "1px solid var(--border)" }}>
              <button className="wd-btn wd-btn-ghost" type="button" style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditOpen(false)}>Cancel</button>
              <button className="wd-btn wd-btn-primary" type="button" style={{ flex: 2, justifyContent: "center" }} disabled={!editWorld.name.trim()} onClick={handleSaveWorldEdit}>
                <Check size={14} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════ WorldCard component ════════════════════ */

function WorldCard({ world, onClick }: { world: World; onClick: () => void }) {
  const timeColor = TIME_COLORS[world.timeOfDay] ?? "#f0f2f8";
  return (
    <div className="wd-card" onClick={onClick}>
      <div className="wd-thumb" style={world.imageUrl ? undefined : { background: typeGradient(world.type) }}>
        {world.imageUrl && (
          <Image src={world.imageUrl} alt={world.name} fill sizes="(max-width:560px) 100vw, (max-width:860px) 50vw, 320px" style={{ objectFit: "cover" }} />
        )}
        <div className="wd-thumb-shade" />
        <span className="wd-time-badge" style={{ color: timeColor }}>
          {TIME_ICONS[world.timeOfDay]}
          {world.timeOfDay}
        </span>
      </div>

      <div className="wd-card-body">
        <div className="wd-card-top">
          <h3 className="wd-name">{world.name}</h3>
          <span className="wd-type-badge" style={{ background: typeBg(world.type), color: typeColor(world.type) }}>
            {world.type}
          </span>
        </div>

        <div className="wd-chips">
          <span className="wd-chip"><Wind      size={10} />{world.weather}</span>
          <span className="wd-chip"><Lightbulb size={10} />{world.lighting}</span>
          <span className="wd-chip"><Sparkles  size={10} />{world.mood}</span>
        </div>

        <p className="wd-camera-line">
          <Camera size={11} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
          {world.cameraStyle}
        </p>

        {world.backgroundSounds && (
          <p className="wd-sound-line">
            <Music2 size={11} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{world.backgroundSounds}</span>
          </p>
        )}
      </div>

      <div className="wd-card-footer">
        <button className="wd-use-btn" type="button" onClick={(e) => e.stopPropagation()}>
          Use in Scene <ChevronRight size={13} />
        </button>
        <button className="wd-edit-btn" type="button" onClick={(e) => e.stopPropagation()}>
          <Pencil size={13} />
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════ PanelField component ═══════════════════ */

function PanelField({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="wd-field">
      <span className="wd-field-label">{icon}{label}</span>
      <p className="wd-field-value">{value}</p>
    </div>
  );
}
