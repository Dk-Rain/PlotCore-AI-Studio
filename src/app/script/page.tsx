"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import {
  Save,
  Upload,
  Wand2,
  Plus,
  FileText,
  ChevronRight,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  Bold,
  Italic,
  AlignLeft,
  Mic,
  MicOff,
  Copy,
  RefreshCw,
} from "lucide-react";
import { readScriptLines, saveScriptLines } from "@/lib/studio-store";
import { markActiveProjectStep } from "@/lib/project-store";

// ─── Types ──────────────────────────────────────────────────────────────────

type LineType = "scene-heading" | "action" | "dialogue" | "transition";

interface ScriptLine {
  id: number;
  act: string;
  type: LineType;
  text: string;
  speaker?: string;
}

// ─── Seed data ───────────────────────────────────────────────────────────────

const INITIAL_LINES: ScriptLine[] = [
  { id: 1, act: "Act 1", type: "scene-heading", text: "INT. MOUNTAIN SCHOOL - DAY" },
  { id: 2, act: "Act 1", type: "action", text: "SARAH rushes in, drops her backpack, slides into her seat." },
  { id: 3, act: "Act 1", type: "dialogue", speaker: "SARAH", text: "Did you hear about the ancient map?" },
  { id: 4, act: "Act 1", type: "dialogue", speaker: "DAVID", text: "I've been up all night studying it. These symbols match Grandpa's journal." },
  { id: 5, act: "Act 2", type: "scene-heading", text: "INT. LIBRARY - NIGHT" },
  { id: 6, act: "Act 2", type: "action", text: "David spreads the map across a large table. Sarah traces the symbols." },
  { id: 7, act: "Act 2", type: "dialogue", speaker: "DAVID", text: "This symbol... it matches the one Grandpa showed me years ago." },
  { id: 8, act: "Act 3", type: "scene-heading", text: "EXT. FOREST PATH - DAWN" },
  { id: 9, act: "Act 3", type: "action", text: "The team stands at the edge of the Enchanted Forest, map in hand." },
  { id: 10, act: "Act 3", type: "dialogue", speaker: "SARAH", text: "Whatever's in there, we face it together." },
];

const ACT_TABS = ["All", "Act 1", "Act 2", "Act 3"] as const;
type ActTab = (typeof ACT_TABS)[number];

const LINE_COLORS: Record<LineType, string> = {
  "scene-heading": "#f59e0b",
  action: "#3b82f6",
  dialogue: "#10b981",
  transition: "#ec4899",
};

const LINE_LABELS: Record<LineType, string> = {
  "scene-heading": "Scene Heading",
  action: "Action",
  dialogue: "Dialogue",
  transition: "Transition",
};

const ADD_LINE_TYPES: LineType[] = ["scene-heading", "action", "dialogue", "transition"];

let nextId = INITIAL_LINES.length + 1;

// ─── Component ───────────────────────────────────────────────────────────────

/* ── Pabu script draft generation ── */
interface GeneratedDraft {
  title: string;
  act: string;
  sceneHeading: string;
  actionLine: string;
  dialogue: { speaker: string; line: string }[];
  transition: string;
  notes: string;
}

const SC_ACTS    = ["Auto", "Act 1", "Act 2", "Act 3"];
const SC_TYPES   = ["Auto", "Scene + Action", "Dialogue Exchange", "Transition Beat", "Conflict Escalation", "Resolution Moment"];
const SC_TONES   = ["Auto", "Tense", "Heartwarming", "Comedic", "Mysterious", "Action-Packed", "Reflective"];

const SC_QUICK_PROMPTS = [
  "Write the confrontation between hero and villain at the climax",
  "A quiet moment where two characters finally understand each other",
  "The inciting incident that sets the whole story in motion",
  "A chase scene through a crowded marketplace at dusk",
];

