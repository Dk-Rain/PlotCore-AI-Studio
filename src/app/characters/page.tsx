"use client";

import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  Users,
  Shield,
  Star,
  Fingerprint,
  Search,
  Plus,
  X,
  Zap,
  Link2,
  Shirt,
  Eye,
  Heart,
  ChevronRight,
  ChevronLeft,
  Upload,
  Mic2,
  Pencil,
  Wand2,
  Sparkles,
  Mic,
  MicOff,
  Copy,
  Check,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { mockCharacters } from "@/lib/mock-data";
import { Character } from "@/lib/types";
import { readUserCharacters, saveCharacter, deleteCharacter, saveVoice, uid } from "@/lib/studio-store";
import { markActiveProjectStep } from "@/lib/project-store";

/* ─────────────────────────── helpers ─────────────────────────── */

const ROLE_COLORS: Record<string, string> = {
  hero: "#14b8a6",
  villain: "#ef4444",
  supporting: "#6366f1",
  narrator: "#f59e0b",
  teacher: "#f59e0b",
  other: "#f59e0b",
};

const ROLE_BG: Record<string, string> = {
  hero: "rgba(20,184,166,.15)",
  villain: "rgba(239,68,68,.15)",
  supporting: "rgba(99,102,241,.15)",
  narrator: "rgba(245,158,11,.15)",
  teacher: "rgba(245,158,11,.15)",
  other: "rgba(245,158,11,.15)",
};

function roleColor(role: string) {
  return ROLE_COLORS[role] ?? ROLE_COLORS.other;
}
function roleBg(role: string) {
  return ROLE_BG[role] ?? ROLE_BG.other;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#14b8a6,#6366f1)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#6366f1,#ec4899)",
  "linear-gradient(135deg,#10b981,#3b82f6)",
];

function avatarGradient(id: string) {
  const n = id.charCodeAt(id.length - 1) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[n];
}

type RoleFilter = "all" | "hero" | "supporting" | "villain" | "narrator";

/* ═══════════════════════════ PAGE ═══════════════════════════════ */

/* ── Pabu generation types ── */
interface GeneratedCharacter {
  name: string;
  role: string;
  age: string;
  gender: string;
  personality: string;
  appearance: string;
  clothing: string;
  emotionalStyle: string;
  specialAbilities: string;
  backstory: string;
  tags: string[];
  imageUrl?: string;
}

const CH_ROLES    = ["Auto", "Hero", "Villain", "Supporting", "Narrator", "Anti-hero", "Mentor"];
const CH_GENRES   = ["Auto-detect", "Fantasy", "Sci-Fi", "Drama", "Comedy", "Thriller", "Family"];
const CH_ARCHETYPES = ["Auto", "The Chosen One", "The Trickster", "The Mentor", "The Rebel", "The Guardian", "The Shadow"];

const CH_QUICK_PROMPTS = [
  "A fierce warrior princess haunted by a prophecy",
  "A gentle giant who speaks only in riddles",
  "A street-smart con artist with a hidden conscience",
  "An elderly scientist whose invention could save the world",
];

function generateCharacter(prompt: string, role: string, genre: string, archetype: string): GeneratedCharacter {
  const r = role === "Auto" ? "Hero" : role;
  const a = archetype === "Auto" ? "The Chosen One" : archetype;
  const titleWord = prompt.trim().split(" ").filter(w => w.length > 3)[0] ?? "Hero";
  const name = `${titleWord.charAt(0).toUpperCase() + titleWord.slice(1).replace(/[^a-zA-Z]/g,"").slice(0,6)}a`;
  return {
    name,
    role: r.toLowerCase(),
    age: String(16 + Math.floor(Math.random() * 30)),
    gender: Math.random() > 0.5 ? "female" : "male",
    personality: `${a}-archetype character. ${prompt.charAt(0).toUpperCase() + prompt.slice(1)}. Fiercely driven, emotionally complex, and never predictable.`,
    appearance: `Striking ${genre === "Fantasy" ? "ethereal" : "contemporary"} features with expressive eyes that betray their inner world. Moves with purpose.`,
    clothing: `Signature style that reflects the ${genre !== "Auto-detect" ? genre : "story"} world — practical yet symbolic.`,
    emotionalStyle: `Guarded at first, volcanic when pushed. Their emotional responses drive the ${genre !== "Auto-detect" ? genre : "story"}'s most pivotal scenes.`,
    specialAbilities: r === "Hero" || r === "Villain" ? `Exceptional ${genre === "Sci-Fi" ? "technological intuition" : "instinctive power"} that sets them apart from ordinary characters.` : "",
    backstory: `Born into circumstances that shaped every choice they've made since. The inciting wound in their past echoes in every scene they inhabit.`,
    tags: ["Original", a.replace("The ",""), r, genre !== "Auto-detect" ? genre : "Drama"].filter(Boolean),
  };
}

