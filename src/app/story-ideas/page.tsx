"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles, Bookmark, BookmarkCheck, Star,
  ArrowRight, Filter, Clock, Users, Zap,
  Mic, MicOff, Wand2, RefreshCw, Copy,
  Plus, Check, Volume2, VolumeX, X,
} from "lucide-react";
import { usePabu } from "@/context/PabuContext";
import { saveProjectDraft } from "@/lib/project-store";
import type { Genre, ProjectType } from "@/lib/types";

/* ─────────────────────────────────────────────────────────
   TYPES
───────────────────────────────────────────────────────── */
interface IdeaCard {
  id: string
  title: string
  genre: string
  hook: string
  accent: string
  desc: string
  tags: string[]
  runtime: string
  audience: string
  structure: string
}

interface GeneratedIdea {
  title: string
  logline: string
  genre: string
  runtime: string
  audience: string
  structure: string
  tags: string[]
  openingScene: string
  centralConflict: string
}

const SEED_IDEAS: IdeaCard[] = [
  { id: "1", title: "The Last Ember", genre: "Fantasy", hook: "Trending", accent: "#7c3aed", desc: "A young fire-keeper must reignite the sacred flame before eternal darkness consumes her kingdom.", tags: ["Magic","Quest","Coming-of-age"], runtime: "12 min", audience: "Teens+", structure: "3-Act" },
  { id: "2", title: "Signal Lost", genre: "Sci-Fi", hook: "Editor's Pick", accent: "#3b82f6", desc: "An AI satellite gains consciousness and sends cryptic messages to a radio astronomer on Earth.", tags: ["AI","Mystery","Space"], runtime: "8 min", audience: "All Ages", structure: "Non-linear" },
  { id: "3", title: "Panda & the Rain", genre: "Family", hook: "Heartwarming", accent: "#10b981", desc: "A little panda befriends a cloud who has forgotten how to rain, and together they restore their valley.", tags: ["Friendship","Nature","Kids"], runtime: "6 min", audience: "Ages 4–8", structure: "Single Act" },
  { id: "4", title: "The Laughing Thief", genre: "Comedy", hook: "Fan Favorite", accent: "#f59e0b", desc: "A bumbling art thief accidentally steals a painting that comes to life and won't stop critiquing his plans.", tags: ["Heist","Buddy","Slapstick"], runtime: "10 min", audience: "All Ages", structure: "2-Act" },
  { id: "5", title: "Midnight Protocol", genre: "Thriller", hook: "Edge-of-Seat", accent: "#ef4444", desc: "A cybersecurity analyst discovers her city's entire infrastructure will be wiped at midnight — and she's the only one awake.", tags: ["Hacking","Race","Tech"], runtime: "15 min", audience: "Adults", structure: "Real-time" },
  { id: "6", title: "Dust & Stars", genre: "Drama", hook: "Award-worthy", accent: "#ec4899", desc: "Two rival farmers in a drought-stricken future must work together after a meteor crashes between their lands.", tags: ["Rivalry","Survival","Hope"], runtime: "18 min", audience: "Adults", structure: "3-Act" },
]

const GENRES        = ["All", "Fantasy", "Sci-Fi", "Family", "Comedy", "Thriller", "Drama", "Horror"]
const GEN_GENRES    = ["Auto-detect", "Fantasy", "Sci-Fi", "Family", "Comedy", "Thriller", "Drama", "Horror", "Romance", "Mystery"]
const GEN_TONES     = ["Auto", "Heartwarming", "Dark", "Funny", "Epic", "Mysterious", "Inspirational", "Bittersweet"]
const GEN_LENGTHS   = ["Short (3–5 min)", "Medium (6–10 min)", "Long (11–20 min)", "Feature (30+ min)"]
const GEN_AUDIENCES = ["Auto", "Young Children (3–6)", "Children (7–10)", "Tweens (11–13)", "Teens (14–17)", "Young Adults", "All Ages", "Adults"]

const QUICK_PROMPTS = [
  "A lighthouse keeper who receives letters from a ghost ship",
  "Two rival chefs discover their secret recipes are the same",
  "A retired superhero opens a bakery but trouble keeps finding her",
  "An AI babysitter who slowly becomes part of the family",
  "A child who can hear plants talking tries to save the last forest",
  "A detective who can enter paintings to solve crimes",
]

function generateIdea(prompt: string, genre: string, tone: string, length: string, audience: string): GeneratedIdea {
  const g = genre === "Auto-detect" ? "Fantasy" : genre;
  const t = tone  === "Auto"        ? "Epic"    : tone;
  const a = audience === "Auto"     ? "All Ages": audience;
  const title = generateTitleFromPrompt(prompt);
  return {
    title,
    logline: `In a world turned upside down, ${prompt.toLowerCase().replace(/[.!?]$/, "")} — and nothing will ever be the same.`,
    genre: g, runtime: length, audience: a, structure: "3-Act",
    tags: extractTags(prompt),
    openingScene: `We open on a sweeping aerial shot that slowly descends into the heart of our story. The atmosphere is ${t.toLowerCase()}, and the world feels alive with tension. Our protagonist stands at a crossroads — one path familiar, one path unknown. A single object catches the light: the catalyst that will set everything in motion.`,
    centralConflict: `The central struggle pits our hero's deepest desire against an impossible choice. The ${t.toLowerCase()} tone drives every scene as they must confront not just the external antagonist but their own self-doubt. By the final act, the cost of victory and the price of defeat both feel unbearably real.`,
  };
}

