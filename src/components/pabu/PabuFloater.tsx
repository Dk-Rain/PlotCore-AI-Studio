"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  X, Send, RefreshCw, Minimize2,
  Wand2, Film, Users, FileText, BarChart2,
  Mic, MicOff, Volume2, VolumeX, MonitorPlay,
} from "lucide-react";
import { usePabu } from "@/context/PabuContext";

/* ── Types ──────────────────────────────────────────── */
interface Message {
  id: string;
  role: "pabu" | "user";
  text: string;
  ts: Date;
}

/* ── PABU context-aware suggestions keyed by route ─── */
const ROUTE_SUGGESTIONS: Record<string, string[]> = {
  "/dashboard":    ["Summarise my projects", "What should I work on next?", "Review story consistency"],
  "/characters":   ["Suggest a new character for my story", "Check character consistency", "Generate character backstory"],
  "/voices":       ["Match a voice to my hero", "Suggest voice tone for the villain", "Check lip-sync issues"],
  "/worlds":       ["Describe a world for a sci-fi epic", "Generate lore for The Lost Kingdom", "What locations need more detail?"],
  "/script":       ["Review my script for plot holes", "Suggest a dialogue for scene 3", "Improve the opening line"],
  "/scenes":       ["Plan scene transitions", "Suggest camera angles for the chase", "List scenes that need reshooting"],
  "/storyboard":   ["Describe visual beats for act 2", "Suggest mood boards", "Check visual pacing"],
  "/generate":     ["Best render setting for social media?", "Optimise for 4K output", "Estimate render time"],
  "/render-queue": ["Check queue priority", "Why is my render slow?", "Optimise batch order"],
  "/ai-director":  ["Run a full project review", "Fix all auto-fixable issues", "What's my quality score?"],
  "/analytics":    ["Summarise audience data", "Which project performs best?", "Suggest improvements"],
  "/export":       ["Best format for YouTube?", "Export with captions", "Prepare TV deliverables"],
  "/share":        ["Create a campaign link", "Share to social media", "Generate publish checklist"],
  "/story-ideas":  ["Give me 3 animated film ideas", "What's trending in animation?", "Develop a kids adventure concept"],
  "/projects":     ["List all my projects", "Which project is overdue?", "Start a new project"],
};

const DEFAULT_SUGGESTIONS = [
  "What can you help me with?",
  "Review my latest project",
  "Generate a story idea",
];