export default function CharactersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeRole, setActiveRole] = useState<RoleFilter>("all");
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMode,      setCreateMode]      = useState<"choose" | "manual" | "ai">("choose");
  const [uploadPreview,   setUploadPreview]   = useState<string | null>(null);
  const [uploadDataUrl,   setUploadDataUrl]   = useState<string | null>(null);
  const [userChars,       setUserChars]       = useState<Character[]>([]);
  const [saved,           setSaved]           = useState(false);

  /* ── Edit modal state ── */
  const [editOpen,  setEditOpen]  = useState(false);
  const [editForm,  setEditForm]  = useState<Character | null>(null);
  const [editImgPreview, setEditImgPreview] = useState<string | null>(null);
  const [editImgDataUrl, setEditImgDataUrl] = useState<string | null>(null);

  /* ── Assign Voice modal state ── */
  const [voiceOpen,      setVoiceOpen]      = useState(false);
  const [voiceTarget,    setVoiceTarget]    = useState<Character | null>(null);
  const [voiceStyle,     setVoiceStyle]     = useState("Neutral");
  const [voiceAccent,    setVoiceAccent]    = useState("American");
  const [voiceEmotion,   setVoiceEmotion]   = useState("Calm");
  const [voiceTransform, setVoiceTransform] = useState("None");
  const [voiceSaved,     setVoiceSaved]     = useState(false);

  /* Pabu modal state */
  const [pabuOpen,      setPabuOpen]      = useState(false);
  const [pabuPrompt,    setPabuPrompt]    = useState("");
  const [pabuRole,      setPabuRole]      = useState("Auto");
  const [pabuGenre,     setPabuGenre]     = useState("Auto-detect");
  const [pabuArchetype, setPabuArchetype] = useState("Auto");
  const [pabuLoading,   setPabuLoading]   = useState(false);
  const [pabuResult,    setPabuResult]    = useState<GeneratedCharacter | null>(null);
  const [pabuCopied,    setPabuCopied]    = useState(false);
  const [pabuRecording, setPabuRecording] = useState(false);
  const pabuTextareaRef = useRef<HTMLTextAreaElement>(null);

  /* Load persisted user characters on mount */
  useEffect(() => {
    setUserChars(readUserCharacters());
  }, []);

  /* Refresh helper — called after any save/delete */
  function refreshChars() {
    setUserChars(readUserCharacters());
  }

  function openPabu(prefill?: string) {
    if (prefill) setPabuPrompt(prefill);
    setPabuOpen(true);
    setTimeout(() => pabuTextareaRef.current?.focus(), 80);
  }
  function closePabu() { setPabuOpen(false); }

  const handlePabuGenerate = useCallback(async (override?: string) => {
    const p = (override ?? pabuPrompt).trim();
    if (!p) return;
    setPabuLoading(true);
    setPabuResult(null);

    /* ── Step 1: Try real PABU backend for character profile ── */
    const pabuApi = process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000";
    let profile: ReturnType<typeof generateCharacter> | null = null;
    try {
      const res = await fetch(`${pabuApi}/character/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: p, role: pabuRole, genre: pabuGenre, archetype: pabuArchetype }),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) {
        const data = await res.json() as Partial<ReturnType<typeof generateCharacter>>;
        if (data?.name) profile = { ...generateCharacter(p, pabuRole, pabuGenre, pabuArchetype), ...data };
      }
    } catch { /* fall through to local sim */ }

    if (!profile) profile = generateCharacter(p, pabuRole, pabuGenre, pabuArchetype);

    /* ── Step 2: Try to generate portrait image ── */
    try {
      const imgPrompt = `${profile.name}, ${profile.appearance}, ${profile.clothing}, ${pabuGenre} anime character portrait`;
      const imgRes = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imgPrompt, style: "anime character portrait", width: 512, height: 512 }),
        signal: AbortSignal.timeout(30_000),
      });
      if (imgRes.ok) {
        const { imageUrl } = await imgRes.json() as { imageUrl: string };
        if (imageUrl) profile = { ...profile, imageUrl };
      }
    } catch { /* portrait is optional */ }

    setPabuResult(profile);
    setPabuLoading(false);
  }, [pabuPrompt, pabuRole, pabuGenre, pabuArchetype]);

  const handlePabuMic = useCallback(() => {
    if (pabuRecording) { setPabuRecording(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onstart  = () => setPabuRecording(true);
    rec.onend    = () => setPabuRecording(false);
    rec.onerror  = () => setPabuRecording(false);
    rec.onresult = (ev: any) => { const t = ev.results[0][0].transcript; if (t) { setPabuPrompt(t); setTimeout(() => handlePabuGenerate(t), 300); } };
    rec.start();
  }, [pabuRecording, handlePabuGenerate]);

  const handlePabuCopy = () => {
    if (!pabuResult) return;
    const text = `Name: ${pabuResult.name}\nRole: ${pabuResult.role}\nAge: ${pabuResult.age}\nGender: ${pabuResult.gender}\n\nPersonality:\n${pabuResult.personality}\n\nAppearance:\n${pabuResult.appearance}\n\nClothing:\n${pabuResult.clothing}\n\nEmotional Style:\n${pabuResult.emotionalStyle}\n\nBackstory:\n${pabuResult.backstory}`;
    navigator.clipboard.writeText(text).then(() => { setPabuCopied(true); setTimeout(() => setPabuCopied(false), 2000); });
  };

  /* add-form state */
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "female",
    role: "hero",
    personality: "",
    appearance: "",
    clothing: "",
  });

  /* combined list — user-created first, then mock seed */
  const allChars = useMemo(() => [...userChars, ...mockCharacters], [userChars]);

  /* derived stats */
  const totalCast  = allChars.length;
  const heroes     = allChars.filter((c) => c.role === "hero").length;
  const supporting = allChars.filter((c) => c.role === "supporting").length;
  const memoryLocked = allChars.filter((c) => !!c.consistencyId).length;

  /* filtered list */
  const filtered = useMemo(() => {
    return allChars.filter((c) => {
      const matchRole = activeRole === "all" || c.role === activeRole;
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.personality.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [searchQuery, activeRole, allChars]);

  /* save manual form character */
  function handleSaveManual() {
    if (!form.name.trim()) return;
    const char: Character = {
      id:              uid("c"),
      name:            form.name.trim(),
      age:             parseInt(form.age) || 0,
      gender:          (form.gender as Character["gender"]),
      role:            (form.role as Character["role"]),
      personality:     form.personality,
      appearance:      form.appearance,
      clothing:        form.clothing,
      emotionalStyle:  "",
      imageUrl:        uploadDataUrl ?? undefined,
      consistencyId:   `CHAR-${String(readUserCharacters().length + 1).padStart(3, "0")}`,
    };
    saveCharacter(char);
    markActiveProjectStep("characters");
    refreshChars();
    setShowCreateModal(false);
    setForm({ name: "", age: "", gender: "female", role: "hero", personality: "", appearance: "", clothing: "" });
    setUploadPreview(null);
    setUploadDataUrl(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  /* save AI-generated character to cast */
  function handleAddToCast() {
    if (!pabuResult) return;
    const char: Character = {
      id:              uid("c"),
      name:            pabuResult.name,
      age:             parseInt(pabuResult.age) || 18,
      gender:          (pabuResult.gender as Character["gender"]),
      role:            (pabuResult.role as Character["role"]),
      personality:     pabuResult.personality,
      appearance:      pabuResult.appearance,
      clothing:        pabuResult.clothing,
      emotionalStyle:  pabuResult.emotionalStyle,
      specialAbilities:pabuResult.specialAbilities,
      imageUrl:        pabuResult.imageUrl,
      consistencyId:   `CHAR-${String(readUserCharacters().length + 1).padStart(3, "0")}`,
    };
    saveCharacter(char);
    markActiveProjectStep("characters");
    refreshChars();
    setPabuResult(null);
    setPabuPrompt("");
    setPabuOpen(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  /* delete a user character */
  function handleDelete(id: string) {
    deleteCharacter(id);
    refreshChars();
    if (selectedCharacter?.id === id) setSelectedCharacter(null);
  }

  /* open Edit modal pre-filled */
  function openEdit(char: Character) {
    setEditForm({ ...char });
    setEditImgPreview(char.imageUrl ?? null);
    setEditImgDataUrl(null);
    setEditOpen(true);
  }

  /* save edited character */
  function handleSaveEdit() {
    if (!editForm || !editForm.name.trim()) return;
    const updated: Character = {
      ...editForm,
      imageUrl: editImgDataUrl ?? editForm.imageUrl,
    };
    saveCharacter(updated);
    refreshChars();
    setSelectedCharacter(updated);
    setEditOpen(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  /* open Assign Voice modal */
  function openVoice(char: Character) {
    setVoiceTarget(char);
    setVoiceStyle("Neutral");
    setVoiceAccent("American");
    setVoiceEmotion("Calm");
    setVoiceTransform("None");
    setVoiceOpen(true);
  }

  /* save voice assignment to store */
  function handleSaveVoice() {
    if (!voiceTarget) return;
    const entry = {
      characterId:   voiceTarget.id,
      characterName: voiceTarget.name,
      voiceType:     "AI Generated",
      pitch:         voiceStyle === "Heroic" ? "High" : voiceStyle === "Elder" ? "Low" : "Medium",
      speed:         "Normal",
      emotion:       voiceEmotion,
      accent:        voiceAccent,
      tone:          voiceStyle,
      sampleLine:    `"${voiceTarget.name} speaks with ${voiceEmotion.toLowerCase()} energy and ${voiceAccent} delivery."`,
      tags:          [voiceStyle, voiceAccent, voiceEmotion],
      transform:     voiceTransform,
      status:        "assigned" as const,
    };
    saveVoice(entry);
    setVoiceOpen(false);
    setVoiceSaved(true);
    setTimeout(() => setVoiceSaved(false), 2500);
  }

  return (
    <>
      {/* ─── global styles ─── */}
      <style>{`
        .ch-page {
          color: var(--text);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 36px 32px 80px;
        }

        /* ── header ── */
        .ch-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 32px;
        }
        .ch-eyebrow {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .15em;
          color: #14b8a6;
          text-transform: uppercase;
          margin-bottom: 6px;
        }
        .ch-h1 {
          font-size: 32px;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.15;
          background: linear-gradient(120deg, var(--text) 40%, #14b8a6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .ch-subtitle {
          margin-top: 6px;
          font-size: 14px;
          color: var(--muted);
          max-width: 420px;
        }
        .ch-header-actions {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-shrink: 0;
          padding-top: 4px;
        }
        .ch-btn {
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
        .ch-btn:active { transform: scale(.97); }
        .ch-btn-ghost {
          background: var(--surface2);
          color: var(--text);
          border: 1px solid var(--border2);
        }
        .ch-btn-ghost:hover { background: #252c42; }
        .ch-btn-primary {
          background: linear-gradient(135deg,#14b8a6,#6366f1);
          color: #fff;
        }
        .ch-btn-primary:hover { opacity: .88; }

        /* ── stats ── */
        .ch-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 28px;
        }
        .ch-stat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--r-lg);
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .ch-stat-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--r-md);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .ch-stat-label {
          font-size: 12px;
          color: var(--muted);
          margin-bottom: 3px;
        }
        .ch-stat-value {
          font-size: 24px;
          font-weight: 800;
          line-height: 1;
        }

        /* ── toolbar ── */
        .ch-toolbar {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }
        .ch-search-wrap {
          position: relative;
          flex: 1;
          min-width: 200px;
          max-width: 340px;
        }
        .ch-search-icon {
          position: absolute;
          left: 11px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--muted2);
          pointer-events: none;
        }
        .ch-search-input {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: var(--r-md);
          padding: 9px 12px 9px 36px;
          font-size: 13px;
          color: var(--text);
          outline: none;
          transition: border-color .15s;
        }
        .ch-search-input::placeholder { color: var(--muted2); }
        .ch-search-input:focus { border-color: #14b8a6; }
        .ch-chips {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .ch-chip {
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
        .ch-chip:hover { border-color: var(--border2); color: var(--text); }
        .ch-chip-active {
          background: rgba(20,184,166,.15);
          border-color: #14b8a6;
          color: #14b8a6;
        }

        /* ── grid ── */
        .ch-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 18px;
        }

        /* ── character card ── */
        .ch-card {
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
        .ch-card:hover {
          box-shadow: var(--shadow-lg);
          transform: translateY(-2px);
          border-color: var(--border2);
        }
        .ch-card-stripe {
          height: 4px;
          flex-shrink: 0;
        }
        .ch-card-body {
          padding: 18px 16px 14px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .ch-card-top {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .ch-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          overflow: hidden;
          display: grid;
          place-items: center;
          font-size: 16px;
          font-weight: 800;
          color: #fff;
        }
        .ch-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }
        .ch-name {
          font-size: 15px;
          font-weight: 700;
          line-height: 1.2;
        }
        .ch-role-badge {
          display: inline-block;
          padding: 2px 9px;
          border-radius: 99px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .07em;
          margin-top: 3px;
        }
        .ch-meta {
          font-size: 12px;
          color: var(--muted);
        }
        .ch-personality {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .ch-abilities {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          font-size: 12px;
          color: #f59e0b;
        }
        .ch-abilities span { color: var(--muted); }
        .ch-card-footer {
          padding: 10px 16px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--border);
          margin-top: auto;
        }
        .ch-consistency-chip {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 9px;
          border-radius: 99px;
          background: rgba(20,184,166,.1);
          color: #14b8a6;
          border: 1px solid rgba(20,184,166,.3);
          letter-spacing: .06em;
        }
        .ch-view-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 600;
          color: #14b8a6;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
        }
        .ch-view-btn:hover { opacity: .75; }

        /* ── add card ── */
        .ch-add-card {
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
        }
        .ch-add-card:hover {
          border-color: #14b8a6;
          color: #14b8a6;
          background: rgba(20,184,166,.04);
        }
        .ch-add-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 2px dashed currentColor;
          display: grid;
          place-items: center;
        }
        .ch-add-label {
          font-size: 14px;
          font-weight: 600;
        }
        .ch-add-sub {
          font-size: 12px;
          text-align: center;
          max-width: 160px;
          line-height: 1.4;
        }

        /* ── detail panel ── */
        .ch-panel-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.45);
          z-index: 40;
        }
        .ch-panel {
          position: fixed;
          top: 0;
          right: 0;
          width: 360px;
          height: 100vh;
          background: var(--surface);
          border-left: 1px solid var(--border2);
          z-index: 50;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-lg);
          animation: ch-slide-in .22s cubic-bezier(.4,0,.2,1);
          overflow: hidden;
        }
        @keyframes ch-slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        .ch-panel-header {
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }
        .ch-panel-title {
          font-size: 15px;
          font-weight: 700;
          color: var(--muted);
        }
        .ch-close-btn {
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
        }
        .ch-close-btn:hover { background: #252c42; color: var(--text); }
        .ch-panel-hero {
          padding: 24px 20px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .ch-panel-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          object-fit: cover;
          overflow: hidden;
          display: grid;
          place-items: center;
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          flex-shrink: 0;
        }
        .ch-panel-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }
        .ch-panel-name {
          font-size: 20px;
          font-weight: 800;
          line-height: 1.15;
        }
        .ch-panel-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 18px;
          scrollbar-width: thin;
          scrollbar-color: var(--border2) transparent;
        }
        .ch-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .ch-field-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .1em;
          color: var(--muted2);
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .ch-field-value {
          font-size: 13px;
          color: var(--text);
          line-height: 1.55;
          background: var(--surface2);
          border: 1px solid var(--border);
          border-radius: var(--r-md);
          padding: 10px 12px;
        }
        .ch-panel-footer {
          padding: 16px 20px;
          border-top: 1px solid var(--border);
          display: flex;
          gap: 10px;
          flex-shrink: 0;
        }
        .ch-panel-footer .ch-btn { flex: 1; justify-content: center; }

        /* ── modal ── */
        .ch-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,.65);
          z-index: 60;
          display: grid;
          place-items: center;
          padding: 20px;
        }
        .ch-modal {
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: var(--r-xl);
          width: 100%;
          max-width: 480px;
          box-shadow: var(--shadow-lg);
          animation: ch-modal-in .2s cubic-bezier(.4,0,.2,1);
          overflow: hidden;
        }
        @keyframes ch-modal-in {
          from { transform: scale(.94) translateY(12px); opacity: 0; }
          to   { transform: scale(1)   translateY(0);    opacity: 1; }
        }
        .ch-modal-header {
          padding: 20px 22px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border);
        }
        .ch-modal-title {
          font-size: 17px;
          font-weight: 800;
        }
        .ch-modal-body {
          padding: 22px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .ch-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .ch-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ch-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--muted);
        }
        .ch-input, .ch-select, .ch-textarea {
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
        .ch-input::placeholder, .ch-textarea::placeholder { color: var(--muted2); }
        .ch-input:focus, .ch-select:focus, .ch-textarea:focus { border-color: #14b8a6; }
        .ch-select { appearance: none; cursor: pointer; }
        .ch-textarea { resize: vertical; min-height: 90px; line-height: 1.5; }
        .ch-modal-footer {
          padding: 0 22px 22px;
        }

        /* ── empty ── */
        .ch-empty {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 60px 20px;
          color: var(--muted2);
          text-align: center;
        }
        .ch-empty-title { font-size: 15px; font-weight: 700; color: var(--muted); }
        .ch-empty-sub   { font-size: 13px; }

        /* ── responsive ── */
        @media (max-width: 900px) {
          .ch-stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .ch-page { padding: 24px 16px 60px; }
          .ch-h1 { font-size: 26px; }
          .ch-panel { width: 100%; }
        }
        @media (max-width: 480px) {
          .ch-stats { grid-template-columns: 1fr 1fr; }
          .ch-form-row { grid-template-columns: 1fr; }
          .ch-header { flex-direction: column; }
        }
      `}</style>

      {/* ── Saved toast ── */}
      {saved && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#14b8a6", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(20,184,166,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <Check size={14} /> Character saved to your cast!
        </div>
      )}

      <div className="ch-page">

        {/* ── Header ── */}
        <div className="ch-header">
          <div>
            <p className="ch-eyebrow">Cast Design</p>
            <h1 className="ch-h1">Characters</h1>
            <p className="ch-subtitle">
              Build and manage your cast — define personalities, appearances, and abilities for consistent AI generation.
            </p>
          </div>
          <div className="ch-header-actions">
            <button
              className="ch-btn ch-btn-ghost"
              onClick={() => setShowSearch((v) => !v)}
            >
              <Search size={15} />
              Search
            </button>
            <button
              className="ch-btn"
              style={{ background: "linear-gradient(135deg,#6366f1,#14b8a6)", color: "#fff", border: "none" }}
              onClick={() => openPabu()}
            >
              <Wand2 size={15} />
              Design with Pabu AI
            </button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="ch-stats">
          {[
            {
              icon: <Users size={18} color="#14b8a6" />,
              bg: "rgba(20,184,166,.12)",
              label: "Total Cast",
              value: totalCast,
            },
            {
              icon: <Shield size={18} color="#6366f1" />,
              bg: "rgba(99,102,241,.12)",
              label: "Heroes",
              value: heroes,
            },
            {
              icon: <Star size={18} color="#f59e0b" />,
              bg: "rgba(245,158,11,.12)",
              label: "Supporting",
              value: supporting,
            },
            {
              icon: <Fingerprint size={18} color="#ec4899" />,
              bg: "rgba(236,72,153,.12)",
              label: "Memory IDs Locked",
              value: memoryLocked,
            },
          ].map((s) => (
            <div className="ch-stat-card" key={s.label}>
              <div className="ch-stat-icon" style={{ background: s.bg }}>
                {s.icon}
              </div>
              <div>
                <p className="ch-stat-label">{s.label}</p>
                <p className="ch-stat-value">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Toolbar ── */}
        <div className="ch-toolbar">
          {showSearch && (
            <div className="ch-search-wrap">
              <Search size={14} className="ch-search-icon" />
              <input
                className="ch-search-input"
                placeholder="Search characters…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>
          )}
          <div className="ch-chips">
            {(["all", "hero", "supporting", "villain", "narrator"] as RoleFilter[]).map((r) => (
              <button
                key={r}
                className={`ch-chip${activeRole === r ? " ch-chip-active" : ""}`}
                onClick={() => setActiveRole(r)}
              >
                {r === "all" ? "All" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ── Cast Grid ── */}
        <div className="ch-grid">
          {filtered.length === 0 && (
            <div className="ch-empty">
              <Users size={36} />
              <p className="ch-empty-title">No characters found</p>
              <p className="ch-empty-sub">Try adjusting your search or filter.</p>
            </div>
          )}

          {filtered.map((char) => (
            <CharacterCard
              key={char.id}
              character={char}
              onClick={() => setSelectedCharacter(char)}
            />
          ))}

          {/* Add card — opens the new smart create modal */}
          <div
            className="ch-add-card"
            role="button"
            tabIndex={0}
            onClick={() => { setCreateMode("choose"); setShowCreateModal(true); }}
            onKeyDown={(e) => e.key === "Enter" && (setCreateMode("choose"), setShowCreateModal(true))}
          >
            <div className="ch-add-icon">
              <Plus size={20} />
            </div>
            <p className="ch-add-label">Add Character</p>
            <p className="ch-add-sub">Upload your own or design with Pabu AI</p>
          </div>
        </div>
      </div>

      {/* ── Detail Panel ── */}
      {selectedCharacter && (
        <>
          <div
            className="ch-panel-overlay"
            onClick={() => setSelectedCharacter(null)}
          />
          <aside className="ch-panel">
            <div className="ch-panel-header">
              <span className="ch-panel-title">Character Profile</span>
              <button
                className="ch-close-btn"
                onClick={() => setSelectedCharacter(null)}
              >
                <X size={15} />
              </button>
            </div>

            <div className="ch-panel-hero">
              <div
                className="ch-panel-avatar"
                style={
                  selectedCharacter.imageUrl
                    ? {}
                    : { background: avatarGradient(selectedCharacter.id) }
                }
              >
                {selectedCharacter.imageUrl ? (
                  <img src={selectedCharacter.imageUrl} alt={selectedCharacter.name} />
                ) : (
                  initials(selectedCharacter.name)
                )}
              </div>
              <div>
                <p className="ch-panel-name">{selectedCharacter.name}</p>
                <span
                  className="ch-role-badge"
                  style={{
                    color: roleColor(selectedCharacter.role),
                    background: roleBg(selectedCharacter.role),
                  }}
                >
                  {selectedCharacter.role}
                </span>
                <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                  {selectedCharacter.age} yrs · {selectedCharacter.gender}
                </p>
              </div>
            </div>

            <div className="ch-panel-body">
              <PanelField icon={<Heart size={12} />} label="Personality" value={selectedCharacter.personality} />
              <PanelField icon={<Eye size={12} />} label="Appearance" value={selectedCharacter.appearance} />
              <PanelField icon={<Shirt size={12} />} label="Clothing" value={selectedCharacter.clothing} />
              <PanelField icon={<Heart size={12} />} label="Emotional Style" value={selectedCharacter.emotionalStyle} />
              {selectedCharacter.specialAbilities && (
                <PanelField icon={<Zap size={12} />} label="Special Abilities" value={selectedCharacter.specialAbilities} />
              )}
              {selectedCharacter.relationships && (
                <PanelField icon={<Link2 size={12} />} label="Relationships" value={selectedCharacter.relationships} />
              )}
              {selectedCharacter.consistencyId && (
                <div className="ch-field">
                  <p className="ch-field-label">
                    <Fingerprint size={12} /> Consistency ID
                  </p>
                  <div style={{ display: "flex" }}>
                    <span className="ch-consistency-chip">{selectedCharacter.consistencyId}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="ch-panel-footer">
              {userChars.some((c) => c.id === selectedCharacter.id) && (
                <button
                  className="ch-btn ch-btn-ghost"
                  style={{ color: "#ef4444", borderColor: "rgba(239,68,68,0.3)" }}
                  onClick={() => handleDelete(selectedCharacter.id)}
                  title="Delete this character"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
              <button className="ch-btn ch-btn-ghost" onClick={() => openVoice(selectedCharacter)}>
                <Mic2 size={14} />
                Assign Voice
              </button>
              <button className="ch-btn ch-btn-primary" onClick={() => openEdit(selectedCharacter)}>
                <Pencil size={14} />
                Edit
              </button>
            </div>
          </aside>
        </>
      )}

      {/* ══════════════════════════════════════════════
          NEW SMART CREATE-CHARACTER MODAL
      ══════════════════════════════════════════════ */}
      {showCreateModal && (
        <div
          className="ch-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setShowCreateModal(false)}
        >
          <div className="ch-modal" style={{ maxWidth: 520, maxHeight: "92vh", overflowY: "auto" }}>

            {/* Header */}
            <div className="ch-modal-header" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "16px 16px 0 0" }}>
              {createMode !== "choose" && (
                <button className="ch-close-btn" style={{ marginRight: 8 }} onClick={() => setCreateMode("choose")}>
                  <ChevronLeft size={15} />
                </button>
              )}
              <p className="ch-modal-title">
                {createMode === "choose" ? "Add Character" : createMode === "manual" ? "Upload Character" : "Design with Pabu AI"}
              </p>
              <button className="ch-close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={15} />
              </button>
            </div>

            {/* ── STEP 1: Choose mode ── */}
            {createMode === "choose" && (
              <div className="ch-modal-body" style={{ gap: 14 }}>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>
                  How do you want to create this character?
                </p>

                {/* Option A — Upload */}
                <button
                  onClick={() => setCreateMode("manual")}
                  style={{ display: "flex", alignItems: "center", gap: 16, width: "100%", background: "var(--surface2)", border: "1.5px solid var(--border2)", borderRadius: 14, padding: "18px 20px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "border-color .15s" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "#14b8a6")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--border2)")}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(20,184,166,.14)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Upload size={20} color="#14b8a6" />
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 3 }}>Upload my own character</p>
                    <p style={{ fontSize: 12, color: "var(--muted)" }}>Upload a character image and fill in the details manually</p>
                  </div>
                </button>

                {/* Option B — Pabu AI */}
                <button
                  onClick={() => { setShowCreateModal(false); openPabu(); }}
                  style={{ display: "flex", alignItems: "center", gap: 16, width: "100%", background: "linear-gradient(135deg,rgba(99,102,241,.08),rgba(20,184,166,.08))", border: "1.5px solid rgba(99,102,241,.35)", borderRadius: 14, padding: "18px 20px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "border-color .15s" }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "#6366f1")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,.35)")}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#14b8a6,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Wand2 size={20} color="#fff" />
                  </div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 3 }}>
                      Generate with Pabu AI
                      <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 700, color: "#22c55e", background: "rgba(34,197,94,.1)", border: "1px solid rgba(34,197,94,.25)", borderRadius: 99, padding: "2px 7px" }}>AI</span>
                    </p>
                    <p style={{ fontSize: 12, color: "var(--muted)" }}>Describe your character and Pabu builds the full profile automatically</p>
                  </div>
                </button>
              </div>
            )}

            {/* ── STEP 2A: Upload + manual details ── */}
            {createMode === "manual" && (
              <>
                <div className="ch-modal-body">

                  {/* Image upload zone */}
                  <div>
                    <label className="ch-label" style={{ marginBottom: 6, display: "block" }}>Character Image <span style={{ color: "var(--muted2)", fontWeight: 400 }}>(optional)</span></label>
                    <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, border: "2px dashed var(--border2)", borderRadius: 14, padding: "24px 16px", cursor: "pointer", background: uploadPreview ? "transparent" : "var(--surface2)", overflow: "hidden", minHeight: 120, position: "relative" }}>
                      {uploadPreview
                        ? <img src={uploadPreview} alt="preview" style={{ maxHeight: 140, borderRadius: 10, objectFit: "cover" }} />
                        : <>
                            <Upload size={24} color="var(--muted2)" />
                            <span style={{ fontSize: 13, color: "var(--muted)", textAlign: "center" }}>Click to upload or drag &amp; drop<br /><span style={{ fontSize: 11, color: "var(--muted2)" }}>PNG, JPG, WebP — max 4 MB</span></span>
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

                  {/* Name */}
                  <div className="ch-form-group">
                    <label className="ch-label">Character Name <span style={{ color: "#ef4444" }}>*</span></label>
                    <input className="ch-input" placeholder="e.g. Luna" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                  </div>

                  {/* Age + Gender */}
                  <div className="ch-form-row">
                    <div className="ch-form-group">
                      <label className="ch-label">Age</label>
                      <input className="ch-input" type="number" placeholder="e.g. 16" value={form.age} onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))} />
                    </div>
                    <div className="ch-form-group">
                      <label className="ch-label">Gender</label>
                      <select className="ch-select" value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="non-binary">Non-binary</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Role */}
                  <div className="ch-form-group">
                    <label className="ch-label">Role</label>
                    <select className="ch-select" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                      <option value="hero">Hero</option>
                      <option value="villain">Villain</option>
                      <option value="supporting">Supporting</option>
                      <option value="narrator">Narrator</option>
                      <option value="anti-hero">Anti-hero</option>
                      <option value="mentor">Mentor</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Appearance */}
                  <div className="ch-form-group">
                    <label className="ch-label">Appearance</label>
                    <input className="ch-input" placeholder="e.g. Long brown hair, green eyes…" value={form.appearance} onChange={(e) => setForm((f) => ({ ...f, appearance: e.target.value }))} />
                  </div>

                  {/* Clothing */}
                  <div className="ch-form-group">
                    <label className="ch-label">Clothing</label>
                    <input className="ch-input" placeholder="e.g. Red jacket, blue jeans…" value={form.clothing} onChange={(e) => setForm((f) => ({ ...f, clothing: e.target.value }))} />
                  </div>

                  {/* Personality */}
                  <div className="ch-form-group">
                    <label className="ch-label">Personality</label>
                    <textarea
                      className="ch-textarea"
                      placeholder="Describe the character's personality, traits, and quirks…"
                      value={form.personality}
                      onChange={(e) => setForm((f) => ({ ...f, personality: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="ch-modal-footer">
                  <button
                    className="ch-btn ch-btn-primary"
                    style={{ width: "100%", justifyContent: "center" }}
                    disabled={!form.name.trim()}
                    onClick={handleSaveManual}
                  >
                    <Plus size={15} />
                    Save Character
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          PABU AI — CHARACTER DESIGN MODAL
      ══════════════════════════════════════════════ */}
      {pabuOpen && (
        <div
          className="ch-modal-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) closePabu(); }}
          role="dialog" aria-modal="true"
        >
          <div className="ch-modal" style={{ maxWidth: 600, maxHeight: "92vh", overflowY: "auto" }}>

            {/* Header */}
            <div className="ch-modal-header" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "16px 16px 0 0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#14b8a6,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Wand2 size={17} color="#fff" />
                </div>
                <div>
                  <p className="ch-modal-title">Pabu AI — Character Designer</p>
                  <p style={{ fontSize: 11, color: "var(--muted)", margin: 0 }}>Describe your character and Pabu builds the full profile</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#22c55e", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: 99, padding: "3px 9px" }}>● Active</span>
                <button className="ch-close-btn" onClick={closePabu}><X size={15} /></button>
              </div>
            </div>

            <div className="ch-modal-body" style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Prompt */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>Describe your character</span>
                  <span style={{ fontSize: 11, color: "var(--muted2)" }}>⌘↵ to generate</span>
                </div>
                <div style={{ position: "relative" }}>
                  <textarea
                    ref={pabuTextareaRef}
                    className="ch-textarea"
                    placeholder={'Describe the character\'s role, personality, or story purpose…\n\nExample: "A fierce warrior princess haunted by a prophecy"'}
                    value={pabuPrompt}
                    onChange={(e) => setPabuPrompt(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); handlePabuGenerate(); } }}
                    rows={4}
                  />
                  <button
                    onClick={handlePabuMic}
                    style={{ position: "absolute", top: 10, right: 10, width: 30, height: 30, borderRadius: "50%", background: pabuRecording ? "linear-gradient(135deg,#14b8a6,#6366f1)" : "var(--surface3)", border: "1.5px solid var(--border2)", color: pabuRecording ? "#fff" : "var(--brand-light)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                    title={pabuRecording ? "Listening…" : "Voice input"}
                  >
                    {pabuRecording ? <MicOff size={12} /> : <Mic size={12} />}
                  </button>
                </div>
              </div>

              {/* Quick prompts */}
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted2)", marginBottom: 6 }}>Quick prompts</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {CH_QUICK_PROMPTS.map((q) => (
                    <button key={q} className="ch-btn ch-btn-ghost" style={{ justifyContent: "flex-start", fontSize: 12, padding: "7px 12px" }}
                      onClick={() => { setPabuPrompt(q); pabuTextareaRef.current?.focus(); }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#14b8a6", flexShrink: 0, display: "inline-block" }} /> {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                {[
                  { label: "Role", val: pabuRole, set: setPabuRole, opts: CH_ROLES },
                  { label: "Genre", val: pabuGenre, set: setPabuGenre, opts: CH_GENRES },
                  { label: "Archetype", val: pabuArchetype, set: setPabuArchetype, opts: CH_ARCHETYPES },
                ].map(({ label, val, set, opts }) => (
                  <div key={label}>
                    <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--muted2)", marginBottom: 4 }}>{label}</p>
                    <select className="ch-select" value={val} onChange={(e) => set(e.target.value)}>
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* Generate button */}
              <button
                className="ch-btn ch-btn-primary"
                style={{ width: "100%", justifyContent: "center", fontSize: 15, padding: "14px 20px" }}
                onClick={() => handlePabuGenerate()}
                disabled={!pabuPrompt.trim() || pabuLoading}
              >
                {pabuLoading
                  ? <><span style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "ch-spin 0.7s linear infinite", display: "inline-block" }} /> Pabu is designing…</>
                  : <><Sparkles size={16} /> Design Character</>}
              </button>
              <style>{`@keyframes ch-spin { to { transform: rotate(360deg); } }`}</style>

              {/* Skeleton */}
              {pabuLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[80, 60, 90, 50].map((w, i) => (
                    <div key={i} style={{ height: 10, borderRadius: 99, background: "var(--surface2)", width: `${w}%`, animation: "ch-shimmer 1.6s ease-in-out infinite" }} />
                  ))}
                  <style>{`@keyframes ch-shimmer { 0%,100%{opacity:.4} 50%{opacity:.9} }`}</style>
                </div>
              )}

              {/* Result card */}
              {pabuResult && !pabuLoading && (
                <div style={{ background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 16, overflow: "hidden", animation: "ch-fadein .3s ease" }}>
                  <style>{`@keyframes ch-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }`}</style>

                  {/* Result header gradient */}
                  <div style={{ background: "linear-gradient(135deg,#14b8a6 0%,#6366f1 60%,#ec4899 100%)", padding: "18px 20px 14px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                      <Sparkles size={10} /> Generated by Pabu AI
                    </p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{pabuResult.name}</p>
                    <p style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{pabuResult.role} · Age {pabuResult.age} · {pabuResult.gender}</p>
                  </div>

                  {/* Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, padding: "12px 20px 6px" }}>
                    {pabuResult.tags.map((tag) => (
                      <span key={tag} style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: "rgba(20,184,166,0.12)", color: "#14b8a6", border: "1px solid rgba(20,184,166,0.3)" }}>{tag}</span>
                    ))}
                  </div>

                  {/* Fields */}
                  <div style={{ padding: "12px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
                    {[
                      { label: "Personality", value: pabuResult.personality },
                      { label: "Appearance", value: pabuResult.appearance },
                      { label: "Clothing", value: pabuResult.clothing },
                      { label: "Emotional Style", value: pabuResult.emotionalStyle },
                      ...(pabuResult.specialAbilities ? [{ label: "Special Abilities", value: pabuResult.specialAbilities }] : []),
                      { label: "Backstory", value: pabuResult.backstory },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#14b8a6", marginBottom: 4 }}>{label}</p>
                        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8, padding: "14px 20px 18px", borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                    <button className="ch-btn ch-btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={handleAddToCast}>
                      <Plus size={14} /> Add to Cast
                    </button>
                    <button className="ch-btn ch-btn-ghost" style={{ flex: "0 0 auto" }} onClick={handlePabuCopy}>
                      {pabuCopied ? <Check size={14} /> : <Copy size={14} />}
                      {pabuCopied ? "Copied!" : "Copy"}
                    </button>
                    <button className="ch-btn ch-btn-ghost" style={{ flex: "0 0 auto" }} onClick={() => handlePabuGenerate()} title="Regenerate">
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
          EDIT CHARACTER MODAL
      ══════════════════════════════════════════ */}
      {editOpen && editForm && (
        <div className="ch-modal-overlay" onClick={(e) => e.target === e.currentTarget && setEditOpen(false)}>
          <div className="ch-modal" style={{ maxWidth: 520, maxHeight: "92vh", overflowY: "auto" }}>
            <div className="ch-modal-header" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "16px 16px 0 0" }}>
              <p className="ch-modal-title">Edit Character</p>
              <button className="ch-close-btn" onClick={() => setEditOpen(false)}><X size={15} /></button>
            </div>
            <div className="ch-modal-body">
              {/* Image */}
              <div>
                <label className="ch-label" style={{ marginBottom: 6, display: "block" }}>Character Image</label>
                <label style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, border: "2px dashed var(--border2)", borderRadius: 14, padding: "20px 16px", cursor: "pointer", background: "var(--surface2)", overflow: "hidden", minHeight: 100, position: "relative" }}>
                  {editImgPreview
                    ? <img src={editImgPreview} alt="preview" style={{ maxHeight: 120, borderRadius: 10, objectFit: "cover" }} />
                    : <><Upload size={22} color="var(--muted2)" /><span style={{ fontSize: 12, color: "var(--muted)" }}>Click to change image</span></>
                  }
                  <input type="file" accept="image/*" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setEditImgPreview(URL.createObjectURL(file));
                      const reader = new FileReader();
                      reader.onload = (ev) => setEditImgDataUrl(ev.target?.result as string ?? null);
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
              {/* Name */}
              <div className="ch-form-group">
                <label className="ch-label">Name <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="ch-input" value={editForm.name} onChange={(e) => setEditForm(f => f ? { ...f, name: e.target.value } : f)} />
              </div>
              {/* Age + Gender */}
              <div className="ch-form-row">
                <div className="ch-form-group">
                  <label className="ch-label">Age</label>
                  <input className="ch-input" type="number" value={editForm.age} onChange={(e) => setEditForm(f => f ? { ...f, age: parseInt(e.target.value) || 0 } : f)} />
                </div>
                <div className="ch-form-group">
                  <label className="ch-label">Gender</label>
                  <select className="ch-select" value={editForm.gender} onChange={(e) => setEditForm(f => f ? { ...f, gender: e.target.value as Character["gender"] } : f)}>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              {/* Role */}
              <div className="ch-form-group">
                <label className="ch-label">Role</label>
                <select className="ch-select" value={editForm.role} onChange={(e) => setEditForm(f => f ? { ...f, role: e.target.value as Character["role"] } : f)}>
                  <option value="hero">Hero</option>
                  <option value="villain">Villain</option>
                  <option value="supporting">Supporting</option>
                  <option value="narrator">Narrator</option>
                  <option value="other">Other</option>
                </select>
              </div>
              {/* Appearance */}
              <div className="ch-form-group">
                <label className="ch-label">Appearance</label>
                <input className="ch-input" value={editForm.appearance ?? ""} onChange={(e) => setEditForm(f => f ? { ...f, appearance: e.target.value } : f)} />
              </div>
              {/* Clothing */}
              <div className="ch-form-group">
                <label className="ch-label">Clothing</label>
                <input className="ch-input" value={editForm.clothing ?? ""} onChange={(e) => setEditForm(f => f ? { ...f, clothing: e.target.value } : f)} />
              </div>
              {/* Personality */}
              <div className="ch-form-group">
                <label className="ch-label">Personality</label>
                <textarea className="ch-textarea" value={editForm.personality ?? ""} onChange={(e) => setEditForm(f => f ? { ...f, personality: e.target.value } : f)} />
              </div>
              {/* Emotional style */}
              <div className="ch-form-group">
                <label className="ch-label">Emotional Style</label>
                <input className="ch-input" value={editForm.emotionalStyle ?? ""} onChange={(e) => setEditForm(f => f ? { ...f, emotionalStyle: e.target.value } : f)} />
              </div>
            </div>
            <div className="ch-modal-footer">
              <button className="ch-btn ch-btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditOpen(false)}>Cancel</button>
              <button className="ch-btn ch-btn-primary" style={{ flex: 2, justifyContent: "center" }} disabled={!editForm.name.trim()} onClick={handleSaveEdit}>
                <Check size={14} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          ASSIGN VOICE MODAL
      ══════════════════════════════════════════ */}
      {voiceOpen && voiceTarget && (
        <div className="ch-modal-overlay" onClick={(e) => e.target === e.currentTarget && setVoiceOpen(false)}>
          <div className="ch-modal" style={{ maxWidth: 480 }}>
            <div className="ch-modal-header" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "16px 16px 0 0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Mic2 size={16} color="#fff" />
                </div>
                <div>
                  <p className="ch-modal-title">Assign Voice — {voiceTarget.name}</p>
                  <p style={{ fontSize: 11, color: "var(--muted)", margin: 0 }}>Choose voice parameters for this character</p>
                </div>
              </div>
              <button className="ch-close-btn" onClick={() => setVoiceOpen(false)}><X size={15} /></button>
            </div>
            <div className="ch-modal-body" style={{ gap: 14 }}>
              {/* Avatar preview */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0" }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: avatarGradient(voiceTarget.id), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#fff", flexShrink: 0, overflow: "hidden" }}>
                  {voiceTarget.imageUrl ? <img src={voiceTarget.imageUrl} alt={voiceTarget.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials(voiceTarget.name)}
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 2 }}>{voiceTarget.name}</p>
                  <p style={{ fontSize: 12, color: "var(--muted)" }}>{voiceTarget.role} · Age {voiceTarget.age}</p>
                </div>
              </div>
              {/* Voice controls */}
              {[
                { label: "Voice Style",  val: voiceStyle,     set: setVoiceStyle,     opts: ["Neutral","Heroic","Warm","Mysterious","Comedic","Villainous","Childlike","Elder"] },
                { label: "Accent",       val: voiceAccent,    set: setVoiceAccent,    opts: ["American","British","Australian","Irish","Nigerian English","Southern US","Neutral"] },
                { label: "Emotion",      val: voiceEmotion,   set: setVoiceEmotion,   opts: ["Calm","Intense","Playful","Sad","Determined","Fearful","Loving"] },
                { label: "Transform",    val: voiceTransform, set: setVoiceTransform, opts: ["None","Male→Female","Young→Old","Heroic","Robotic"] },
              ].map(({ label, val, set, opts }) => (
                <div key={label} className="ch-form-group">
                  <label className="ch-label">{label}</label>
                  <select className="ch-select" value={val} onChange={(e) => set(e.target.value)}>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              {/* Sample preview line */}
              <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 14px" }}>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#a855f7", marginBottom: 6 }}>Sample line preview</p>
                <p style={{ fontSize: 13, color: "var(--muted)", fontStyle: "italic", lineHeight: 1.6 }}>
                  &ldquo;{voiceTarget.name} speaks with {voiceEmotion.toLowerCase()} energy and {voiceAccent} delivery. Voice style: {voiceStyle}.&rdquo;
                </p>
              </div>
            </div>
            <div className="ch-modal-footer">
              <button className="ch-btn ch-btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setVoiceOpen(false)}>Cancel</button>
              <button className="ch-btn ch-btn-primary" style={{ flex: 2, justifyContent: "center", background: "linear-gradient(135deg,#a855f7,#ec4899)" }} onClick={handleSaveVoice}>
                <Mic2 size={14} /> Assign Voice Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Voice assigned toast */}
      {voiceSaved && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#a855f7", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(168,85,247,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <Check size={14} /> Voice profile assigned to {voiceTarget?.name}!
        </div>
      )}
    </>
  );
}

/* ═══════════════════════ Sub-components ════════════════════════ */

function CharacterCard({
  character,
  onClick,
}: {
  character: Character;
  onClick: () => void;
}) {
  return (
    <div className="ch-card" onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
    >
      {/* role stripe */}
      <div
        className="ch-card-stripe"
        style={{ background: roleColor(character.role) }}
      />

      <div className="ch-card-body">
        {/* top: avatar + name */}
        <div className="ch-card-top">
          <div
            className="ch-avatar"
            style={
              character.imageUrl
                ? {}
                : { background: avatarGradient(character.id) }
            }
          >
            {character.imageUrl ? (
              <img src={character.imageUrl} alt={character.name} />
            ) : (
              initials(character.name)
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="ch-name">{character.name}</p>
            <span
              className="ch-role-badge"
              style={{
                color: roleColor(character.role),
                background: roleBg(character.role),
              }}
            >
              {character.role}
            </span>
          </div>
        </div>

        {/* age + gender */}
        <p className="ch-meta">
          {character.age} yrs · {character.gender}
        </p>

        {/* personality */}
        <p className="ch-personality">{character.personality}</p>

        {/* abilities */}
        {character.specialAbilities && (
          <div className="ch-abilities">
            <Zap size={13} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{character.specialAbilities}</span>
          </div>
        )}
      </div>

      <div className="ch-card-footer">
        {character.consistencyId ? (
          <span className="ch-consistency-chip">{character.consistencyId}</span>
        ) : (
          <span />
        )}
        <button className="ch-view-btn">
          View Profile <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

function PanelField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="ch-field">
      <p className="ch-field-label">
        {icon} {label}
      </p>
      <p className="ch-field-value">{value}</p>
    </div>
  );
}
