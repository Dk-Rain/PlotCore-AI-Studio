"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  Mic,
  Settings,
  Plus,
  Play,
  Pause,
  Lock,
  ChevronDown,
  ChevronUp,
  Users,
  Layers,
  BarChart2,
  Film,
  CheckCircle2,
  ArrowRight,
  Wand2,
  Sparkles,
  MicOff,
  Copy,
  Check,
  RefreshCw,
  X,
} from "lucide-react";
import { mockCharacters } from "@/lib/mock-data";
import { readVoices, saveVoice, readUserCharacters } from "@/lib/studio-store";
import { markActiveProjectStep } from "@/lib/project-store";
import type { VoiceEntry } from "@/lib/studio-store";

/* ─────────────────────────── Types ─────────────────────── */

type VoiceType = "AI Generated" | "Uploaded" | "Recorded" | "Cloned" | "Transform";
const VOICE_TYPES: VoiceType[] = ["AI Generated", "Uploaded", "Recorded", "Cloned", "Transform"];
const TRANSFORMS = ["None", "Male→Female", "Young→Old", "Heroic", "Robotic"];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#a855f7,#ec4899)",
  "linear-gradient(135deg,#ec4899,#f43f5e)",
  "linear-gradient(135deg,#3b82f6,#6366f1)",
];

/* ─────────────────────────── Styles ────────────────────── */