/* ── Simulated PABU responses ─────────────────────── */
function getPabuReply(userText: string, route: string): string {
  const t = userText.toLowerCase();

  if (t.includes("hello") || t.includes("hi") || t.includes("hey"))
    return "PABU online. AI Creative Director — v2.1.0 · All systems nominal. I'm monitoring your project stack: characters, voices, scenes, and story logic. What directive shall I execute?";

  if (t.includes("idea") || t.includes("story"))
    return "Concept generated: **The Last Cartographer** — a young map-maker discovers her drawings come to life, pulling her into a world only she can navigate. Estimated runtime: 8–12 min. Genres: adventure / mystery. Initiating script outline?";

  if (t.includes("character") || t.includes("cast"))
    return "Scan complete. Found **3 inconsistencies** in *The Lost Kingdom* — outfit delta in scenes 3 & 7, eye-colour mismatch for Sarah in flashback. Auto-patch available. Confirm execution?";

  if (t.includes("script") || t.includes("dialogue"))
    return "Script analysis — *Galactic Odyssey* Act 2 flagged: exposition density 74% above threshold. Recommended fix: replace briefing scene with visual narrative (alien fleet arrival). Queuing rewrite module?";

  if (t.includes("render") || t.includes("export") || t.includes("queue"))
    return "Queue status: 4 jobs active. *Dragon's Legacy* sc.1–5 at 68% — ETA 14 min. Advisory: *Neon Warriors* has 2 unresolved audio faults. Recommend deprioritise until resolved. Override?";

  if (t.includes("voice") || t.includes("audio") || t.includes("lip"))
    return "Audio diagnostics — 240ms lip-sync offset detected in *Lost Kingdom* sc.2. Voice profile drift detected for David across 3 scenes. One-pass recalibration available. Execute?";

  if (t.includes("review") || t.includes("check") || t.includes("scan") || t.includes("quality"))
    return "Full project review complete. Score: **72 / 100**\n\n● 2 errors (voice mismatch, scene transition)\n● 2 warnings (outfit delta, lip-sync)\n● 2 checks passed\n\n3 issues auto-fixable. Initiate patch sequence?";

  if (t.includes("fix") || t.includes("auto"))
    return "Patch sequence executed:\n  ✓ Lip-sync recalibrated — sc.2\n  ✓ Voice profile normalised — David\n  ✓ Cross-dissolve applied — sc.6→7\n\nScore updated: **87 / 100** · 2 manual items remain.";

  if (t.includes("analytics") || t.includes("audience") || t.includes("perform"))
    return "Analytics report: *Galactic Odyssey* leads with 4.2× completion rate. *Jungle Quest* shows drop-off at 6:00 mark (act 3). Recommendation: tighten act 3 pacing by ~40s. Generate revised beat-sheet?";

  if (t.includes("world") || t.includes("lore") || t.includes("environment"))
    return "World audit — *Lost Kingdom*: 3 world files indexed. Eastern forest biome missing lighting profile. Recommendation: golden-hour palette, contrast ratio 3:1 against castle scenes. Generate world descriptor?";

  if (t.includes("publish") || t.includes("share") || t.includes("campaign"))
    return "Publishing pipeline ready for *Lost Kingdom*:\n  [1] Social teaser — 60s cut\n  [2] Full film — 8m 24s\n  [3] BTS reel — 3m\n\nCaption generation + platform thumbnails queued. Proceed?";

  if (route.includes("dashboard"))
    return "Dashboard scan: 10 projects active. *Galactic Odyssey* has no commits in 72h. Last open scene: Act 2 / Scene 4. Drafting continuation module — want to resume?";

  return "Directive received. Cross-referencing story logic, visual continuity, and audio timing against all project files. Processing… I will surface any anomalies requiring attention.";
}

/* ══════════════════════════════════════════════════════
   COMPONENT
   ══════════════════════════════════════════════════════ */