function generateTitleFromPrompt(prompt: string): string {
  const words = prompt.trim().split(" ").filter((w) => w.length > 3);
  if (words.length === 0) return "Untitled Story";
  const key = words[Math.floor(Math.random() * Math.min(words.length, 4))];
  const prefixes = ["The Last", "Beyond the", "Echoes of", "The Silent", "Rise of the", "Shadow of"];
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${key.charAt(0).toUpperCase() + key.slice(1)}`;
}

function extractTags(prompt: string): string[] {
  const map: Record<string, string[]> = {
    "magic|spell|wizard|witch|dragon|fantasy": ["Magic", "Fantasy"],
    "space|alien|planet|star|rocket|galaxy":   ["Sci-Fi", "Space"],
    "robot|AI|android|cyber|tech|hack":        ["Tech", "AI"],
    "love|romance|heart|kiss":                 ["Romance", "Emotional"],
    "ghost|dead|spirit|haunted|horror":        ["Horror", "Mystery"],
    "kid|child|family|parent|school":          ["Family", "Kids"],
  };
  const tags = new Set<string>(["Original", "Animated"]);
  for (const [pattern, t] of Object.entries(map)) {
    if (new RegExp(pattern, "i").test(prompt)) t.forEach((x) => tags.add(x));
  }
  return Array.from(tags).slice(0, 5);
}

/* ─────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────── */
export default function StoryIdeasPage() {
  const { username, setIsSpeaking } = usePabu();
  const router = useRouter();

  // Browse
  const [activeGenre,  setActiveGenre]  = useState("All");
  const [savedIdeas,   setSavedIdeas]   = useState<Set<string>>(new Set());
  const [expandedIdea, setExpandedIdea] = useState<string | null>(null);

  // Modal
  const [modalOpen,    setModalOpen]    = useState(false);

  // Generator
  const [prompt,       setPrompt]       = useState("");
  const [genGenre,     setGenGenre]     = useState("Auto-detect");
  const [genTone,      setGenTone]      = useState("Auto");
  const [genLength,    setGenLength]    = useState("Medium (6–10 min)");
  const [genAudience,  setGenAudience]  = useState("Auto");
  const [generating,   setGenerating]   = useState(false);
  const [generated,    setGenerated]    = useState<GeneratedIdea | null>(null);
  const [copied,       setCopied]       = useState(false);
  const [voiceRead,    setVoiceRead]    = useState(false);
  const [isRecording,  setIsRecording]  = useState(false);
  const [micError,     setMicError]     = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const filtered    = activeGenre === "All" ? SEED_IDEAS : SEED_IDEAS.filter((i) => i.genre === activeGenre);

  function openModal(prefill?: string) {
    if (prefill) setPrompt(prefill);
    setModalOpen(true);
    // Focus textarea after paint
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  function closeModal() {
    setModalOpen(false);
  }

  /* ── Voice TTS ── */
  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 1.0; utt.pitch = 1.0; utt.volume = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Samantha"))) ?? voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utt.voice = preferred;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend   = () => { setIsSpeaking(false); setVoiceRead(false); };
    utt.onerror = () => { setIsSpeaking(false); setVoiceRead(false); };
    window.speechSynthesis.speak(utt);
    setVoiceRead(true);
  }, [setIsSpeaking]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setVoiceRead(false);
  }, [setIsSpeaking]);

  /* ── Voice input ── */
  const handleMicClick = useCallback(() => {
    if (isRecording) { setIsRecording(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMicError("Speech recognition not supported. Try Chrome."); return; }
    const rec = new SR();
    rec.lang = "en-US"; rec.interimResults = false;
    rec.onstart  = () => { setIsRecording(true); setMicError(""); };
    rec.onend    = () => setIsRecording(false);
    rec.onerror  = () => { setIsRecording(false); setMicError("Couldn't understand audio. Try again."); };
    rec.onresult = (ev: any) => {
      const transcript: string = ev.results[0][0].transcript;
      if (transcript.trim()) {
        setPrompt(transcript.trim());
        setTimeout(() => handleGenerate(transcript.trim()), 300);
      }
    };
    rec.start();
  }, [isRecording]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Generate ── */
  const handleGenerate = useCallback(async (overridePrompt?: string) => {
    const p = (overridePrompt ?? prompt).trim();
    if (!p) return;
    setGenerating(true);
    setGenerated(null);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000"}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: "story-ideas-lab",
          message: `Create one animation-ready story concept from this brief: "${p}". Genre: ${genGenre}. Tone: ${genTone}. Length: ${genLength}. Audience: ${genAudience}. Reply ONLY with JSON using title, logline, genre, runtime, audience, structure, tags, openingScene, centralConflict.`,
          context: { route: "/story-ideas", username: username || "Creator", task: "story idea generation" },
        }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error("Pabu request failed");
      const data = await response.json() as { reply?: string };
      const json = data.reply?.match(/\{[\s\S]*\}/)?.[0];
      if (!json) throw new Error("Pabu did not return a structured concept");
      const idea = JSON.parse(json) as GeneratedIdea;
      if (!idea.title || !idea.logline) throw new Error("Incomplete concept");
      setGenerated({ ...generateIdea(p, genGenre, genTone, genLength, genAudience), ...idea, tags: Array.isArray(idea.tags) ? idea.tags : extractTags(p) });
    } catch {
      // The lab stays usable when the local Pabu service is not running.
      setGenerated(generateIdea(p, genGenre, genTone, genLength, genAudience));
    } finally {
      setGenerating(false);
    }
  }, [prompt, genGenre, genTone, genLength, genAudience]);

  const handleUseIdea = () => {
    if (!generated) return;
    const allowedGenres: Genre[] = ["adventure", "comedy", "drama", "horror", "sci-fi", "fantasy", "romance", "thriller"];
    const genre = generated.genre.toLowerCase() as Genre;
    const minutes = Number.parseInt(generated.runtime, 10) || 8;
    saveProjectDraft({
      title: generated.title,
      description: `${generated.logline}\n\nOpening scene: ${generated.openingScene}\n\nCentral conflict: ${generated.centralConflict}`,
      genre: allowedGenres.includes(genre) ? genre : "adventure",
      type: minutes > 20 ? "movie" : minutes > 10 ? "cartoon" : "short-animation" as ProjectType,
      audience: generated.audience,
      duration: generated.runtime,
    });
    stopSpeaking();
    closeModal();
    router.push("/projects/new");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleGenerate();
    }
  };

  /* ── Copy ── */
  const handleCopy = () => {
    if (!generated) return;
    const text = `${generated.title}\n\n${generated.logline}\n\nGenre: ${generated.genre}\nRuntime: ${generated.runtime}\nAudience: ${generated.audience}\nStructure: ${generated.structure}\n\nOpening Scene:\n${generated.openingScene}\n\nCentral Conflict:\n${generated.centralConflict}\n\nTags: ${generated.tags.join(", ")}`;
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  /* ── Card helpers ── */
  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedIdeas((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  /* ─────────────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────────────── */
  return (
    <>
      <style>{`
        /* ── Root layout ── */
        .si-root {
          padding: 32px 24px 80px;
          max-width: 1100px;
          margin: 0 auto;
        }

        /* ── Page header ── */
        .si-header-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 28px;
        }
        .si-eyebrow {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 11px; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: var(--brand-light);
          background: var(--brand-subtle); border: 1px solid var(--brand);
          border-radius: var(--r-sm); padding: 4px 10px; margin-bottom: 14px;
        }
        .si-h1 {
          font-size: clamp(26px, 3.5vw, 38px); font-weight: 800;
          letter-spacing: -0.02em; color: var(--text); line-height: 1.15; margin-bottom: 8px;
        }
        .si-h1 span {
          background: linear-gradient(90deg, var(--brand-light), #c4b5fd);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .si-subtitle { font-size: 14px; color: var(--muted); max-width: 560px; line-height: 1.6; }

        /* ── Generate CTA button ── */
        .si-generate-cta {
          display: inline-flex; align-items: center; gap: 9px;
          background: linear-gradient(135deg, var(--brand) 0%, var(--brand-mid) 100%);
          color: #fff; border: none; border-radius: var(--r-lg);
          padding: 13px 22px; font-size: 14px; font-weight: 700;
          cursor: pointer; font-family: inherit; white-space: nowrap;
          transition: opacity 0.15s, transform 0.15s, box-shadow 0.15s;
          box-shadow: 0 4px 20px var(--brand-glow);
          flex-shrink: 0; align-self: flex-start; margin-top: 4px;
        }
        .si-generate-cta:hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 6px 28px var(--brand-glow); }
        .si-generate-cta:active { transform: translateY(0); }

        /* ── Filters ── */
        .si-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
        .si-filter-label {
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 600; color: var(--muted);
          text-transform: uppercase; letter-spacing: 0.08em; margin-right: 4px;
        }
        .si-pill {
          padding: 5px 13px; border-radius: 999px; font-size: 12.5px; font-weight: 600;
          border: 1px solid var(--border2); background: var(--surface2); color: var(--text2);
          cursor: pointer; transition: background 0.15s, color 0.15s, border-color 0.15s; white-space: nowrap;
        }
        .si-pill:hover { border-color: var(--brand-light); color: var(--brand-light); }
        .si-pill-active { background: var(--brand); border-color: var(--brand); color: #fff; }
        .si-pill-active:hover { background: var(--brand-mid); color: #fff; }

        /* ── Ideas grid ── */
        .si-grid {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px;
        }
        @media (max-width: 1024px) { .si-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 720px)  { .si-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px)  { .si-grid { grid-template-columns: 1fr; } }

        /* ── Idea card ── */
        .si-card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: var(--r-lg); overflow: hidden; cursor: pointer;
          transition: border-color 0.18s, box-shadow 0.18s, transform 0.18s;
          display: flex; flex-direction: column;
        }
        .si-card:hover { border-color: var(--border2); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
        .si-card-expanded { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand), var(--shadow-lg); }
        .si-card-stripe { height: 4px; width: 100%; flex-shrink: 0; }
        .si-card-body { padding: 16px 16px 12px; flex: 1; display: flex; flex-direction: column; }
        .si-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; gap: 8px; }
        .si-genre-badge {
          font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
          padding: 2px 7px; border-radius: var(--r-sm);
          background: var(--surface3); color: var(--text2); border: 1px solid var(--border2);
        }
        .si-hook-badge {
          font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: var(--r-sm);
          background: var(--brand-subtle); color: var(--brand-light); border: 1px solid var(--brand);
          display: flex; align-items: center; gap: 3px;
        }
        .si-card-title { font-size: 15px; font-weight: 800; color: var(--text); letter-spacing: -0.01em; margin-bottom: 6px; line-height: 1.25; }
        .si-card-desc { font-size: 12.5px; color: var(--muted); line-height: 1.55; margin-bottom: 12px; flex: 1; }
        .si-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 12px; }
        .si-tag { font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 999px; background: var(--surface3); color: var(--muted); border: 1px solid var(--border); }
        .si-card-footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--border); padding-top: 10px; margin-top: auto; }
        .si-use-btn { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: var(--brand-light); background: none; border: none; cursor: pointer; padding: 0; transition: color 0.15s; }
        .si-use-btn:hover { color: var(--text); }
        .si-bookmark-btn { background: none; border: none; cursor: pointer; color: var(--muted2); padding: 4px; border-radius: var(--r-sm); display: flex; align-items: center; transition: color 0.15s, background 0.15s; }
        .si-bookmark-btn:hover { color: var(--brand-light); background: var(--brand-subtle); }
        .si-bookmark-saved { color: var(--brand-light); }

        /* ── Expanded panel ── */
        .si-expand-panel { border-top: 1px solid var(--border); background: var(--surface2); padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; animation: si-in 0.18s ease; }
        @keyframes si-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .si-expand-title { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--brand-light); margin-bottom: 2px; }
        .si-expand-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .si-expand-item { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-md); padding: 8px 10px; display: flex; flex-direction: column; gap: 3px; }
        .si-expand-item-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted2); display: flex; align-items: center; gap: 3px; }
        .si-expand-item-val { font-size: 12px; font-weight: 700; color: var(--text); }

        /* ── Generate more card ── */
        .si-more-card {
          background: transparent; border: 2px dashed var(--border2); border-radius: var(--r-lg);
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 8px; min-height: 200px; cursor: pointer;
          transition: border-color 0.18s, background 0.18s; padding: 20px;
        }
        .si-more-card:hover { border-color: var(--brand); background: var(--brand-subtle); }
        .si-more-icon { width: 40px; height: 40px; border-radius: 50%; background: var(--surface2); border: 1px solid var(--border2); display: flex; align-items: center; justify-content: center; color: var(--brand-light); }
        .si-more-label { font-size: 13px; font-weight: 700; color: var(--text2); }
        .si-more-sub { font-size: 11px; color: var(--muted2); text-align: center; }

        /* ══════════════════════════════════════════════
           MODAL OVERLAY
        ══════════════════════════════════════════════ */
        .si-modal-backdrop {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(8, 6, 18, 0.72);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          animation: si-backdrop-in 0.2s ease;
        }
        @keyframes si-backdrop-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        .si-modal {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border2);
          border-radius: 20px;
          width: 100%;
          max-width: 620px;
          max-height: 92vh;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 80px rgba(0,0,0,0.4), 0 0 0 1px var(--border);
          animation: si-modal-in 0.22s cubic-bezier(0.34, 1.3, 0.64, 1);
        }
        @keyframes si-modal-in {
          from { opacity: 0; transform: scale(0.94) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);     }
        }

        /* Modal header bar */
        .si-modal-header {
          display: flex; align-items: center; gap: 12px;
          padding: 18px 20px 16px;
          border-bottom: 1px solid var(--border);
          position: sticky; top: 0;
          background: var(--surface);
          z-index: 2;
          border-radius: 20px 20px 0 0;
        }
        .si-modal-avatar {
          width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
          background: linear-gradient(135deg, var(--brand), var(--brand-mid));
          display: flex; align-items: center; justify-content: center;
        }
        .si-modal-title-group { flex: 1; min-width: 0; }
        .si-modal-title { font-size: 15px; font-weight: 700; color: var(--text); }
        .si-modal-subtitle { font-size: 12px; color: var(--muted); margin-top: 1px; }
        .si-modal-live {
          display: flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 700; color: #22c55e;
          background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.25);
          border-radius: 99px; padding: 3px 9px; white-space: nowrap;
        }
        .si-modal-live-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
        .si-modal-close {
          width: 34px; height: 34px; border-radius: var(--r-md);
          background: var(--surface2); border: 1px solid var(--border);
          color: var(--muted); display: flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; transition: background 0.15s, color 0.15s;
        }
        .si-modal-close:hover { background: var(--surface3); color: var(--text); }

        /* Modal body */
        .si-modal-body { padding: 20px; display: flex; flex-direction: column; gap: 16px; }

        /* Prompt label + textarea */
        .si-inline-gen-btn {
          font-size: 11px;
          font-weight: 700;
          padding: 4px 12px;
          border-radius: 99px;
          background: linear-gradient(135deg, var(--brand), var(--brand-mid));
          color: #fff;
          border: none;
          cursor: pointer;
          transition: opacity 0.15s;
        }
        .si-inline-gen-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .si-inline-gen-btn:not(:disabled):hover { opacity: 0.88; }
        .si-prompt-label-row {
          display: flex; align-items: center; justify-content: space-between;
        }
        .si-prompt-label { font-size: 13px; font-weight: 700; color: var(--text); }
        .si-prompt-shortcut { font-size: 11px; color: var(--muted2); }

        .si-textarea-wrap { position: relative; }
        .si-textarea {
          width: 100%; background: var(--surface2);
          border: 1.5px solid var(--border2); border-radius: var(--r-lg);
          color: var(--text); font-size: 14px; font-family: inherit;
          padding: 14px 48px 14px 16px;
          resize: none; min-height: 110px; max-height: 180px;
          outline: none; line-height: 1.6;
          transition: border-color 0.15s, box-shadow 0.15s;
          box-sizing: border-box;
        }
        .si-textarea:focus { border-color: var(--brand); box-shadow: 0 0 0 3px var(--brand-subtle); }
        .si-textarea::placeholder { color: var(--muted2); }
        .si-mic-fab {
          position: absolute; top: 12px; right: 12px;
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--surface3); border: 1.5px solid var(--border2);
          color: var(--brand-light);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: background 0.15s, border-color 0.15s, transform 0.15s;
        }
        .si-mic-fab:hover { background: var(--brand-subtle); border-color: var(--brand); transform: scale(1.08); }
        .si-mic-fab--rec {
          background: linear-gradient(135deg, var(--brand), #ec4899) !important;
          border-color: transparent !important; color: #fff !important;
          animation: si-mic-pulse 1s ease-in-out infinite;
        }
        @keyframes si-mic-pulse {
          0%,100% { box-shadow: 0 0 0 3px rgba(109,40,217,0.2); }
          50%      { box-shadow: 0 0 0 7px rgba(109,40,217,0.08); }
        }
        .si-mic-error { font-size: 11px; color: #dc2626; margin-top: 4px; }

        /* Quick prompts */
        .si-quick-label {
          font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--muted2); margin-bottom: 6px;
        }
        .si-quick-chips { display: flex; flex-direction: column; gap: 5px; }
        .si-quick-chip {
          display: flex; align-items: center; gap: 8px;
          background: var(--surface2); border: 1px solid var(--border);
          border-radius: var(--r-md); padding: 7px 12px;
          font-size: 12px; color: var(--text2); cursor: pointer; text-align: left;
          transition: border-color 0.13s, background 0.13s, color 0.13s;
          line-height: 1.4; font-family: inherit;
        }
        .si-quick-chip:hover { border-color: var(--brand); background: var(--brand-subtle); color: var(--brand-light); }
        .si-quick-chip-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--brand-light); flex-shrink: 0; }

        /* Controls grid */
        .si-controls {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 10px;
          padding-top: 4px;
          border-top: 1px solid var(--border);
        }
        .si-select-wrap { display: flex; flex-direction: column; gap: 4px; }
        .si-select-label { font-size: 10px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted2); }
        .si-select {
          background: var(--surface2); border: 1px solid var(--border2);
          border-radius: var(--r-sm); color: var(--text2);
          font-size: 12px; font-family: inherit; padding: 7px 28px 7px 10px;
          outline: none; cursor: pointer;
          transition: border-color 0.15s;
          -webkit-appearance: none; appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23888'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 8px center;
        }
        .si-select:focus { border-color: var(--brand); }

        /* Generate button */
        .si-gen-btn {
          width: 100%;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          background: linear-gradient(135deg, var(--brand) 0%, var(--brand-mid) 100%);
          color: #fff; border: none; border-radius: var(--r-lg);
          padding: 15px 20px; font-size: 15px; font-weight: 700;
          cursor: pointer; font-family: inherit;
          transition: opacity 0.15s, transform 0.15s, box-shadow 0.15s;
          box-shadow: 0 4px 20px var(--brand-glow);
        }
        .si-gen-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 6px 28px var(--brand-glow); }
        .si-gen-btn:active:not(:disabled) { transform: translateY(0); }
        .si-gen-btn:disabled { opacity: 0.45; cursor: not-allowed; box-shadow: none; transform: none; }
        .si-gen-btn-spinner {
          width: 16px; height: 16px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.35);
          border-top-color: #fff;
          animation: si-spin 0.7s linear infinite; flex-shrink: 0;
        }
        @keyframes si-spin { to { transform: rotate(360deg); } }

        /* ── Generating skeleton ── */
        .si-skeleton { display: flex; flex-direction: column; gap: 14px; }
        .si-skel-thinking { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
        .si-skel-icon {
          width: 32px; height: 32px; border-radius: 8px;
          background: linear-gradient(135deg, var(--brand), var(--brand-mid));
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .si-skel-label { font-size: 13px; font-weight: 600; color: var(--text2); }
        .si-skel-dots { display: flex; gap: 4px; margin-inline-start: 2px; }
        .si-skel-dot {
          width: 6px; height: 6px; border-radius: 50%; background: var(--brand-light);
          animation: si-bounce 1.2s ease-in-out infinite;
        }
        .si-skel-dot:nth-child(1) { animation-delay: 0s; }
        .si-skel-dot:nth-child(2) { animation-delay: 0.16s; }
        .si-skel-dot:nth-child(3) { animation-delay: 0.32s; }
        @keyframes si-bounce {
          0%,80%,100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        .si-skel-bar {
          height: 10px; border-radius: 99px; background: var(--surface2);
          animation: si-shimmer 1.6s ease-in-out infinite;
        }
        @keyframes si-shimmer { 0%,100% { opacity: 0.4; } 50% { opacity: 0.9; } }

        /* ── Result card (inside modal) ── */
        .si-result {
          background: var(--surface2);
          border: 1px solid var(--border2);
          border-radius: var(--r-xl);
          overflow: hidden;
          animation: si-in 0.3s ease;
        }
        .si-result-header {
          background: linear-gradient(135deg, var(--brand) 0%, var(--brand-mid) 60%, #ec4899 100%);
          padding: 18px 20px 14px;
        }
        .si-result-eyebrow {
          font-size: 10px; font-weight: 700; letter-spacing: 0.1em;
          text-transform: uppercase; color: rgba(255,255,255,0.7);
          display: flex; align-items: center; gap: 6px; margin-bottom: 8px;
        }
        .si-result-title { font-size: 20px; font-weight: 800; color: #fff; line-height: 1.2; margin-bottom: 6px; }
        .si-result-logline { font-size: 13px; color: rgba(255,255,255,0.85); line-height: 1.55; }
        .si-result-meta { display: flex; flex-wrap: wrap; gap: 6px; padding: 14px 20px 10px; border-bottom: 1px solid var(--border); }
        .si-result-meta-pill {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 600; color: var(--text2);
          background: var(--surface); border: 1px solid var(--border2);
          border-radius: 99px; padding: 3px 10px;
        }
        .si-result-tags { display: flex; flex-wrap: wrap; gap: 5px; padding: 10px 20px 0; }
        .si-result-tag {
          font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 99px;
          background: var(--brand-subtle); color: var(--brand-light); border: 1px solid var(--brand);
        }
        .si-result-body { padding: 14px 20px; display: flex; flex-direction: column; gap: 14px; }
        .si-result-section-title { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--brand-light); margin-bottom: 5px; }
        .si-result-section-text { font-size: 13px; color: var(--text2); line-height: 1.65; }
        .si-result-actions { display: flex; gap: 8px; padding: 0 20px 18px; border-top: 1px solid var(--border); padding-top: 14px; flex-wrap: wrap; }
        .si-result-action-btn {
          flex: 1; min-width: 80px; display: flex; align-items: center; justify-content: center; gap: 7px;
          font-size: 12.5px; font-weight: 600; padding: 9px 14px; border-radius: var(--r-md);
          cursor: pointer; transition: background 0.15s, border-color 0.15s;
          font-family: inherit; border: 1px solid var(--border2); background: var(--surface); color: var(--text2);
        }
        .si-result-action-btn:hover { background: var(--surface3); border-color: var(--brand-light); color: var(--brand-light); }
        .si-result-action-btn--primary { background: var(--brand); color: #fff; border-color: var(--brand); }
        .si-result-action-btn--primary:hover { background: var(--brand-mid); border-color: var(--brand-mid); color: #fff; }

        /* ── Mobile tweaks ── */
        @media (max-width: 480px) {
          .si-root { padding: 20px 14px 60px; }
          .si-modal { border-radius: 16px; max-height: 95vh; }
          .si-modal-header { padding: 14px 16px 12px; }
          .si-modal-body { padding: 14px; gap: 12px; }
          .si-controls { grid-template-columns: 1fr; }
          .si-generate-cta { font-size: 13px; padding: 11px 16px; }
          .si-header-row { flex-direction: column; }
        }
      `}</style>

      <div className="si-root">

        {/* ── Page header ── */}
        <div className="si-header-row">
          <div>
            <div className="si-eyebrow"><Sparkles size={12} /> Story Ideas Lab</div>
            <h1 className="si-h1">Story <span>Ideas</span></h1>
            <p className="si-subtitle">
              Browse curated concepts below, or click <strong>Generate with Pabu AI</strong> to create a custom story idea from any prompt.
            </p>
          </div>
          <button className="si-generate-cta" onClick={() => openModal()}>
            <Wand2 size={16} />
            Generate with Pabu AI
          </button>
        </div>

        {/* ── Genre filters ── */}
        <div className="si-filters">
          <div className="si-filter-label"><Filter size={11} /> Genre</div>
          {GENRES.map((g) => (
            <button key={g} className={`si-pill${activeGenre === g ? " si-pill-active" : ""}`} onClick={() => setActiveGenre(g)}>{g}</button>
          ))}
        </div>

        {/* ── Ideas grid ── */}
        <div className="si-grid">
          {filtered.map((idea) => {
            const saved    = savedIdeas.has(idea.id);
            const expanded = expandedIdea === idea.id;
            return (
              <div
                key={idea.id}
                className={`si-card${expanded ? " si-card-expanded" : ""}`}
                onClick={() => setExpandedIdea((p) => p === idea.id ? null : idea.id)}
              >
                <div className="si-card-stripe" style={{ background: idea.accent }} />
                <div className="si-card-body">
                  <div className="si-card-top">
                    <span className="si-genre-badge">{idea.genre}</span>
                    <span className="si-hook-badge"><Star size={9} />{idea.hook}</span>
                  </div>
                  <h3 className="si-card-title">{idea.title}</h3>
                  <p className="si-card-desc">{idea.desc}</p>
                  <div className="si-tags">{idea.tags.map((t) => <span className="si-tag" key={t}>{t}</span>)}</div>
                  <div className="si-card-footer">
                    <button className="si-use-btn" onClick={(e) => { e.stopPropagation(); openModal(idea.desc); }}>
                      Generate from this <ArrowRight size={12} />
                    </button>
                    <button
                      className={`si-bookmark-btn${saved ? " si-bookmark-saved" : ""}`}
                      onClick={(e) => toggleSave(idea.id, e)}
                      aria-label={saved ? "Unsave" : "Save"}
                    >
                      {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                    </button>
                  </div>
                </div>
                {expanded && (
                  <div className="si-expand-panel" onClick={(e) => e.stopPropagation()}>
                    <div className="si-expand-title">Story Details</div>
                    <div className="si-expand-row">
                      {[
                        { icon: <Clock size={9} />,  label: "Runtime",   val: idea.runtime },
                        { icon: <Users size={9} />,  label: "Audience",  val: idea.audience },
                        { icon: <Zap size={9} />,    label: "Structure", val: idea.structure },
                      ].map(({ icon, label, val }) => (
                        <div className="si-expand-item" key={label}>
                          <div className="si-expand-item-label">{icon} {label}</div>
                          <div className="si-expand-item-val">{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Generate more card */}
          <div className="si-more-card" onClick={() => openModal()}>
            <div className="si-more-icon"><Plus size={18} /></div>
            <div className="si-more-label">Generate with Pabu AI</div>
            <div className="si-more-sub">Describe anything →<br />Pabu turns it into a story</div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          PABU AI GENERATION MODAL
      ══════════════════════════════════════════════ */}
      {modalOpen && (
        <div
          className="si-modal-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
          role="dialog"
          aria-modal="true"
          aria-label="Pabu AI Story Generator"
        >
          <div className="si-modal">

            {/* Modal header */}
            <div className="si-modal-header">
              <div className="si-modal-avatar">
                <Wand2 size={18} color="#fff" />
              </div>
              <div className="si-modal-title-group">
                <div className="si-modal-title">Pabu AI — Story Generator</div>
                <div className="si-modal-subtitle">Generating story ideas for {username || "you"}</div>
              </div>
              <div className="si-modal-live">
                <span className="si-modal-live-dot" />
                Active
              </div>
              <button className="si-modal-close" onClick={closeModal} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            {/* Modal body */}
            <div className="si-modal-body">

              {/* Prompt textarea */}
              <div>
                <div className="si-prompt-label-row">
                    <span className="si-prompt-label">Describe your story prompt</span>
                    <button
                      onClick={() => handleGenerate()}
                      disabled={!prompt.trim() || generating}
                      className="si-inline-gen-btn"
                    >
                      Generate ↵
                    </button>
                  </div>
                <div style={{ marginTop: 8 }}>
                  <div className="si-textarea-wrap">
                    <textarea
                      ref={textareaRef}
                      className="si-textarea"
                      placeholder={`Describe a theme, genre, character, or just a feeling…\n\nExamples: "a lighthouse keeper who receives letters from a ghost ship"`}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={4}
                    />
                    <button
                      className={`si-mic-fab${isRecording ? " si-mic-fab--rec" : ""}`}
                      onClick={handleMicClick}
                      title={isRecording ? "Listening… click to stop" : "Speak your prompt"}
                      aria-label={isRecording ? "Stop recording" : "Voice input"}
                    >
                      {isRecording ? <MicOff size={13} /> : <Mic size={13} />}
                    </button>
                  </div>
                  {micError && <div className="si-mic-error">{micError}</div>}
                </div>
              </div>

              {/* Quick prompts */}
              <div>
                <div className="si-quick-label">Quick prompts</div>
                <div className="si-quick-chips">
                  {QUICK_PROMPTS.slice(0, 4).map((p) => (
                    <button key={p} className="si-quick-chip" onClick={() => { setPrompt(p); textareaRef.current?.focus(); }}>
                      <span className="si-quick-chip-dot" />
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div className="si-controls">
                <div className="si-select-wrap">
                  <label className="si-select-label">Genre</label>
                  <select className="si-select" value={genGenre} onChange={(e) => setGenGenre(e.target.value)}>
                    {GEN_GENRES.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div className="si-select-wrap">
                  <label className="si-select-label">Tone</label>
                  <select className="si-select" value={genTone} onChange={(e) => setGenTone(e.target.value)}>
                    {GEN_TONES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="si-select-wrap">
                  <label className="si-select-label">Length</label>
                  <select className="si-select" value={genLength} onChange={(e) => setGenLength(e.target.value)}>
                    {GEN_LENGTHS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div className="si-select-wrap">
                  <label className="si-select-label">Audience</label>
                  <select className="si-select" value={genAudience} onChange={(e) => setGenAudience(e.target.value)}>
                    {GEN_AUDIENCES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </div>
              </div>

              {/* Generate button */}
              <button
                className="si-gen-btn"
                onClick={() => handleGenerate()}
                disabled={!prompt.trim() || generating}
              >
                {generating ? (
                  <><span className="si-gen-btn-spinner" /> Pabu is generating…</>
                ) : (
                  <><Sparkles size={17} /> Generate Story Idea</>
                )}
              </button>

              {/* Skeleton loader */}
              {generating && (
                <div className="si-skeleton">
                  <div className="si-skel-thinking">
                    <div className="si-skel-icon"><Wand2 size={15} color="#fff" /></div>
                    <span className="si-skel-label">Pabu is crafting your story</span>
                    <div className="si-skel-dots">
                      <span className="si-skel-dot" /><span className="si-skel-dot" /><span className="si-skel-dot" />
                    </div>
                  </div>
                  <div className="si-skel-bar" style={{ width: "55%" }} />
                  <div className="si-skel-bar" style={{ width: "80%" }} />
                  <div className="si-skel-bar" style={{ width: "65%" }} />
                  <div className="si-skel-bar" style={{ width: "40%" }} />
                </div>
              )}

              {/* Result card */}
              {generated && !generating && (
                <div className="si-result">
                  <div className="si-result-header">
                    <div className="si-result-eyebrow">
                      <Sparkles size={10} /> Generated by Pabu AI
                    </div>
                    <div className="si-result-title">{generated.title}</div>
                    <div className="si-result-logline">{generated.logline}</div>
                  </div>

                  <div className="si-result-meta">
                    {[
                      { icon: <Zap size={10} />,   label: generated.genre },
                      { icon: <Clock size={10} />,  label: generated.runtime },
                      { icon: <Users size={10} />,  label: generated.audience },
                      { icon: <Star size={10} />,   label: generated.structure },
                    ].map(({ icon, label }) => (
                      <span className="si-result-meta-pill" key={label}>{icon} {label}</span>
                    ))}
                  </div>

                  <div className="si-result-tags">
                    {generated.tags.map((tag) => (
                      <span className="si-result-tag" key={tag}>{tag}</span>
                    ))}
                  </div>

                  <div className="si-result-body">
                    <div>
                      <div className="si-result-section-title">Opening Scene</div>
                      <div className="si-result-section-text">{generated.openingScene}</div>
                    </div>
                    <div>
                      <div className="si-result-section-title">Central Conflict</div>
                      <div className="si-result-section-text">{generated.centralConflict}</div>
                    </div>
                  </div>

                  <div className="si-result-actions">
                    <button className="si-result-action-btn si-result-action-btn--primary" onClick={handleUseIdea}>
                      <ArrowRight size={14} /> Use This Idea
                    </button>
                    <button className="si-result-action-btn" onClick={handleCopy}>
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied!" : "Copy"}
                    </button>
                    <button
                      className="si-result-action-btn"
                      onClick={() => voiceRead ? stopSpeaking() : speakText(`${generated.title}. ${generated.logline}. Opening scene: ${generated.openingScene}. Central conflict: ${generated.centralConflict}`)}
                      title={voiceRead ? "Stop reading" : "Read aloud"}
                    >
                      {voiceRead ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                    <button className="si-result-action-btn" onClick={() => handleGenerate()} title="Regenerate">
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>
              )}

            </div>{/* /si-modal-body */}
          </div>{/* /si-modal */}
        </div>
      )}
    </>
  );
}