const CSS = `
/* ── page layout ── */
.vc-page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  padding: 32px 40px 80px;
}

/* ── header ── */
.vc-eyebrow {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #f472b6;
  margin-bottom: 6px;
}
.vc-h1 {
  font-size: 34px;
  font-weight: 800;
  margin: 0 0 6px;
  background: linear-gradient(135deg, var(--text) 40%, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.vc-subtitle {
  color: var(--muted);
  font-size: 14px;
  margin: 0 0 24px;
}
.vc-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 32px;
}
.vc-header-meta { flex: 1; min-width: 200px; }
.vc-header-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

/* ── buttons ── */
.vc-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  border-radius: var(--r-md);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity .15s, transform .1s;
  border: none;
  white-space: nowrap;
}
.vc-btn:hover  { opacity: .85; transform: translateY(-1px); }
.vc-btn:active { transform: translateY(0); }
.vc-btn-outline {
  background: transparent;
  border: 1.5px solid var(--border2);
  color: var(--text);
}
.vc-btn-primary {
  background: linear-gradient(135deg,#a855f7,#ec4899);
  color: #fff;
}

/* ── stats row ── */
.vc-stats {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: 14px;
  margin-bottom: 32px;
}
@media(max-width:860px){ .vc-stats { grid-template-columns: repeat(2,1fr); } }
@media(max-width:560px){ .vc-stats { grid-template-columns: 1fr; } }

.vc-stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-lg);
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: var(--shadow-md);
}
.vc-stat-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--r-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.vc-stat-label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 3px; }
.vc-stat-value { font-size: 22px; font-weight: 800; }

/* ── filter tabs ── */
.vc-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}
.vc-tab {
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1.5px solid var(--border);
  background: transparent;
  color: var(--muted);
  transition: all .15s;
}
.vc-tab:hover { border-color: var(--border2); color: var(--text); }
.vc-tab.active {
  background: linear-gradient(135deg,#a855f7,#ec4899);
  border-color: transparent;
  color: #fff;
}

/* ── cards grid ── */
.vc-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 20px;
  margin-bottom: 48px;
}
@media(max-width:860px){ .vc-grid { grid-template-columns: repeat(2,1fr); } }
@media(max-width:560px){ .vc-grid { grid-template-columns: 1fr; } }

/* ── voice card ── */
.vc-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-xl);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: var(--shadow-md);
  transition: border-color .2s, box-shadow .2s;
}
.vc-card:hover {
  border-color: var(--border2);
  box-shadow: var(--shadow-lg);
}

/* card top row */
.vc-card-top { display: flex; align-items: center; gap: 14px; }
.vc-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
  text-transform: uppercase;
  letter-spacing: .02em;
}
.vc-char-name  { font-size: 15px; font-weight: 700; margin-bottom: 2px; }
.vc-char-role  { font-size: 11px; color: var(--muted); text-transform: capitalize; margin-bottom: 6px; }
.vc-type-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .06em;
  text-transform: uppercase;
  background: rgba(236,72,153,.18);
  color: #f472b6;
  border: 1px solid rgba(236,72,153,.3);
}

/* profile sliders */
.vc-profile-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 10px;
}
.vc-bars { display: flex; flex-direction: column; gap: 9px; }
.vc-bar-row { display: flex; align-items: center; gap: 10px; }
.vc-bar-name { font-size: 11px; color: var(--muted); width: 54px; flex-shrink: 0; }
.vc-bar-track {
  flex: 1;
  height: 6px;
  background: var(--surface2);
  border-radius: 999px;
  overflow: hidden;
}
.vc-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg,#a855f7,#ec4899);
}
.vc-bar-pct { font-size: 10px; color: var(--muted); width: 30px; text-align: right; flex-shrink: 0; }

/* controls row */
.vc-controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.vc-play-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg,#a855f7,#ec4899);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  transition: opacity .15s, transform .1s;
}
.vc-play-btn:hover  { opacity: .85; transform: scale(1.08); }
.vc-play-btn:active { transform: scale(.97); }

.vc-select {
  flex: 1;
  min-width: 0;
  background: var(--surface2);
  border: 1px solid var(--border2);
  color: var(--text);
  border-radius: var(--r-md);
  padding: 7px 10px;
  font-size: 12px;
  cursor: pointer;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%239090a8'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 28px;
}
.vc-select:focus { border-color: #a855f7; }

/* status + lock row */
.vc-card-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }

.vc-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
}
.vc-status-assigned { background: rgba(34,197,94,.15); color: #4ade80; border: 1px solid rgba(34,197,94,.25); }
.vc-status-pending  { background: rgba(251,191,36,.13); color: #fbbf24; border: 1px solid rgba(251,191,36,.25); }

.vc-lock-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--r-md);
  font-size: 12px;
  font-weight: 600;
  border: 1.5px solid var(--border2);
  background: transparent;
  color: var(--text);
  cursor: pointer;
  transition: border-color .15s, background .15s;
}
.vc-lock-btn:hover { border-color: #a855f7; background: rgba(168,85,247,.08); }

/* ── workflow steps ── */
.vc-workflow { margin-bottom: 48px; }
.vc-section-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--text);
}

.vc-steps {
  display: flex;
  align-items: center;
  gap: 0;
  flex-wrap: nowrap;
  overflow-x: auto;
  padding-bottom: 4px;
}
.vc-step {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-lg);
  padding: 18px 22px;
  flex-shrink: 0;
  min-width: 190px;
  box-shadow: var(--shadow-md);
}
.vc-step-num {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg,#a855f7,#ec4899);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}
.vc-step-name  { font-size: 13px; font-weight: 700; }
.vc-step-desc  { font-size: 11px; color: var(--muted); margin-top: 3px; }
.vc-arrow {
  display: flex;
  align-items: center;
  padding: 0 10px;
  color: var(--muted);
  flex-shrink: 0;
}

/* ── settings panel ── */
.vc-settings-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-xl);
  padding: 28px 28px 24px;
  box-shadow: var(--shadow-lg);
  animation: vc-slide-in .18s ease;
}
@keyframes vc-slide-in {
  from { opacity:0; transform:translateY(-8px); }
  to   { opacity:1; transform:translateY(0); }
}
.vc-settings-title { font-size: 15px; font-weight: 700; margin-bottom: 22px; }
.vc-settings-grid  { display: grid; grid-template-columns: repeat(auto-fill,minmax(220px,1fr)); gap: 24px; }
.vc-field-label    { font-size: 11px; font-weight: 700; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); margin-bottom:10px; }

/* toggle */
.vc-toggle-row  { display: flex; align-items: center; justify-content: space-between; }
.vc-toggle-wrap { display:flex; align-items:center; gap:10px; cursor:pointer; }
.vc-toggle      { position:relative; width:42px; height:24px; }
.vc-toggle input{ opacity:0; width:0; height:0; }
.vc-slider {
  position:absolute; inset:0;
  background: var(--surface2);
  border-radius: 999px;
  transition: background .2s;
  border: 1px solid var(--border2);
}
.vc-slider::before {
  content:"";
  position:absolute;
  left:3px; top:3px;
  width:16px; height:16px;
  border-radius:50%;
  background:#fff;
  transition: transform .2s;
}
.vc-toggle input:checked ~ .vc-slider { background: linear-gradient(135deg,#a855f7,#ec4899); border-color:transparent; }
.vc-toggle input:checked ~ .vc-slider::before { transform:translateX(18px); }
.vc-toggle-on  { color:#4ade80; font-size:12px; font-weight:700; }
.vc-toggle-off { color:var(--muted); font-size:12px; font-weight:700; }

/* sample rate */
.vc-sample-select {
  width:100%;
  background: var(--surface2);
  border: 1px solid var(--border2);
  color: var(--text);
  border-radius: var(--r-md);
  padding: 9px 12px;
  font-size: 13px;
  outline: none;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.vc-sample-select:focus { border-color: #a855f7; }

/* format chips */
.vc-chips { display:flex; gap:8px; flex-wrap:wrap; }
.vc-chip {
  padding: 7px 18px;
  border-radius: var(--r-md);
  font-size: 12px;
  font-weight: 700;
  border: 1.5px solid var(--border2);
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: all .15s;
}
.vc-chip.active {
  background: rgba(168,85,247,.18);
  border-color: #a855f7;
  color: #d8b4fe;
}
.vc-chip:hover:not(.active) { border-color: var(--border2); color:var(--text); }
`;

/* ─────────────────────────── Data helpers ───────────────── */

const VOICE_TYPE_ASSIGNED: Record<string, VoiceType> = {
  c1: "AI Generated",
  c2: "Cloned",
  c3: "Recorded",
};

const STATUS_ASSIGNED: Record<string, "assigned" | "pending"> = {
  c1: "assigned",
  c2: "assigned",
  c3: "pending",
};