export function PabuFloater() {
  const {
    open, setOpen, toggle,
    username, hasGreeted, setHasGreeted,
    voiceResponsesEnabled, setVoiceResponsesEnabled,
    isSpeaking, setIsSpeaking,
    pabuLiveEnabled, liveInsight,
  } = usePabu();
  const pathname = usePathname();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      role: "pabu",
      text: username
        ? `Hi ${username}! I'm Pabu, your AI Creative Director. I'm watching over your entire studio. What are we working on today?`
        : "Hi! I'm Pabu, your AI Creative Director. I'm watching over your entire studio. What are we working on today?",
      ts: new Date(),
    },
  ]);
  const [input,     setInput]     = useState("");
  const [thinking,  setThinking]  = useState(false);
  const [minimised, setMinimised] = useState(false);

  // ── Voice recording state ──
  const [isRecording,    setIsRecording]    = useState(false);
  const [micError,       setMicError]       = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef   = useRef<Blob[]>([]);

  // ── TTS utterance ref ──
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  /* Auto-scroll on new message */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  /* Focus input when panel opens */
  useEffect(() => {
    if (open && !minimised) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, minimised]);

  /* ── Proactive voice greeting on first entry ── */
  useEffect(() => {
    if (hasGreeted) return;
    setHasGreeted(true);

    const greetingText = username
      ? `Hi ${username}, welcome to PlotCore Studio! I'm Pabu, your AI Creative Director. I'm connected to your characters, voices, worlds, scripts, scenes, and render queue. Just tap the microphone or type to talk to me anytime.`
      : "Welcome to PlotCore Studio! I'm Pabu, your AI Creative Director. Just tap the microphone or type to talk to me anytime.";

    // Speak the greeting with a short delay so the page has loaded
    const timer = setTimeout(() => {
      speakText(greetingText);
    }, 1800);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── TTS: speak text via browser SpeechSynthesis (free, no API key needed) ── */
  const speakText = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate   = 1.0;
    utterance.pitch  = 1.05;
    utterance.volume = 1.0;

    // Prefer a natural English voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
    ) ?? voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend   = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [setIsSpeaking]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, [setIsSpeaking]);

  const suggestions = ROUTE_SUGGESTIONS[pathname] ?? DEFAULT_SUGGESTIONS;

  /* ── Send a message (text or transcribed voice) ── */
  const sendMessage = useCallback((text: string, isVoice = false) => {
    if (!text.trim() || thinking) return;

    const userMsg: Message = {
      id:   Date.now().toString(),
      role: "user",
      text: text.trim(),
      ts:   new Date(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);

    const delay = 800 + Math.random() * 700;
    setTimeout(() => {
      const reply = getPabuReply(text, pathname);
      setMessages((m) => [
        ...m,
        { id: (Date.now() + 1).toString(), role: "pabu", text: reply, ts: new Date() },
      ]);
      setThinking(false);

      // Speak the reply if voice responses are enabled or if the user spoke
      if (voiceResponsesEnabled || isVoice) {
        // Strip markdown for speech
        const spoken = reply.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*/g, "");
        speakText(spoken);
      }
    }, delay);
  }, [thinking, pathname, voiceResponsesEnabled, speakText]);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    stopSpeaking();
    setMessages([{
      id: "init-reset",
      role: "pabu",
      text: `Chat cleared. I'm still here${username ? `, ${username}` : ""}. What do you need?`,
      ts: new Date(),
    }]);
  };

  /* ── Start microphone recording ── */
  const startRecording = useCallback(async () => {
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });

        // Try Web Speech API first (free, instant, no backend needed)
        // The MediaRecorder path is only needed for server-side STT fallback
        transcribeWithWebSpeech();
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError("Microphone access denied. Please allow microphone permissions.");
    }
  }, []);

  /* ── Stop recording ── */
  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  }, []);

  /* ── Web Speech API transcription (runs in the browser, no API key needed) ── */
  const transcribeWithWebSpeech = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicError("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript: string = event.results[0][0].transcript;
      if (transcript.trim()) {
        sendMessage(transcript, true);
      }
    };

    recognition.onerror = () => {
      setMicError("Could not understand audio. Please try again.");
    };

    recognition.start();
  }, [sendMessage]);

  /* ── Mic button: hold to record using Web Speech API directly ── */
  const handleMicClick = useCallback(() => {
    if (isRecording) {
      stopRecording();
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      // Use browser-native STT — simplest & most reliable
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;

      recognition.onstart  = () => { setIsRecording(true); setMicError(""); };
      recognition.onend    = () => setIsRecording(false);
      recognition.onerror  = () => { setIsRecording(false); setMicError("Could not understand. Try again."); };
      recognition.onresult = (event: any) => {
        const transcript: string = event.results[0][0].transcript;
        if (transcript.trim()) sendMessage(transcript, true);
      };

      recognition.start();
    } else {
      // Fallback: MediaRecorder → server-side STT
      startRecording();
    }
  }, [isRecording, stopRecording, startRecording, sendMessage]);

  /* Render markdown-lite: **bold**, newline */
  function renderText(text: string) {
    return text.split("\n").map((line, li) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      const rendered = parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**")
          ? <strong key={i}>{p.slice(2, -2)}</strong>
          : p
      );
      return <span key={li} className="pabu-line">{rendered}</span>;
    });
  }

  const routeLabel = pathname.split("/").filter(Boolean)[0] ?? "dashboard";
  const ctxLabel   = routeLabel.charAt(0).toUpperCase() + routeLabel.slice(1).replace(/-/g, " ");

  return (
    <>
      {/* ── Backdrop (mobile) ── */}
      {open && !minimised && (
        <div className="pabu-backdrop" onClick={() => setOpen(false)} aria-hidden />
      )}

      {/* ══ Floating Button ══ */}
      <button
        className={`pabu-fab${open ? " pabu-fab--active" : ""}`}
        onClick={toggle}
        aria-label={open ? "Close PABU AI Director" : "Open PABU AI Director"}
        title={open ? "Close PABU" : "Open PABU AI Director"}
      >
        <span className="pabu-fab__pulse" aria-hidden />
        <div className="pabu-fab__inner">
          <Image
            src="/plotcore-logo.png"
            alt="PABU"
            width={30}
            height={30}
            className="pabu-fab__img"
            priority
          />
        </div>
        {!open && <span className="pabu-fab__badge" aria-label="PABU active">AI</span>}
      </button>

      {/* ══ Chat Panel ══ */}
      <div
        className={[
          "pabu-panel",
          open      ? "pabu-panel--open" : "",
          minimised ? "pabu-panel--min"  : "",
        ].join(" ")}
        role="dialog"
        aria-label="PABU AI Director"
        aria-modal="true"
      >
        {/* ── Header ── */}
        <div className="pabu-panel__hd">
          <div className="pabu-panel__hd-left">
            <div className="pabu-panel__avatar">
              <Image src="/plotcore-logo.png" alt="" width={28} height={28} className="pabu-panel__avatar-img" />
              <span className="pabu-panel__status-dot" aria-hidden />
            </div>
            <div>
              <div className="pabu-panel__name">
                Pabu <span className="pabu-panel__name-tag">AI Director</span>
                {pabuLiveEnabled && (
                  <span className="pabu-panel__live-badge" title="Pabu Live is active — screen observation on">
                    <MonitorPlay size={9} /> LIVE
                  </span>
                )}
              </div>
              <div className="pabu-panel__ctx">
                <span className="pabu-panel__ctx-live" aria-hidden>●</span>
                <span>{ctxLabel}</span>
                <span className="pabu-panel__ctx-sep">·</span>
                <span className="pabu-panel__ctx-online">Online</span>
              </div>
            </div>
          </div>
          <div className="pabu-panel__hd-actions">
            {/* Voice responses toggle */}
            <button
              className={`pabu-panel__icon-btn${voiceResponsesEnabled ? " pabu-panel__icon-btn--voice-on" : ""}`}
              onClick={() => {
                if (voiceResponsesEnabled) stopSpeaking();
                setVoiceResponsesEnabled(!voiceResponsesEnabled);
              }}
              title={voiceResponsesEnabled ? "Voice responses ON — click to turn off" : "Turn on voice responses"}
              aria-pressed={voiceResponsesEnabled}
            >
              {voiceResponsesEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button className="pabu-panel__icon-btn" onClick={clearChat} title="Clear chat">
              <RefreshCw size={14} />
            </button>
            <button className="pabu-panel__icon-btn" onClick={() => setMinimised((v) => !v)} title={minimised ? "Expand" : "Minimise"}>
              <Minimize2 size={14} />
            </button>
            <button className="pabu-panel__icon-btn pabu-panel__close-btn" onClick={() => setOpen(false)} title="Close">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Body — hidden when minimised */}
        {!minimised && (
          <>
            {/* Capability pills */}
            <div className="pabu-caps">
              {[
                { icon: Film,      label: "Scenes"     },
                { icon: Users,     label: "Characters" },
                { icon: FileText,  label: "Script"     },
                { icon: Wand2,     label: "Generate"   },
                { icon: BarChart2, label: "Analytics"  },
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  className="pabu-cap-pill"
                  onClick={() => sendMessage(`Tell me about ${label.toLowerCase()} in my projects`)}
                >
                  <Icon size={11} /> {label}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="pabu-messages" role="log" aria-live="polite">
              {messages.map((msg) => (
                <div key={msg.id} className={`pabu-msg pabu-msg--${msg.role}`}>
                  {msg.role === "pabu" && (
                    <div className="pabu-msg__avatar" aria-hidden>
                      <Image src="/plotcore-logo.png" alt="" width={22} height={22} className="pabu-msg__avatar-img" />
                    </div>
                  )}
                  <div className="pabu-msg__bubble">
                    {renderText(msg.text)}
                  </div>
                </div>
              ))}

              {thinking && (
                <div className="pabu-msg pabu-msg--pabu">
                  <div className="pabu-msg__avatar" aria-hidden>
                    <Image src="/plotcore-logo.png" alt="" width={22} height={22} className="pabu-msg__avatar-img" />
                  </div>
                  <div className="pabu-msg__bubble pabu-msg__bubble--thinking">
                    <span className="pabu-dot" />
                    <span className="pabu-dot" />
                    <span className="pabu-dot" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            <div className="pabu-suggestions">
              <p className="pabu-suggestions__label">Suggested</p>
              <div className="pabu-suggestions__chips">
                {suggestions.slice(0, 3).map((s) => (
                  <button key={s} className="pabu-suggestion" onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Mic error banner */}
            {micError && (
              <div className="pabu-mic-error" role="alert">
                {micError}
              </div>
            )}

            {/* Speaking indicator */}
            {isSpeaking && (
              <div className="pabu-speaking-bar">
                <span className="pabu-speaking-wave" aria-hidden>
                  {[0,1,2,3,4].map((i) => <span key={i} className="pabu-wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />)}
                </span>
                <span>Pabu is speaking…</span>
                <button className="pabu-stop-speaking" onClick={stopSpeaking} aria-label="Stop speaking">
                  <VolumeX size={12} />
                </button>
              </div>
            )}

            {/* Input */}
            <div className="pabu-input-row">
              {/* Mic button */}
              <button
                className={`pabu-mic-btn${isRecording ? " pabu-mic-btn--recording" : ""}`}
                onClick={handleMicClick}
                title={isRecording ? "Stop recording" : "Speak to Pabu"}
                aria-label={isRecording ? "Stop voice recording" : "Start voice recording"}
                disabled={thinking}
              >
                {isRecording ? <MicOff size={15} /> : <Mic size={15} />}
              </button>

              <input
                ref={inputRef}
                className="pabu-input"
                type="text"
                placeholder={isRecording ? "Listening…" : "Ask Pabu anything…"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={thinking || isRecording}
                aria-label="Message PABU"
                autoComplete="off"
              />
              <button
                className="pabu-send-btn"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || thinking || isRecording}
                aria-label="Send"
              >
                <Send size={14} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* ══ Styles ══ */}
      <style>{`
        /* ── FAB ── */
        .pabu-fab {
          position: fixed;
          bottom: 28px; right: 28px; z-index: 200;
          width: 58px; height: 58px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, #6d28d9 0%, #8b5cf6 60%, #ec4899 100%);
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 20px rgba(109,40,217,0.45), 0 2px 8px rgba(0,0,0,0.15);
          transition: transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s ease;
          outline: none; padding: 0; position: fixed;
        }
        .pabu-fab:hover {
          transform: scale(1.08) translateY(-2px);
          box-shadow: 0 8px 32px rgba(109,40,217,0.55), 0 4px 12px rgba(0,0,0,0.2);
        }
        .pabu-fab:active { transform: scale(0.95); }
        .pabu-fab--active {
          box-shadow: 0 4px 20px rgba(109,40,217,0.35);
        }

        /* Pulse ring */
        .pabu-fab__pulse {
          position: absolute; inset: -6px; border-radius: 50%;
          border: 2px solid rgba(139,92,246,0.4);
          animation: pabu-pulse 2.5s ease-out infinite;
          pointer-events: none;
        }
        @keyframes pabu-pulse {
          0%   { transform: scale(1);    opacity: 0.7; }
          100% { transform: scale(1.45); opacity: 0;   }
        }
        .pabu-fab--active .pabu-fab__pulse { animation: none; opacity: 0; }

        .pabu-fab__inner {
          width: 42px; height: 42px; border-radius: 50%;
          background: rgba(255,255,255,0.18);
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(4px);
        }
        .pabu-fab__img { border-radius: 50%; object-fit: cover; }

        /* Badge */
        .pabu-fab__badge {
          position: absolute; top: -3px; right: -3px; z-index: 5;
          background: #22c55e; color: #fff;
          font-size: 8px; font-weight: 800;
          padding: 2px 5px; border-radius: 99px;
          letter-spacing: 0.06em;
          border: 2px solid #fff;
          font-family: -apple-system, sans-serif;
        }

        /* ── Backdrop ── */
        .pabu-backdrop { display: none; }
        @media (max-width: 640px) {
          .pabu-backdrop {
            display: block; position: fixed; inset: 0; z-index: 198;
            background: rgba(0,0,0,0.4); backdrop-filter: blur(3px);
          }
        }

        /* ── Panel ── */
        .pabu-panel {
          position: fixed;
          bottom: 100px; right: 28px; z-index: 199;
          width: 380px; max-width: calc(100vw - 24px);
          border-radius: 20px;
          background: #ffffff;
          border: 1px solid #ede9fe;
          box-shadow:
            0 4px 6px rgba(0,0,0,0.04),
            0 20px 60px rgba(109,40,217,0.14),
            0 8px 32px rgba(0,0,0,0.08);
          display: flex; flex-direction: column;
          overflow: hidden;
          opacity: 0;
          transform: translateY(16px) scale(0.96);
          pointer-events: none;
          transition: opacity 0.22s ease, transform 0.22s cubic-bezier(.34,1.56,.64,1);
          transform-origin: bottom right;
          font-family: -apple-system, "Segoe UI", system-ui, sans-serif;
        }
        .pabu-panel--open {
          opacity: 1; transform: translateY(0) scale(1); pointer-events: all;
        }
        .pabu-panel--min {
          opacity: 1; transform: translateY(0) scale(1); pointer-events: all;
        }

        /* Header */
        .pabu-panel__hd {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px 12px;
          background: linear-gradient(135deg, #6d28d9 0%, #8b5cf6 60%, #ec4899 100%);
          flex-shrink: 0;
        }
        .pabu-panel__hd-left { display: flex; align-items: center; gap: 10px; }
        .pabu-panel__avatar {
          position: relative;
          width: 38px; height: 38px; border-radius: 50%;
          background: rgba(255,255,255,0.2);
          overflow: visible; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid rgba(255,255,255,0.5);
        }
        .pabu-panel__avatar-img { border-radius: 50%; object-fit: cover; }
        .pabu-panel__status-dot {
          position: absolute; bottom: 0px; right: 0px;
          width: 10px; height: 10px; border-radius: 50%;
          background: #22c55e;
          border: 2px solid #8b5cf6;
        }
        .pabu-panel__name {
          font-size: 14px; font-weight: 700; color: #fff;
          letter-spacing: 0.01em;
        }
        .pabu-panel__name-tag {
          font-size: 10px; font-weight: 500;
          color: rgba(255,255,255,0.75); margin-left: 6px;
          background: rgba(255,255,255,0.15);
          padding: 1px 7px; border-radius: 99px;
          letter-spacing: 0.03em;
        }
        .pabu-panel__live-badge {
          display: inline-flex; align-items: center; gap: 3px;
          font-size: 9px; font-weight: 800; letter-spacing: 0.07em;
          color: #86efac;
          background: rgba(34,197,94,0.2);
          border: 1px solid rgba(34,197,94,0.35);
          padding: 1px 7px; border-radius: 99px;
          margin-left: 6px;
          animation: live-badge-pulse 2.5s ease-in-out infinite;
        }
        @keyframes live-badge-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.65; }
        }
        .pabu-panel__ctx {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; color: rgba(255,255,255,0.75);
          margin-top: 2px;
        }
        .pabu-panel__ctx-live { color: #86efac; font-size: 8px; }
        .pabu-panel__ctx-sep { color: rgba(255,255,255,0.4); }
        .pabu-panel__ctx-online { color: #86efac; font-weight: 600; }

        .pabu-panel__hd-actions { display: flex; align-items: center; gap: 2px; }
        .pabu-panel__icon-btn {
          width: 30px; height: 30px; border-radius: 8px;
          background: rgba(255,255,255,0.12); border: none; cursor: pointer;
          color: rgba(255,255,255,0.85);
          display: flex; align-items: center; justify-content: center;
          transition: background 0.14s;
        }
        .pabu-panel__icon-btn:hover { background: rgba(255,255,255,0.22); color: #fff; }
        .pabu-panel__close-btn:hover { background: rgba(239,68,68,0.3); }
        .pabu-panel__icon-btn--voice-on {
          background: rgba(255,255,255,0.28);
          color: #fff;
          box-shadow: 0 0 0 2px rgba(255,255,255,0.4);
        }

        /* Capability pills */
        .pabu-caps {
          display: flex; flex-wrap: wrap; gap: 6px;
          padding: 12px 14px 10px;
          border-bottom: 1px solid #f3f0ff;
          flex-shrink: 0;
          background: #faf8ff;
        }
        .pabu-cap-pill {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 11px; font-weight: 600;
          padding: 5px 11px; border-radius: 99px;
          background: #fff; border: 1.5px solid #ede9fe;
          color: #6d28d9; cursor: pointer;
          transition: background 0.14s, border-color 0.14s, box-shadow 0.14s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .pabu-cap-pill:hover {
          background: #f5f3ff;
          border-color: #8b5cf6;
          box-shadow: 0 2px 8px rgba(109,40,217,0.15);
        }

        /* Messages */
        .pabu-messages {
          flex: 1; overflow-y: auto;
          padding: 14px 14px 8px;
          display: flex; flex-direction: column; gap: 12px;
          min-height: 200px; max-height: 300px;
          scroll-behavior: smooth;
          background: #fff;
        }
        .pabu-messages::-webkit-scrollbar { width: 4px; }
        .pabu-messages::-webkit-scrollbar-thumb { background: #e9d5ff; border-radius: 99px; }

        .pabu-msg { display: flex; align-items: flex-end; gap: 8px; }
        .pabu-msg--user { flex-direction: row-reverse; }

        .pabu-msg__avatar {
          width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          display: flex; align-items: center; justify-content: center;
          overflow: hidden;
          border: 1.5px solid #ede9fe;
        }
        .pabu-msg__avatar-img { border-radius: 50%; object-fit: cover; }

        .pabu-msg__bubble {
          max-width: 80%;
          padding: 10px 13px;
          font-size: 13px;
          line-height: 1.6;
          word-break: break-word;
          display: flex; flex-direction: column; gap: 2px;
        }
        .pabu-line { display: block; }

        .pabu-msg--pabu .pabu-msg__bubble {
          background: #f5f3ff;
          border: 1px solid #ede9fe;
          border-radius: 18px 18px 18px 4px;
          color: #1f1235;
        }
        .pabu-msg--user .pabu-msg__bubble {
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          border-radius: 18px 18px 4px 18px;
          color: #fff;
        }

        /* Thinking indicator */
        .pabu-msg__bubble--thinking {
          display: flex; flex-direction: row; align-items: center; gap: 5px;
          padding: 12px 16px;
        }
        .pabu-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #8b5cf6;
          animation: pabu-bounce 1.3s ease-in-out infinite;
        }
        .pabu-dot:nth-child(1) { animation-delay: 0s; }
        .pabu-dot:nth-child(2) { animation-delay: 0.18s; }
        .pabu-dot:nth-child(3) { animation-delay: 0.36s; }
        @keyframes pabu-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40%            { transform: translateY(-6px); opacity: 1; }
        }

        /* Suggestions */
        .pabu-suggestions {
          padding: 10px 14px 8px;
          border-top: 1px solid #f3f0ff;
          flex-shrink: 0;
          background: #faf8ff;
        }
        .pabu-suggestions__label {
          font-size: 10px; font-weight: 700; letter-spacing: 0.07em;
          text-transform: uppercase; color: #a78bfa;
          margin: 0 0 7px;
        }
        .pabu-suggestions__chips {
          display: flex; flex-direction: column; gap: 5px;
        }
        .pabu-suggestion {
          display: flex; align-items: center;
          font-size: 12px; color: #4c1d95;
          background: #fff; border: 1.5px solid #ede9fe;
          border-radius: 10px; padding: 7px 12px;
          cursor: pointer; text-align: left;
          transition: background 0.13s, border-color 0.13s, box-shadow 0.13s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .pabu-suggestion:hover {
          background: #f5f3ff;
          border-color: #8b5cf6;
          box-shadow: 0 2px 8px rgba(109,40,217,0.12);
        }

        /* Mic error */
        .pabu-mic-error {
          font-size: 11px; color: #dc2626;
          background: #fef2f2; border-top: 1px solid #fecaca;
          padding: 6px 14px; flex-shrink: 0;
        }

        /* Speaking bar */
        .pabu-speaking-bar {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 14px;
          background: #f5f3ff; border-top: 1px solid #ede9fe;
          flex-shrink: 0;
          font-size: 11px; color: #6d28d9; font-weight: 500;
        }
        .pabu-speaking-wave {
          display: flex; align-items: center; gap: 2px; height: 16px;
        }
        .pabu-wave-bar {
          display: inline-block;
          width: 3px; border-radius: 99px;
          background: #8b5cf6;
          animation: pabu-wave 0.8s ease-in-out infinite alternate;
        }
        .pabu-wave-bar:nth-child(1) { height: 5px; }
        .pabu-wave-bar:nth-child(2) { height: 10px; }
        .pabu-wave-bar:nth-child(3) { height: 14px; }
        .pabu-wave-bar:nth-child(4) { height: 10px; }
        .pabu-wave-bar:nth-child(5) { height: 5px; }
        @keyframes pabu-wave {
          from { transform: scaleY(0.4); opacity: 0.5; }
          to   { transform: scaleY(1.2); opacity: 1;   }
        }
        .pabu-stop-speaking {
          margin-left: auto; background: none; border: none;
          color: #9333ea; cursor: pointer;
          display: flex; align-items: center; padding: 2px;
          border-radius: 4px;
          transition: color 0.13s, background 0.13s;
        }
        .pabu-stop-speaking:hover { background: #ede9fe; color: #6d28d9; }

        /* Input row */
        .pabu-input-row {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px 12px;
          border-top: 1px solid #f3f0ff;
          flex-shrink: 0;
          background: #fff;
        }

        /* Mic button */
        .pabu-mic-btn {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: #f5f3ff;
          border: 1.5px solid #ede9fe;
          color: #8b5cf6;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }
        .pabu-mic-btn:hover:not(:disabled) {
          background: #ede9fe; border-color: #8b5cf6;
          box-shadow: 0 2px 10px rgba(139,92,246,0.25);
          transform: scale(1.06);
        }
        .pabu-mic-btn--recording {
          background: linear-gradient(135deg, #6d28d9, #ec4899) !important;
          border-color: transparent !important;
          color: #fff !important;
          box-shadow: 0 0 0 4px rgba(139,92,246,0.25), 0 2px 10px rgba(109,40,217,0.4) !important;
          animation: pabu-mic-pulse 1.2s ease-in-out infinite;
        }
        @keyframes pabu-mic-pulse {
          0%, 100% { box-shadow: 0 0 0 4px rgba(139,92,246,0.25), 0 2px 10px rgba(109,40,217,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(139,92,246,0.12), 0 2px 14px rgba(109,40,217,0.5); }
        }
        .pabu-mic-btn:disabled { opacity: 0.4; cursor: not-allowed; }

        .pabu-input {
          flex: 1; min-width: 0;
          padding: 9px 14px;
          border-radius: 99px;
          background: #f5f3ff;
          border: 1.5px solid #ede9fe;
          color: #1f1235;
          font-family: inherit;
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .pabu-input:focus {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 3px rgba(139,92,246,0.12);
        }
        .pabu-input::placeholder { color: #a78bfa; }
        .pabu-input:disabled { opacity: 0.6; }

        .pabu-send-btn {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #6d28d9, #8b5cf6);
          color: #fff;
          border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: transform 0.15s, box-shadow 0.15s;
          box-shadow: 0 2px 10px rgba(109,40,217,0.4);
        }
        .pabu-send-btn:hover:not(:disabled) {
          transform: scale(1.08);
          box-shadow: 0 4px 16px rgba(109,40,217,0.55);
        }
        .pabu-send-btn:disabled { opacity: 0.35; cursor: not-allowed; box-shadow: none; }

        /* Mobile */
        @media (max-width: 640px) {
          .pabu-fab { bottom: 20px; right: 16px; width: 52px; height: 52px; }
          .pabu-fab__inner { width: 38px; height: 38px; }
          .pabu-panel {
            bottom: 84px; right: 8px;
            width: calc(100vw - 16px);
            max-height: 78vh;
            border-radius: 16px;
          }
          .pabu-messages { max-height: 240px; }
        }
      `}</style>
    </>
  );
}