function generateDraft(prompt: string, act: string, type: string, tone: string): GeneratedDraft {
  const a = act  === "Auto" ? "Act 2" : act;
  const t = tone === "Auto" ? "Tense" : tone;
  const words = prompt.trim().split(" ");
  const sceneWord = words.slice(0, 2).map(w => w.toUpperCase()).join(" ") || "THE SCENE";
  return {
    title: `Draft: ${prompt.slice(0, 40)}${prompt.length > 40 ? "…" : ""}`,
    act: a,
    sceneHeading: `INT. ${sceneWord} - ${t === "Action-Packed" ? "NIGHT" : "DAY"}`,
    actionLine: `${prompt.charAt(0).toUpperCase() + prompt.slice(1)}. The ${t.toLowerCase()} energy is palpable. Every movement feels deliberate, every silence loaded with meaning.`,
    dialogue: [
      { speaker: "PROTAGONIST", line: `"This is exactly what I was afraid of. We can't keep pretending this isn't happening."` },
      { speaker: "ANTAGONIST",  line: `"Afraid? No. I've been waiting for this moment since the beginning."` },
    ],
    transition: type === "Transition Beat" ? "SMASH CUT TO:" : "CUT TO:",
    notes: `Pabu note: ${t} tone throughout. Key emotional beat in ${a}. Consider holding on reaction shot before cut.`,
  };
}