const PROFILE_DATA: Record<string, { pitch: number; speed: number; emotion: number }> = {
  c1: { pitch: 60, speed: 65, emotion: 78 },
  c2: { pitch: 45, speed: 70, emotion: 55 },
  c3: { pitch: 75, speed: 50, emotion: 85 },
};

/* ─────────────────────────── Sub-components ─────────────── */

function StatCard({
  icon,
  label,
  value,
  iconBg,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  iconBg: string;
}) {
  return (
    <div className="vc-stat-card">
      <div className="vc-stat-icon" style={{ background: iconBg }}>
        {icon}
      </div>
      <div>
        <div className="vc-stat-label">{label}</div>
        <div className="vc-stat-value">{value}</div>
      </div>
    </div>
  );
}

function Bar({ label, pct }: { label: string; pct: number }) {
  return (
    <div className="vc-bar-row">
      <span className="vc-bar-name">{label}</span>
      <div className="vc-bar-track">
        <div className="vc-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="vc-bar-pct">{pct}%</span>
    </div>
  );
}

/* ── Pabu voice casting generation ── */
interface GeneratedVoiceProfile {
  characterName: string;
  voiceType: string;
  pitch: string;
  speed: string;
  emotion: string;
  accent: string;
  tone: string;
  sampleLine: string;
  tags: string[];
}

const VC_VOICE_STYLES   = ["Auto", "Heroic", "Warm", "Mysterious", "Comedic", "Villainous", "Neutral", "Childlike", "Elder"];
const VC_ACCENTS        = ["Auto", "American", "British", "Australian", "Neutral", "Irish", "Southern US", "Nigerian English"];
const VC_EMOTIONS       = ["Auto", "Calm", "Intense", "Playful", "Sad", "Determined", "Fearful", "Loving"];

const VC_QUICK_PROMPTS = [
  "A wise old mentor with a gravelly voice and warm delivery",
  "A fierce villain whose voice drips with cold menace",
  "A young child hero — bright, curious, slightly out of breath",
  "A comedic sidekick with an exaggerated accent and high energy",
];

function generateVoiceProfile(prompt: string, style: string, accent: string, emotion: string): GeneratedVoiceProfile {
  const s = style   === "Auto" ? "Heroic"  : style;
  const a = accent  === "Auto" ? "Neutral" : accent;
  const e = emotion === "Auto" ? "Calm"    : emotion;
  const words = prompt.trim().split(" ").filter(w => w.length > 3);
  const charName = words[0] ? words[0].charAt(0).toUpperCase() + words[0].slice(1) : "Character";
  const pitchVal   = 40 + Math.floor(Math.random() * 50);
  const speedVal   = 45 + Math.floor(Math.random() * 45);
  const emotionVal = 55 + Math.floor(Math.random() * 40);
  return {
    characterName: charName,
    voiceType: "AI Generated",
    pitch:   `${pitchVal}% — ${pitchVal < 50 ? "low & resonant" : pitchVal < 70 ? "mid-range" : "bright & high"}`,
    speed:   `${speedVal}% — ${speedVal < 55 ? "deliberate pace" : speedVal < 70 ? "natural flow" : "energetic"}`,
    emotion: `${emotionVal}% — ${e} baseline, reactive range wide`,
    accent:  a,
    tone:    `${s} — ${prompt.slice(0, 60)}${prompt.length > 60 ? "…" : ""}`,
    sampleLine: `"${prompt.charAt(0).toUpperCase() + prompt.slice(1, 80)}${prompt.length > 80 ? "…" : ""}"`,
    tags: ["AI Voice", s, a, e].filter(Boolean),
  };
}

/* ─────────────────────────── Page ──────────────────────── */