export default function ScriptPage() {
  const [activeAct, setActiveAct] = useState<ActTab>("All");
  const [editingLine, setEditingLine] = useState<number | null>(null);
  const [scriptLines, setScriptLines] = useState<ScriptLine[]>(() => {
    if (typeof window === "undefined") return INITIAL_LINES;
    return readScriptLines() ?? INITIAL_LINES;
  });
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [editText, setEditText] = useState("");
  const editRef = useRef<HTMLTextAreaElement>(null);

  /* Pabu modal */
  const [pabuOpen,      setPabuOpen]      = useState(false);
  const [pabuPrompt,    setPabuPrompt]    = useState("");
  const [pabuAct,       setPabuAct]       = useState("Auto");
  const [pabuType,      setPabuType]      = useState("Auto");
  const [pabuTone,      setPabuTone]      = useState("Auto");
  const [pabuLoading,   setPabuLoading]   = useState(false);
  const [pabuResult,    setPabuResult]    = useState<GeneratedDraft | null>(null);
  const [pabuCopied,    setPabuCopied]    = useState(false);
  const [pabuRecording, setPabuRecording] = useState(false);
  const pabuRef = useRef<HTMLTextAreaElement>(null);

  function openPabu(prefill?: string) {
    if (prefill) setPabuPrompt(prefill);
    setPabuOpen(true);
    setTimeout(() => pabuRef.current?.focus(), 80);
  }
  function closePabu() { setPabuOpen(false); }

  const handlePabuGenerate = useCallback((override?: string) => {
    const p = (override ?? pabuPrompt).trim();
    if (!p) return;
    setPabuLoading(true);
    setPabuResult(null);
    setTimeout(() => {
      setPabuResult(generateDraft(p, pabuAct, pabuType, pabuTone));
      setPabuLoading(false);
    }, 1200 + Math.random() * 600);
  }, [pabuPrompt, pabuAct, pabuType, pabuTone]);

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

  function handlePabuCopy() {
    if (!pabuResult) return;
    const text = `${pabuResult.sceneHeading}\n\n${pabuResult.actionLine}\n\n${pabuResult.dialogue.map(d => `${d.speaker}\n${d.line}`).join("\n\n")}\n\n${pabuResult.transition}\n\n// ${pabuResult.notes}`;
    navigator.clipboard.writeText(text).then(() => { setPabuCopied(true); setTimeout(() => setPabuCopied(false), 2000); });
  }

  function insertDraftIntoScript() {
    if (!pabuResult) return;
    const act = pabuResult.act;
    const newLines: ScriptLine[] = [
      { id: nextId++, act, type: "scene-heading", text: pabuResult.sceneHeading },
      { id: nextId++, act, type: "action",        text: pabuResult.actionLine },
      ...pabuResult.dialogue.map(d => ({ id: nextId++, act, type: "dialogue" as LineType, text: d.line, speaker: d.speaker })),
      { id: nextId++, act, type: "transition",    text: pabuResult.transition },
    ];
    setScriptLines(prev => [...prev, ...newLines]);
    closePabu();
  }

  const visibleLines =
    activeAct === "All"
      ? scriptLines
      : scriptLines.filter((l) => l.act === activeAct);

  const acts = ["Act 1", "Act 2", "Act 3"];
  const sceneCount = (act: string) =>
    scriptLines.filter((l) => l.act === act && l.type === "scene-heading").length;
  const lineCount = (act: string) =>
    scriptLines.filter((l) => l.act === act).length;

  function startEdit(line: ScriptLine) {
    setEditingLine(line.id);
    setEditText(line.text);
  }

  function commitEdit(id: number) {
    setScriptLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, text: editText } : l))
    );
    setEditingLine(null);
  }

  function cancelEdit() {
    setEditingLine(null);
    setEditText("");
  }

  function deleteLine(id: number) {
    setScriptLines((prev) => prev.filter((l) => l.id !== id));
  }

  function addLine(type: LineType) {
    const act = activeAct === "All" ? "Act 1" : activeAct;
    const newLine: ScriptLine = {
      id: nextId++,
      act,
      type,
      text: type === "scene-heading" ? "INT. NEW SCENE - DAY" : type === "dialogue" ? "New dialogue line." : type === "transition" ? "CUT TO:" : "New action line.",
      speaker: type === "dialogue" ? "CHARACTER" : undefined,
    };
    setScriptLines((prev) => [...prev, newLine]);
    setEditingLine(newLine.id);
    setEditText(newLine.text);
  }

  /* Auto-save script lines to localStorage whenever they change */
  useEffect(() => {
    if (scriptLines.length > 0) {
      saveScriptLines(scriptLines);
      markActiveProjectStep("script");
    }
  }, [scriptLines]);

  useEffect(() => {
    if (editingLine !== null && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingLine]);

  const totalScenes = scriptLines.filter((l) => l.type === "scene-heading").length;
  const speakingRoles = new Set(
    scriptLines.filter((l) => l.type === "dialogue" && l.speaker).map((l) => l.speaker!)
  ).size;

  return (
    <>
      <style>{`
        /* Layout */
        .sc-root { padding: 32px 24px 80px; color: var(--text); }
        .sc-inner { max-width: 1200px; margin: 0 auto; }

        /* Header */
        .sc-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #f59e0b; text-transform: uppercase; margin-bottom: 6px; }
        .sc-title { font-size: 28px; font-weight: 800; color: var(--text); line-height: 1.2; }
        .sc-subtitle { font-size: 14px; color: var(--muted); margin-top: 6px; max-width: 560px; line-height: 1.6; }
        .sc-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; flex-wrap: wrap; margin-bottom: 28px; }
        .sc-header-left { flex: 1; min-width: 0; }
        .sc-header-right { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; padding-top: 4px; }

        /* Buttons */
        .sc-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: var(--r-md); font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid var(--border2); background: var(--surface); color: var(--text); transition: background 0.15s, border-color 0.15s, color 0.15s; white-space: nowrap; }
        .sc-btn:hover { background: var(--surface2); border-color: var(--border2); }
        .sc-btn-amber { background: #f59e0b; border-color: #f59e0b; color: #0f1117; }
        .sc-btn-amber:hover { background: #fbbf24; border-color: #fbbf24; }
        .sc-btn-ghost { background: transparent; border-color: transparent; padding: 6px 8px; }
        .sc-btn-ghost:hover { background: var(--surface2); border-color: var(--border); }
        .sc-btn-sm { padding: 5px 10px; font-size: 12px; }
        .sc-btn-icon { padding: 5px; border-radius: var(--r-md); background: transparent; border: 1px solid transparent; cursor: pointer; color: var(--muted); display: inline-flex; align-items: center; transition: background 0.12s, color 0.12s; }
        .sc-btn-icon:hover { background: var(--surface2); color: var(--text); border-color: var(--border); }
        .sc-btn-icon-danger:hover { background: rgba(239,68,68,0.12); color: #ef4444; border-color: rgba(239,68,68,0.3); }

        /* Stats */
        .sc-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
        .sc-stat { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); padding: 16px 18px; }
        .sc-stat-value { font-size: 24px; font-weight: 800; line-height: 1; }
        .sc-stat-label { font-size: 12px; color: var(--muted); margin-top: 4px; font-weight: 500; }
        .sc-stat-detail { font-size: 11px; color: var(--muted2); margin-top: 2px; }

        /* Act tabs */
        .sc-tabs { display: flex; gap: 4px; margin-bottom: 18px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); padding: 4px; width: fit-content; }
        .sc-tab { padding: 7px 18px; border-radius: var(--r-md); font-size: 13px; font-weight: 600; cursor: pointer; color: var(--muted); border: 1px solid transparent; background: transparent; transition: all 0.15s; }
        .sc-tab:hover { color: var(--text); background: var(--surface2); }
        .sc-tab-active { background: var(--surface2); color: var(--text); border-color: var(--border2); }

        /* AI Panel */
        .sc-ai-panel { background: var(--surface); border: 1px solid var(--border2); border-radius: var(--r-xl); padding: 20px; margin-bottom: 22px; animation: scSlideDown 0.2s ease; }
        @keyframes scSlideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .sc-ai-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
        .sc-ai-title { font-size: 14px; font-weight: 700; color: var(--text); }
        .sc-ai-badge { background: rgba(245,158,11,0.15); color: #f59e0b; font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.1em; }
        .sc-ai-textarea { width: 100%; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-md); color: var(--text); font-size: 13px; padding: 10px 12px; resize: none; outline: none; font-family: inherit; transition: border-color 0.15s; }
        .sc-ai-textarea:focus { border-color: #f59e0b; }
        .sc-ai-textarea::placeholder { color: var(--muted2); }
        .sc-ai-row { display: flex; align-items: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
        .sc-chip { display: inline-flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; background: var(--surface2); border: 1px solid var(--border2); color: var(--muted); cursor: pointer; transition: all 0.15s; }
        .sc-chip:hover { background: rgba(245,158,11,0.12); border-color: rgba(245,158,11,0.4); color: #f59e0b; }

        /* Body layout */
        .sc-body { display: grid; grid-template-columns: 1fr 200px; gap: 20px; align-items: start; }
        @media (max-width: 900px) {
          .sc-body { grid-template-columns: 1fr; }
          .sc-sidebar { order: 2; }
          .sc-stats { grid-template-columns: repeat(2, 1fr); }
        }

        /* Script editor */
        .sc-editor { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-xl); overflow: hidden; }
        .sc-editor-toolbar { display: flex; align-items: center; gap: 6px; padding: 10px 14px; border-bottom: 1px solid var(--border); background: var(--surface2); }
        .sc-editor-title { font-size: 12px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em; flex: 1; }

        /* Script lines */
        .sc-line-group { position: relative; }
        .sc-line { display: flex; align-items: stretch; position: relative; border-bottom: 1px solid var(--border); transition: background 0.12s; }
        .sc-line:last-child { border-bottom: none; }
        .sc-line:hover { background: rgba(255,255,255,0.025); }
        .sc-line:hover .sc-line-actions { opacity: 1; pointer-events: all; }
        .sc-line-border { width: 4px; flex-shrink: 0; border-radius: 0; }
        .sc-line-content { flex: 1; padding: 12px 16px 12px 14px; min-width: 0; }
        .sc-line-actions { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); display: flex; gap: 4px; opacity: 0; pointer-events: none; transition: opacity 0.15s; background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-md); padding: 3px; box-shadow: var(--shadow-md); }

        /* Scene heading */
        .sc-scene-heading { font-family: 'Courier New', Courier, monospace; font-size: 13px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #f59e0b; }
        /* Action */
        .sc-action { font-size: 13px; color: var(--text); line-height: 1.6; }
        /* Dialogue */
        .sc-dialogue { padding-left: 40px; padding-right: 40px; }
        .sc-speaker { font-size: 11px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: #10b981; margin-bottom: 2px; }
        .sc-dialogue-text { font-size: 13px; color: var(--text); line-height: 1.5; }
        /* Transition */
        .sc-transition { font-family: 'Courier New', Courier, monospace; font-size: 12px; font-weight: 700; text-transform: uppercase; text-align: right; color: #ec4899; letter-spacing: 0.08em; }

        /* Edit mode */
        .sc-edit-textarea { width: 100%; background: var(--surface2); border: 1px solid #f59e0b; border-radius: var(--r-md); color: var(--text); font-size: 13px; padding: 8px 10px; resize: none; outline: none; font-family: inherit; line-height: 1.5; }
        .sc-edit-actions { display: flex; gap: 6px; margin-top: 6px; }

        /* Add line row */
        .sc-add-row { padding: 14px 18px; border-top: 1px solid var(--border); background: var(--surface2); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .sc-add-label { font-size: 12px; color: var(--muted); font-weight: 600; margin-right: 4px; }
        .sc-add-btn { display: inline-flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; cursor: pointer; border: 1px solid var(--border2); background: var(--surface); color: var(--muted); transition: all 0.15s; }
        .sc-add-btn:hover { color: var(--text); border-color: var(--border2); background: var(--surface2); }

        /* Sidebar */
        .sc-sidebar { display: flex; flex-direction: column; gap: 14px; }
        .sc-panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg); overflow: hidden; }
        .sc-panel-header { padding: 12px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 6px; }
        .sc-panel-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); }
        .sc-panel-body { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }

        /* Sidebar act card */
        .sc-act-card { }
        .sc-act-name { font-size: 12px; font-weight: 700; color: var(--text); margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between; }
        .sc-act-meta { font-size: 11px; color: var(--muted); display: flex; flex-direction: column; gap: 2px; }
        .sc-act-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 5px; vertical-align: middle; }
        .sc-act-sep { border: none; border-top: 1px solid var(--border); margin: 2px 0; }

        /* Sidebar stat row */
        .sc-sidebar-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; }
        .sc-sidebar-label { color: var(--muted); }
        .sc-sidebar-value { font-weight: 700; color: var(--text); }
        .sc-sidebar-badge { font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 20px; }
      `}</style>

      <div className="sc-root">
        <div className="sc-inner">

          {/* ── Header ── */}
          <div className="sc-header">
            <div className="sc-header-left">
              <div className="sc-eyebrow">Draft Pages</div>
              <h1 className="sc-title">Script</h1>
              <p className="sc-subtitle">
                Write, structure, and review the story script with scene-aware notes and production-ready breakdowns.
              </p>
            </div>
            <div className="sc-header-right">
              <label className="sc-btn" style={{ cursor: "pointer" }} title="Import a .txt or .fountain script file">
                <Upload size={14} /> Import
                <input
                  type="file"
                  accept=".txt,.fountain,.fdx"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const text = ev.target?.result as string ?? "";
                      const lines = text.split("\n").filter(l => l.trim()).map((l, i) => {
                        const trimmed = l.trim();
                        const type: "scene-heading"|"action"|"dialogue"|"transition" =
                          /^(INT\.|EXT\.|INT\/EXT\.)/i.test(trimmed) ? "scene-heading" :
                          /^(CUT TO:|FADE|SMASH CUT)/i.test(trimmed) ? "transition" :
                          /^[A-Z]{2,}$/.test(trimmed) ? "dialogue" : "action";
                        return { id: nextId++, act: "Act 1", type, text: trimmed, speaker: type === "dialogue" ? trimmed : undefined };
                      });
                      if (lines.length > 0) setScriptLines(prev => [...prev, ...lines]);
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                className="sc-btn sc-btn-amber"
                onClick={() => {
                  saveScriptLines(scriptLines);
                  const btn = document.getElementById("sc-save-btn");
                  if (btn) { btn.textContent = "Saved ✓"; setTimeout(() => { if (btn) btn.textContent = "Save"; }, 2000); }
                }}
                id="sc-save-btn"
              >
                <Save size={14} /> Save
              </button>
              <button
                className="sc-btn sc-btn-amber"
                onClick={() => openPabu()}
              >
                <Wand2 size={14} /> Draft with Pabu AI
              </button>
            </div>
          </div>

          {/* ── Stats ── */}
          <div className="sc-stats">
            {[
              { label: "Script Lines", value: scriptLines.length.toString(), detail: "Current draft", color: "#f59e0b" },
              { label: "Scenes", value: totalScenes.toString(), detail: "Scene headings", color: "#3b82f6" },
              { label: "Speaking Roles", value: speakingRoles.toString(), detail: "Named speakers", color: "#10b981" },
              { label: "Runtime", value: "~8m", detail: "Estimated", color: "#a78bfa" },
            ].map((s) => (
              <div className="sc-stat" key={s.label} style={{ borderTop: `3px solid ${s.color}` }}>
                <div className="sc-stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="sc-stat-label">{s.label}</div>
                <div className="sc-stat-detail">{s.detail}</div>
              </div>
            ))}
          </div>

          {/* ── Act Tabs ── */}
          <div className="sc-tabs">
            {ACT_TABS.map((tab) => (
              <button
                key={tab}
                className={`sc-tab${activeAct === tab ? " sc-tab-active" : ""}`}
                onClick={() => setActiveAct(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* AI panel replaced with modal — trigger in header */}

          {/* ── Body: editor + sidebar ── */}
          <div className="sc-body">

            {/* ── Script Editor ── */}
            <div className="sc-editor">
              <div className="sc-editor-toolbar">
                <FileText size={14} color="var(--muted)" />
                <span className="sc-editor-title">
                  {activeAct === "All" ? "Full Script" : activeAct} — {visibleLines.length} line{visibleLines.length !== 1 ? "s" : ""}
                </span>
                <button className="sc-btn-icon" title="Bold"><Bold size={13} /></button>
                <button className="sc-btn-icon" title="Italic"><Italic size={13} /></button>
                <button className="sc-btn-icon" title="Align"><AlignLeft size={13} /></button>
              </div>

              <div className="sc-line-group">
                {visibleLines.map((line) => {
                  const borderColor = LINE_COLORS[line.type];
                  const isEditing = editingLine === line.id;
                  return (
                    <div className="sc-line" key={line.id}>
                      <div
                        className="sc-line-border"
                        style={{ background: borderColor }}
                      />
                      <div className="sc-line-content">
                        {isEditing ? (
                          <>
                            <textarea
                              ref={editRef}
                              className="sc-edit-textarea"
                              rows={3}
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  commitEdit(line.id);
                                }
                                if (e.key === "Escape") cancelEdit();
                              }}
                            />
                            <div className="sc-edit-actions">
                              <button
                                className="sc-btn sc-btn-sm sc-btn-amber"
                                onClick={() => commitEdit(line.id)}
                              >
                                <Check size={12} /> Save
                              </button>
                              <button
                                className="sc-btn sc-btn-sm"
                                onClick={cancelEdit}
                              >
                                <X size={12} /> Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <LineDisplay line={line} />
                        )}
                      </div>
                      {!isEditing && (
                        <div className="sc-line-actions">
                          <button
                            className="sc-btn-icon"
                            title="Edit"
                            onClick={() => startEdit(line)}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            className="sc-btn-icon sc-btn-icon-danger"
                            title="Delete"
                            onClick={() => deleteLine(line.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ── Add Line Row ── */}
              <div className="sc-add-row">
                <Plus size={13} color="var(--muted)" />
                <span className="sc-add-label">Add line:</span>
                {ADD_LINE_TYPES.map((type) => (
                  <button
                    key={type}
                    className="sc-add-btn"
                    style={{ borderLeftColor: LINE_COLORS[type], borderLeftWidth: 3 }}
                    onClick={() => addLine(type)}
                  >
                    {LINE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Sidebar ── */}
            <aside className="sc-sidebar">
              <div className="sc-panel">
                <div className="sc-panel-header">
                  <FileText size={12} color="var(--muted)" />
                  <span className="sc-panel-title">Structure</span>
                </div>
                <div className="sc-panel-body">
                  {acts.map((act, i) => {
                    const colors = ["#3b82f6", "#f59e0b", "#10b981"];
                    const c = colors[i];
                    return (
                      <div key={act} className="sc-act-card">
                        <div className="sc-act-name">
                          <span>
                            <span className="sc-act-dot" style={{ background: c }} />
                            {act}
                          </span>
                          <ChevronRight size={12} color="var(--muted2)" />
                        </div>
                        <div className="sc-act-meta">
                          <span>{sceneCount(act)} scene{sceneCount(act) !== 1 ? "s" : ""}</span>
                          <span>{lineCount(act)} lines · ~{Math.round(lineCount(act) * 0.7)}m</span>
                        </div>
                        {i < acts.length - 1 && <hr className="sc-act-sep" style={{ marginTop: 8 }} />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="sc-panel">
                <div className="sc-panel-header">
                  <Sparkles size={12} color="var(--muted)" />
                  <span className="sc-panel-title">Stats</span>
                </div>
                <div className="sc-panel-body">
                  {[
                    { label: "Avg scene", value: "0:56" },
                    { label: "Locations", value: "2" },
                    { label: "Density", value: "Medium", badge: true, badgeColor: "rgba(245,158,11,0.15)", badgeText: "#f59e0b" },
                    { label: "AI notes", value: "4 open", badge: true, badgeColor: "rgba(239,68,68,0.12)", badgeText: "#ef4444" },
                  ].map((row) => (
                    <div className="sc-sidebar-row" key={row.label}>
                      <span className="sc-sidebar-label">{row.label}</span>
                      {row.badge ? (
                        <span
                          className="sc-sidebar-badge"
                          style={{ background: row.badgeColor, color: row.badgeText }}
                        >
                          {row.value}
                        </span>
                      ) : (
                        <span className="sc-sidebar-value">{row.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>

        </div>
      </div>

      {/* ══════════════════════════════════════════════
          PABU AI — SCRIPT DRAFT MODAL
      ══════════════════════════════════════════════ */}
      {pabuOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(8,6,18,0.72)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={(e) => { if (e.target === e.currentTarget) closePabu(); }}
          role="dialog" aria-modal="true"
        >
          <div style={{ position: "relative", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 20, width: "100%", maxWidth: 640, maxHeight: "92vh", overflowY: "auto", display: "flex", flexDirection: "column", boxShadow: "0 24px 80px rgba(0,0,0,0.4)", animation: "sc-modal-in 0.22s cubic-bezier(0.34,1.3,0.64,1)" }}>
            <style>{`@keyframes sc-modal-in{from{opacity:0;transform:scale(.94) translateY(12px)}to{opacity:1;transform:none}} @keyframes sc-spin{to{transform:rotate(360deg)}} @keyframes sc-shimmer{0%,100%{opacity:.4}50%{opacity:.9}} @keyframes sc-fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "18px 20px 16px", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, background: "var(--surface)", zIndex: 2, borderRadius: "20px 20px 0 0" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: "linear-gradient(135deg,#f59e0b,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Wand2 size={18} color="#fff" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Pabu AI — Script Drafter</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>Describe a scene or beat — Pabu writes the draft pages</div>
              </div>
              <span style={{ fontSize: 10, fontWeight: 700, color: "#22c55e", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: 99, padding: "3px 9px", flexShrink: 0 }}>● Active</span>
              <button onClick={closePabu} style={{ width: 34, height: 34, borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}><X size={16} /></button>
            </div>

            {/* Body */}
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Prompt */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>Describe the scene or beat</span>
                  <button
                    onClick={() => handlePabuGenerate()}
                    disabled={!pabuPrompt.trim() || pabuLoading}
                    style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 99, background: "linear-gradient(135deg,#f59e0b,#ef4444)", color: "#fff", border: "none", cursor: "pointer", opacity: !pabuPrompt.trim() || pabuLoading ? 0.45 : 1 }}
                  >
                    Draft ↵
                  </button>
                </div>
                <div style={{ position: "relative" }}>
                  <textarea
                    ref={pabuRef}
                    style={{ width: "100%", background: "var(--surface2)", border: "1.5px solid var(--border2)", borderRadius: 12, color: "var(--text)", fontSize: 14, fontFamily: "inherit", padding: "14px 48px 14px 16px", resize: "none", minHeight: 110, outline: "none", lineHeight: 1.6, boxSizing: "border-box" }}
                    placeholder={'Describe the scene, conflict, or character moment…\n\nExample: "Write the confrontation between hero and villain at the climax"'}
                    value={pabuPrompt}
                    onChange={(e) => setPabuPrompt(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); handlePabuGenerate(); } }}
                    rows={4}
                  />
                  <button onClick={handlePabuMic} style={{ position: "absolute", top: 12, right: 12, width: 30, height: 30, borderRadius: "50%", background: pabuRecording ? "linear-gradient(135deg,#f59e0b,#ef4444)" : "var(--surface3)", border: "1.5px solid var(--border2)", color: pabuRecording ? "#fff" : "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    {pabuRecording ? <MicOff size={12} /> : <Mic size={12} />}
                  </button>
                </div>
              </div>

              {/* Quick prompts */}
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--muted2)", marginBottom: 6 }}>Quick prompts</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {SC_QUICK_PROMPTS.map((q) => (
                    <button key={q} onClick={() => { setPabuPrompt(q); pabuRef.current?.focus(); }}
                      style={{ display: "flex", alignItems: "center", gap: 8, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10, padding: "7px 12px", fontSize: 12, color: "var(--text2)", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}>
                      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b", flexShrink: 0, display: "inline-block" }} /> {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                {[
                  { label: "Act",        val: pabuAct,  set: setPabuAct,  opts: SC_ACTS },
                  { label: "Scene Type", val: pabuType, set: setPabuType, opts: SC_TYPES },
                  { label: "Tone",       val: pabuTone, set: setPabuTone, opts: SC_TONES },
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
                onClick={() => handlePabuGenerate()}
                disabled={!pabuPrompt.trim() || pabuLoading}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, background: "linear-gradient(135deg,#f59e0b,#ef4444)", color: "#fff", border: "none", borderRadius: 12, padding: "15px 20px", fontSize: 15, fontWeight: 700, cursor: pabuLoading || !pabuPrompt.trim() ? "not-allowed" : "pointer", opacity: pabuLoading || !pabuPrompt.trim() ? 0.5 : 1, fontFamily: "inherit" }}
              >
                {pabuLoading
                  ? <><span style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "sc-spin 0.7s linear infinite", display: "inline-block" }} /> Pabu is drafting…</>
                  : <><Sparkles size={16} /> Draft Pages</>}
              </button>

              {/* Skeleton */}
              {pabuLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[60, 80, 45, 70, 55].map((w, i) => (
                    <div key={i} style={{ height: 10, borderRadius: 99, background: "var(--surface2)", width: `${w}%`, animation: "sc-shimmer 1.6s ease-in-out infinite" }} />
                  ))}
                </div>
              )}

              {/* Result — screenplay format */}
              {pabuResult && !pabuLoading && (
                <div style={{ background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 16, overflow: "hidden", animation: "sc-fadein .3s ease" }}>
                  <div style={{ background: "linear-gradient(135deg,#78350f 0%,#f59e0b 60%,#ef4444 100%)", padding: "14px 20px 12px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                      <Sparkles size={10} /> Draft by Pabu AI
                    </p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>{pabuResult.title}</p>
                    <p style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>{pabuResult.act}</p>
                  </div>
                  {/* Screenplay block */}
                  <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 12, fontFamily: "'Courier New', monospace" }}>
                    <div>
                      <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#f59e0b", marginBottom: 4 }}>Scene Heading</p>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "#f59e0b", letterSpacing: "0.04em" }}>{pabuResult.sceneHeading}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#3b82f6", marginBottom: 4 }}>Action</p>
                      <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7 }}>{pabuResult.actionLine}</p>
                    </div>
                    {pabuResult.dialogue.map((d, i) => (
                      <div key={i} style={{ paddingLeft: 32 }}>
                        <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "#10b981", marginBottom: 2 }}>{d.speaker}</p>
                        <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.6 }}>{d.line}</p>
                      </div>
                    ))}
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: 12, fontWeight: 700, color: "#ec4899", letterSpacing: "0.06em" }}>{pabuResult.transition}</p>
                    </div>
                    <div style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ fontSize: 11, color: "#f59e0b", fontFamily: "inherit" }}>💡 {pabuResult.notes}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, padding: "14px 20px 18px", borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
                    <button onClick={insertDraftIntoScript} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "linear-gradient(135deg,#f59e0b,#ef4444)", color: "#fff", border: "none", fontFamily: "inherit" }}>
                      <Plus size={14} /> Insert into Script
                    </button>
                    <button onClick={handlePabuCopy} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border2)", fontFamily: "inherit" }}>
                      {pabuCopied ? <Check size={14} /> : <Copy size={14} />} {pabuCopied ? "Copied!" : "Copy"}
                    </button>
                    <button onClick={() => handlePabuGenerate()} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, padding: "9px 14px", borderRadius: 10, cursor: "pointer", background: "var(--surface)", color: "var(--text2)", border: "1px solid var(--border2)", fontFamily: "inherit" }}>
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── LineDisplay subcomponent ────────────────────────────────────────────────

function LineDisplay({ line }: { line: ScriptLine }) {
  if (line.type === "scene-heading") {
    return <div className="sc-scene-heading">{line.text}</div>;
  }
  if (line.type === "action") {
    return <div className="sc-action">{line.text}</div>;
  }
  if (line.type === "dialogue") {
    return (
      <div className="sc-dialogue">
        {line.speaker && <div className="sc-speaker">{line.speaker}</div>}
        <div className="sc-dialogue-text">{line.text}</div>
      </div>
    );
  }
  if (line.type === "transition") {
    return <div className="sc-transition">{line.text}</div>;
  }
  return null;
}