export default function VoicesPage() {
  const [activeType,   setActiveType]  = useState<VoiceType>("AI Generated");
  const [isPlaying,    setIsPlaying]   = useState<Record<string, boolean>>({});
  const [transforms,   setTransforms]  = useState<Record<string, string>>(
    Object.fromEntries(mockCharacters.map((c) => [c.id, "None"]))
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [noiseCleanup, setNoiseCleanup] = useState(true);
  const [sampleRate,   setSampleRate]  = useState("44100");
  const [outputFormat, setOutputFormat]= useState("MP3");
  const [savedVoices,  setSavedVoices] = useState<Record<string, VoiceEntry>>({});
  const [savedToast,   setSavedToast]  = useState(false);

  /* Audio playback refs for real TTS */
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  /* MediaRecorder state for "Add Voice" upload/record */
  const [uploadOpen,      setUploadOpen]     = useState(false);
  const [uploadCharId,    setUploadCharId]   = useState("");
  const [recording,       setRecording]      = useState(false);
  const [recordBlob,      setRecordBlob]     = useState<Blob | null>(null);
  const [uploadFile,      setUploadFile]     = useState<File | null>(null);
  const [transcribeLoading, setTranscribeLoading] = useState(false);
  const [transcribeResult,  setTranscribeResult]  = useState<string>("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const uploadFileRef    = useRef<HTMLInputElement>(null);

  /* Load persisted voices on mount */
  useEffect(() => { setSavedVoices(readVoices()); }, []);
  function refreshVoices() { setSavedVoices(readVoices()); }

  /* Combined character list — user characters first, then mock */
  const allCharacters = useMemo(() => [...readUserCharacters(), ...mockCharacters], []);

  /* Assign the AI-generated voice profile to a character and persist */
  function handleAssignVoice() {
    if (!pabuResult) return;
    /* Find matching character or create a "standalone" entry */
    const matchedChar = allCharacters.find(
      (c) => c.name.toLowerCase() === pabuResult!.characterName.toLowerCase()
    ) ?? allCharacters[0];
    if (!matchedChar) { closePabu(); return; }
    const entry: VoiceEntry = {
      characterId:   matchedChar.id,
      characterName: pabuResult.characterName,
      voiceType:     pabuResult.voiceType,
      pitch:         pabuResult.pitch,
      speed:         pabuResult.speed,
      emotion:       pabuResult.emotion,
      accent:        pabuResult.accent,
      tone:          pabuResult.tone,
      sampleLine:    pabuResult.sampleLine,
      tags:          pabuResult.tags,
      transform:     "None",
      status:        "assigned",
    };
    saveVoice(entry);
    markActiveProjectStep("voices");
    refreshVoices();
    setPabuResult(null);
    setPabuPrompt("");
    closePabu();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  /* Pabu modal */
  const [pabuOpen,      setPabuOpen]      = useState(false);
  const [pabuPrompt,    setPabuPrompt]    = useState("");
  const [pabuStyle,     setPabuStyle]     = useState("Auto");
  const [pabuAccent,    setPabuAccent]    = useState("Auto");
  const [pabuEmotion,   setPabuEmotion]   = useState("Auto");
  const [pabuLoading,   setPabuLoading]   = useState(false);
  const [pabuResult,    setPabuResult]    = useState<GeneratedVoiceProfile | null>(null);
  const [pabuCopied,    setPabuCopied]    = useState(false);
  const [pabuRecording, setPabuRecording] = useState(false);
  const pabuRef = useRef<HTMLTextAreaElement>(null);

  function openPabu(prefill?: string) {
    if (prefill) setPabuPrompt(prefill);
    setPabuOpen(true);
    setTimeout(() => pabuRef.current?.focus(), 80);
  }
  function closePabu() { setPabuOpen(false); }

  const handleGenerate = useCallback((override?: string) => {
    const p = (override ?? pabuPrompt).trim();
    if (!p) return;
    setPabuLoading(true);
    setPabuResult(null);
    setTimeout(() => {
      setPabuResult(generateVoiceProfile(p, pabuStyle, pabuAccent, pabuEmotion));
      setPabuLoading(false);
    }, 1000 + Math.random() * 700);
  }, [pabuPrompt, pabuStyle, pabuAccent, pabuEmotion]);

  const handleMic = useCallback(() => {
    if (pabuRecording) { setPabuRecording(false); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onstart  = () => setPabuRecording(true);
    rec.onend    = () => setPabuRecording(false);
    rec.onerror  = () => setPabuRecording(false);
    rec.onresult = (ev: any) => { const t = ev.results[0][0].transcript; if (t) { setPabuPrompt(t); setTimeout(() => handleGenerate(t), 300); } };
    rec.start();
  }, [pabuRecording, handleGenerate]);

  const handleCopy = () => {
    if (!pabuResult) return;
    const text = `Voice Profile for ${pabuResult.characterName}\n\nType: ${pabuResult.voiceType}\nPitch: ${pabuResult.pitch}\nSpeed: ${pabuResult.speed}\nEmotion: ${pabuResult.emotion}\nAccent: ${pabuResult.accent}\nTone: ${pabuResult.tone}\n\nSample Line:\n${pabuResult.sampleLine}`;
    navigator.clipboard.writeText(text).then(() => { setPabuCopied(true); setTimeout(() => setPabuCopied(false), 2000); });
  };

  /* ── Real TTS Play via PABU backend POST /speak ── */
  async function togglePlay(charId: string) {
    const playing = !!isPlaying[charId];

    /* Stop any currently playing audio */
    Object.values(audioRefs.current).forEach((a) => { a.pause(); a.currentTime = 0; });
    setIsPlaying({});

    if (playing) return; /* was playing → just stop */

    const savedEntry = savedVoices[charId];
    const sampleText = savedEntry?.sampleLine ?? "Hello! I am ready for my performance.";
    const pabuApi = process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000";

    setIsPlaying((prev) => ({ ...prev, [charId]: true }));
    try {
      const res = await fetch(`${pabuApi}/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sampleText }),
        signal: AbortSignal.timeout(20_000),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url  = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRefs.current[charId] = audio;
        audio.onended = () => {
          setIsPlaying((prev) => ({ ...prev, [charId]: false }));
          URL.revokeObjectURL(url);
        };
        audio.play().catch(() => setIsPlaying((prev) => ({ ...prev, [charId]: false })));
      } else {
        /* PABU not running — silent fallback */
        setIsPlaying((prev) => ({ ...prev, [charId]: false }));
      }
    } catch {
      setIsPlaying((prev) => ({ ...prev, [charId]: false }));
    }
  }

  /* ── MediaRecorder: start/stop recording ── */
  async function startRecording() {
    setRecordBlob(null);
    setTranscribeResult("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setRecordBlob(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
    } catch {
      alert("Microphone access denied. Please allow microphone access and try again.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }

  /* ── Transcribe uploaded file or recorded blob via PABU /transcribe ── */
  async function handleTranscribe() {
    const source = uploadFile ?? recordBlob;
    if (!source) return;
    setTranscribeLoading(true);
    setTranscribeResult("");
    const pabuApi = process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000";
    try {
      const fd = new FormData();
      fd.append("file", source, uploadFile?.name ?? "recording.webm");
      const res = await fetch(`${pabuApi}/transcribe`, { method: "POST", body: fd, signal: AbortSignal.timeout(60_000) });
      if (res.ok) {
        const data = await res.json() as { text?: string; transcript?: string };
        setTranscribeResult(data.text ?? data.transcript ?? "");
      } else {
        setTranscribeResult("Transcription failed — check that the PABU backend is running.");
      }
    } catch {
      setTranscribeResult("Could not reach PABU backend (http://localhost:8000). Start it with your API keys set.");
    } finally {
      setTranscribeLoading(false);
    }
  }

  /* ── Save uploaded/recorded voice ── */
  function handleSaveUploadedVoice() {
    if (!uploadCharId) return;
    const char = allCharacters.find((c) => c.id === uploadCharId);
    if (!char) return;
    const entry: VoiceEntry = {
      characterId:   char.id,
      characterName: char.name,
      voiceType:     recordBlob ? "Recorded" : "Uploaded",
      pitch:         "Medium",
      speed:         "Normal",
      emotion:       "Neutral",
      accent:        "Standard",
      tone:          "Natural",
      sampleLine:    transcribeResult || "Voice sample uploaded.",
      tags:          [recordBlob ? "recorded" : "uploaded"],
      transform:     "None",
      status:        "assigned",
    };
    saveVoice(entry);
    refreshVoices();
    setUploadOpen(false);
    setUploadFile(null);
    setRecordBlob(null);
    setTranscribeResult("");
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  return (
    <>
      <style>{CSS}</style>
      {savedToast && (
        <div style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: "#a855f7", color: "#fff", fontWeight: 700, fontSize: 13, padding: "10px 22px", borderRadius: 99, zIndex: 9999, boxShadow: "0 6px 20px rgba(168,85,247,0.4)", display: "flex", alignItems: "center", gap: 8 }}>
          <CheckCircle2 size={14} /> Voice profile assigned!
        </div>
      )}
      <div className="vc-page">
        {/* ── Header ── */}
        <div className="vc-header-row">
          <div className="vc-header-meta">
            <span className="vc-eyebrow">Voice Casting</span>
            <h1 className="vc-h1">Voices</h1>
            <p className="vc-subtitle">
              Assign, tune, and lock AI voice profiles for every character in your production.
            </p>
          </div>
          <div className="vc-header-actions">
            <button
              className="vc-btn vc-btn-outline"
              onClick={() => setSettingsOpen((o) => !o)}
            >
              <Settings size={15} />
              Voice Settings
              {settingsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button className="vc-btn vc-btn-primary" style={{ background: "linear-gradient(135deg,#a855f7,#ec4899)" }} onClick={() => openPabu()}>
              <Wand2 size={15} />
              Cast with Pabu AI
            </button>
            <button className="vc-btn vc-btn-outline" onClick={() => { setUploadCharId(allCharacters[0]?.id ?? ""); setUploadFile(null); setRecordBlob(null); setTranscribeResult(""); setUploadOpen(true); }}>
              <Plus size={15} />
              Add Voice
            </button>
            {/* Hidden file picker for audio upload */}
            <input ref={uploadFileRef} type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm" style={{ display: "none" }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) setUploadFile(f); e.target.value = ""; }} />
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="vc-stats">
          <StatCard
            icon={<Users size={18} color="#fff" />}
            label="Assigned"
            value="3"
            iconBg="linear-gradient(135deg,#a855f7,#ec4899)"
          />
          <StatCard
            icon={<Mic size={18} color="#fff" />}
            label="Voice Types"
            value="5"
            iconBg="linear-gradient(135deg,#3b82f6,#6366f1)"
          />
          <StatCard
            icon={<BarChart2 size={18} color="#fff" />}
            label="Avg Match"
            value="92%"
            iconBg="linear-gradient(135deg,#10b981,#059669)"
          />
          <StatCard
            icon={<Film size={18} color="#fff" />}
            label="Scenes Covered"
            value="18"
            iconBg="linear-gradient(135deg,#f59e0b,#ef4444)"
          />
        </div>

        {/* ── Settings panel (collapsible) ── */}
        {settingsOpen && (
          <div className="vc-settings-panel" style={{ marginBottom: 32 }}>
            <div className="vc-settings-title">Global Voice Settings</div>
            <div className="vc-settings-grid">
              {/* Noise cleanup */}
              <div>
                <div className="vc-field-label">Noise Cleanup</div>
                <div className="vc-toggle-row">
                  <label className="vc-toggle-wrap">
                    <label className="vc-toggle">
                      <input
                        type="checkbox"
                        checked={noiseCleanup}
                        onChange={(e) => setNoiseCleanup(e.target.checked)}
                      />
                      <span className="vc-slider" />
                    </label>
                    <span className={noiseCleanup ? "vc-toggle-on" : "vc-toggle-off"}>
                      {noiseCleanup ? "ON" : "OFF"}
                    </span>
                  </label>
                </div>
              </div>

              {/* Sample rate */}
              <div>
                <div className="vc-field-label">Sample Rate</div>
                <select
                  className="vc-sample-select"
                  value={sampleRate}
                  onChange={(e) => setSampleRate(e.target.value)}
                >
                  <option value="22050">22 050 Hz</option>
                  <option value="44100">44 100 Hz</option>
                  <option value="48000">48 000 Hz</option>
                  <option value="96000">96 000 Hz</option>
                </select>
              </div>

              {/* Output format */}
              <div>
                <div className="vc-field-label">Output Format</div>
                <div className="vc-chips">
                  {["MP3", "WAV", "OGG"].map((fmt) => (
                    <button
                      key={fmt}
                      className={`vc-chip${outputFormat === fmt ? " active" : ""}`}
                      onClick={() => setOutputFormat(fmt)}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Filter tabs ── */}
        <div className="vc-tabs">
          {VOICE_TYPES.map((t) => (
            <button
              key={t}
              className={`vc-tab${activeType === t ? " active" : ""}`}
              onClick={() => setActiveType(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Voice cards grid ── */}
        <div className="vc-grid">
          {allCharacters.map((char, idx) => {
            const savedEntry = savedVoices[char.id];
            const profile = PROFILE_DATA[char.id] ?? { pitch: 60, speed: 65, emotion: 78 };
            const voiceType = savedEntry?.voiceType ?? (VOICE_TYPE_ASSIGNED[char.id] ?? "AI Generated");
            const status: "assigned" | "pending" = savedEntry ? "assigned" : (STATUS_ASSIGNED[char.id] ?? "pending");
            const playing = !!isPlaying[char.id];
            const gradient = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];

            return (
              <div key={char.id} className="vc-card">
                {/* Top: avatar + name + badge */}
                <div className="vc-card-top">
                  <div className="vc-avatar" style={{ background: gradient }}>
                    {char.name.charAt(0)}
                  </div>
                  <div>
                    <div className="vc-char-name">{char.name}</div>
                    <div className="vc-char-role">{char.role}</div>
                    <span className="vc-type-badge">{voiceType}</span>
                  </div>
                </div>

                {/* Voice Profile bars */}
                <div>
                  <div className="vc-profile-label">Voice Profile</div>
                  <div className="vc-bars">
                    <Bar label="Pitch" pct={profile.pitch} />
                    <Bar label="Speed" pct={profile.speed} />
                    <Bar label="Emotion" pct={profile.emotion} />
                  </div>
                </div>

                {/* Play + Transform */}
                <div className="vc-controls">
                  <button
                    className="vc-play-btn"
                    onClick={() => togglePlay(char.id)}
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? <Pause size={15} fill="#fff" /> : <Play size={15} fill="#fff" />}
                  </button>
                  <select
                    className="vc-select"
                    value={transforms[char.id]}
                    onChange={(e) =>
                      setTransforms((prev) => ({ ...prev, [char.id]: e.target.value }))
                    }
                  >
                    {TRANSFORMS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Footer: status + lock */}
                <div className="vc-card-footer">
                  <span
                    className={`vc-status ${
                      status === "assigned" ? "vc-status-assigned" : "vc-status-pending"
                    }`}
                  >
                    {status === "assigned" ? (
                      <CheckCircle2 size={11} />
                    ) : null}
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </span>
                  <button className="vc-lock-btn">
                    <Lock size={12} />
                    Lock Profile
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Workflow steps ── */}
        <div className="vc-workflow">
          <div className="vc-section-title">Voice Workflow</div>
          <div className="vc-steps">
            {[
              { n: 1, name: "Cast Voice", desc: "Select AI model or upload sample" },
              { n: 2, name: "Tune Performance", desc: "Adjust pitch, speed & emotion" },
              { n: 3, name: "Lock Profile", desc: "Finalise and render all scenes" },
            ].map((step, i, arr) => (
              <>
                <div key={step.n} className="vc-step">
                  <div className="vc-step-num">{step.n}</div>
                  <div>
                    <div className="vc-step-name">{step.name}</div>
                    <div className="vc-step-desc">{step.desc}</div>
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <div key={`arrow-${i}`} className="vc-arrow">
                    <ArrowRight size={18} />
                  </div>
                )}
              </>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          PABU AI — VOICE CASTING MODAL
      ══════════════════════════════════════════════ */}
      {pabuOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(8,6,18,0.72)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={(e) => { if (e.target === e.currentTarget) closePabu(); }}
          role="dialog" aria-modal="true"
        >
          <div style={{ position: "relative", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 20, width: "100%", maxWidth: 600, maxHeight: "92vh", overflowY: "auto", display: "flex", flexDirection: "column", boxShadow: "0 24px 80px rgba(0,0,0,0.4)", animation: "vc-modal-in 0.22s cubic-bezier(0.34,1.3,0.64,1)" }}>
            <style>{`@keyframes vc-modal-in{from{opacity:0;transform:scale(.94) translateY(12px)}to{opacity:1;transform:none}} @keyframes vc-spin{to{transform:rotate(360deg)}} @keyframes vc-shimmer{0%,100%{opacity:.4}50%{opacity:.9}} @keyframes vc-fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 20px 16px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "20px 20px 0 0" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#a855f7,#ec4899)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Wand2 size={18} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Pabu AI — Voice Casting</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Describe a character and Pabu designs the perfect voice profile</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#22c55e", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: 99, padding: "3px 9px", flexShrink: 0 }}>● Active</span>
              <button onClick={closePabu} style={{ width: 34, height: 34, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}><X size={16} /></button>
            </div>

            {/* Body */}
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Prompt */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>Describe the character&apos;s voice</span>
                  <button
                    onClick={() => handleGenerate()}
                    disabled={!pabuPrompt.trim() || pabuLoading}
                    style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 99, background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", border: "none", cursor: "pointer", opacity: !pabuPrompt.trim() || pabuLoading ? 0.45 : 1 }}
                  >
                    Cast ↵
                  </button>
                </div>
                <div style={{ position: "relative" }}>
                  <textarea
                    ref={pabuRef}
                    style={{ width: "100%", background: "var(--surface2)", border: "1.5px solid var(--border2)", borderRadius: 12, color: "var(--text)", fontSize: 14, fontFamily: "inherit", padding: "14px 48px 14px 16px", resize: "none", minHeight: 100, outline: "none", lineHeight: 1.6, boxSizing: "border-box" }}
                    placeholder={'Describe the character and their voice personality…\n\nExample: "A wise old mentor with a gravelly voice and warm delivery"'}
                    value={pabuPrompt}
                    onChange={(e) => setPabuPrompt(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); handleGenerate(); } }}
                    rows={3}
                  />
                  <button onClick={handleMic} style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: "50%", background: pabuRecording ? "linear-gradient(135deg,#a855f7,#ec4899)" : "var(--surface3)", border: "1.5px solid var(--border2)", color: pabuRecording ? "#fff" : "#a855f7", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    {pabuRecording ? <MicOff size={12} /> : <Mic size={12} />}
                  </button>
                </div>
              </div>

              {/* Quick prompts */}
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted2)", marginBottom: 6 }}>Quick prompts</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {VC_QUICK_PROMPTS.map((q) => (
                    <button key={q} onClick={() => { setPabuPrompt(q); pabuRef.current?.focus(); }}
                      style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "7px 12px", fontSize: 12, color: "var(--text2)", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#a855f7", flexShrink: 0, display: "inline-block" }} /> {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                {[
                  { label: "Voice Style", val: pabuStyle,   set: setPabuStyle,   opts: VC_VOICE_STYLES },
                  { label: "Accent",      val: pabuAccent,  set: setPabuAccent,  opts: VC_ACCENTS },
                  { label: "Emotion",     val: pabuEmotion, set: setPabuEmotion, opts: VC_EMOTIONS },
                ].map(({ label, val, set, opts }) => (
                  <div key={label}>
                    <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--muted2)", marginBottom: 4 }}>{label}</p>
                    <select value={val} onChange={(e) => set(e.target.value)} style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 8, color: "var(--text2)", fontSize: 12, fontFamily: "inherit", padding: "7px 10px", outline: "none", cursor: "pointer" }}>
                      {opts.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              {/* Generate button */}
              <button
                onClick={() => handleGenerate()}
                disabled={!pabuPrompt.trim() || pabuLoading}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", border: "none", borderRadius: 12, padding: "15px 20px", fontSize: 15, fontWeight: 700, cursor: pabuLoading || !pabuPrompt.trim() ? "not-allowed" : "pointer", opacity: pabuLoading || !pabuPrompt.trim() ? 0.5 : 1, fontFamily: "inherit" }}
              >
                {pabuLoading
                  ? <><span style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "vc-spin 0.7s linear infinite", display: "inline-block" }} /> Pabu is casting the voice…</>
                  : <><Sparkles size={16} /> Cast Voice Profile</>}
              </button>

              {/* Skeleton */}
              {pabuLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[70, 50, 80, 40].map((w, i) => (
                    <div key={i} style={{ height: 10, borderRadius: 99, background: "var(--surface2)", width: `${w}%`, animation: "vc-shimmer 1.6s ease-in-out infinite" }} />
                  ))}
                </div>
              )}

              {/* Result */}
              {pabuResult && !pabuLoading && (
                <div style={{ background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 16, overflow: "hidden", animation: "vc-fadein .3s ease" }}>
                  <div style={{ background: "linear-gradient(135deg,#4c1d95 0%,#a855f7 60%,#ec4899 100%)", padding: "18px 20px 14px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                      <Sparkles size={10} /> Voice Profile by Pabu AI
                    </p>
                    <p style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{pabuResult.characterName}</p>
                    <p style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{pabuResult.voiceType} · {pabuResult.accent}</p>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, padding: "12px 20px 6px" }}>
                    {pabuResult.tags.map((tag) => (
                      <span key={tag} style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: "rgba(168,85,247,0.12)", color: "#a855f7", border: "1px solid rgba(168,85,247,0.3)" }}>{tag}</span>
                    ))}
                  </div>
                  <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                    {[
                      { label: "Pitch",    value: pabuResult.pitch },
                      { label: "Speed",    value: pabuResult.speed },
                      { label: "Emotion", value: pabuResult.emotion },
                      { label: "Tone",    value: pabuResult.tone },
                      { label: "Sample Line", value: pabuResult.sampleLine },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#a855f7", marginBottom: 3 }}>{label}</p>
                        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, fontStyle: label === "Sample Line" ? "italic" : "normal" }}>{value}</p>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8, padding: "14px 20px 18px", borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                    <button onClick={handleAssignVoice} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", border: "none", fontFamily: "inherit" }}>
                      <CheckCircle2 size={14} /> Assign Voice
                    </button>
                    <button onClick={handleCopy} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border2)", fontFamily: "inherit" }}>
                      {pabuCopied ? <Check size={14} /> : <Copy size={14} />} {pabuCopied ? "Copied!" : "Copy"}
                    </button>
                    <button onClick={() => handleGenerate()} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border2)", fontFamily: "inherit" }}>
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════
          ADD VOICE MODAL — Upload or Record
      ═══════════════════════════════════════════════ */}
      {uploadOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1100, background: "rgba(8,6,18,0.72)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={(e) => { if (e.target === e.currentTarget) setUploadOpen(false); }}>
          <div style={{ position: "relative", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 20, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 20px 16px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "20px 20px 0 0" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#a855f7,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Mic size={18} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Add Voice Sample</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Upload an audio file or record a sample — Pabu will transcribe it</div>
              </div>
              <button onClick={() => setUploadOpen(false)} style={{ width: 34, height: 34, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Character select */}
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 6 }}>CHARACTER</p>
                <select value={uploadCharId} onChange={(e) => setUploadCharId(e.target.value)}
                  style={{ width: "100%", background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 8, color: "var(--text)", fontSize: 13, padding: "9px 12px", outline: "none", fontFamily: "inherit" }}>
                  {allCharacters.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.role}</option>)}
                </select>
              </div>

              {/* Upload button */}
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => uploadFileRef.current?.click()}
                  style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px 16px", borderRadius: 12, border: "1.5px dashed var(--border2)", background: uploadFile ? "rgba(59,130,246,0.07)" : "var(--surface2)", color: uploadFile ? "#3b82f6" : "var(--muted)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  <Plus size={14} />
                  {uploadFile ? uploadFile.name : "Upload Audio File"}
                </button>
                <button
                  onClick={recording ? stopRecording : startRecording}
                  style={{ display: "flex", alignItems: "center", gap: 7, padding: "12px 16px", borderRadius: 12, border: "1.5px solid", borderColor: recording ? "#ef4444" : "var(--border2)", background: recording ? "rgba(239,68,68,0.1)" : "var(--surface2)", color: recording ? "#ef4444" : "var(--muted)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  {recording ? <><MicOff size={14} /> Stop</> : <><Mic size={14} /> Record</>}
                </button>
              </div>

              {/* Recording indicator */}
              {recording && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", fontSize: 12, color: "#ef4444", fontWeight: 600 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444", animation: "vc-shimmer 1s ease-in-out infinite", flexShrink: 0 }} />
                  Recording… click Stop when done
                </div>
              )}

              {/* Recorded blob ready */}
              {recordBlob && !recording && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 10, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)", fontSize: 12, color: "#10b981", fontWeight: 600 }}>
                  <CheckCircle2 size={14} /> Recording captured — {Math.round(recordBlob.size / 1024)} KB
                </div>
              )}

              {/* Transcribe */}
              {(uploadFile || recordBlob) && (
                <button onClick={handleTranscribe} disabled={transcribeLoading}
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 16px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#a855f7)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: transcribeLoading ? "not-allowed" : "pointer", opacity: transcribeLoading ? 0.6 : 1, fontFamily: "inherit" }}>
                  {transcribeLoading
                    ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "vc-spin 0.7s linear infinite", display: "inline-block" }} /> Transcribing…</>
                    : <><Sparkles size={14} /> Transcribe with Pabu AI</>}
                </button>
              )}

              {/* Transcript result */}
              {transcribeResult && (
                <div style={{ background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 12, padding: "14px 16px" }}>
                  <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "#a855f7", marginBottom: 6 }}>Transcript</p>
                  <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6, fontStyle: "italic" }}>{transcribeResult}</p>
                </div>
              )}

              {/* Save */}
              <div style={{ display: "flex", gap: 8, paddingTop: 4 }}>
                <button onClick={() => setUploadOpen(false)}
                  style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid var(--border2)", background: "var(--surface2)", color: "var(--muted)", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Cancel
                </button>
                <button onClick={handleSaveUploadedVoice} disabled={!uploadCharId || (!uploadFile && !recordBlob)}
                  style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#a855f7,#ec4899)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: (!uploadCharId || (!uploadFile && !recordBlob)) ? "not-allowed" : "pointer", opacity: (!uploadCharId || (!uploadFile && !recordBlob)) ? 0.45 : 1, fontFamily: "inherit" }}>
                  <CheckCircle2 size={14} /> Save Voice Sample
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
