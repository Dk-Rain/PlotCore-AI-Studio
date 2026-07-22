"use client";
/**
 * PabuLive — Live captions + voice conversation mode
 * ======================================================
 * Rendered globally (AppShell) when pabuLiveEnabled === true.
 *
 * What it does:
 *  1. Shows a floating multicolour cloud-wave control and live captions.
 *  2. Click the cloud → mic activates → user speaks → Pabu replies aloud.
 *  3. Speech is transcribed in real time; no screen recording or screen sharing.
 *  4. All conversation goes through the real Pabu API (/chat).
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { usePabu } from "@/context/PabuContext";

/* ── Config ─────────────────────────────────────────── */
const PABU_API            = process.env.NEXT_PUBLIC_PABU_API ?? "http://localhost:8000";

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
};
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  abort: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

/* ── Pabu's spoken voice preference ────────────────── */
function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))) ??
    voices.find(v => v.lang.startsWith("en")) ??
    null
  );
}

function speakText(text: string, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) { onEnd?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*/g, ""));
  u.rate   = 1.05;
  u.pitch  = 1.05;
  u.volume = 1;
  // voices may not be loaded yet — small retry
  const trySetVoice = () => { const v = pickVoice(); if (v) u.voice = v; };
  trySetVoice();
  u.onend   = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}

/* ── Component ─────────────────────────────────────── */
export function PabuLive() {
  const {
    pabuLiveEnabled, setPabuLiveEnabled,
    setLiveInsight,
    username,
  } = usePabu();

  /* ── State ── */
  const [status,     setStatus]     = useState<"idle" | "starting" | "live" | "error">("idle");
  const [micActive,  setMicActive]  = useState(false);   // true while listening
  const [speaking,   setSpeaking]   = useState(false);   // true while Pabu speaks
  const [transcript, setTranscript] = useState("");       // last user utterance
  const [reply,      setReply]      = useState("");       // last Pabu reply
  const [errorMsg,   setErrorMsg]   = useState("");

  /* ── Speech recognition ref ── */
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  /* ── Ask Pabu a question (text → text → speak) ── */
  const askPabu = useCallback(async (userText: string) => {
    if (!userText.trim()) return;
    setTranscript(userText);
    setSpeaking(true);
    try {
      const body = {
        message: userText,
        session_id: "pabu-live",
        context: {
          route:          window.location.pathname,
          username:       username || "Creator",
          input_mode:     "voice",
          voice_response: true,
          page_data:      { live_captions: true },
        },
      };
      const res  = await fetch(`${PABU_API}/chat`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(body),
        signal:  AbortSignal.timeout(20_000),
      });
      const data = await res.json();
      const replyText = data.reply ?? "Got it.";
      setReply(replyText);
      setLiveInsight(replyText);
      speakText(replyText, () => setSpeaking(false));
    } catch {
      const fallback = "I heard you. My connection is a little unstable — try again in a moment.";
      setReply(fallback);
      speakText(fallback, () => setSpeaking(false));
    }
  }, [username, setLiveInsight]);

  /* ── Start listening via Web Speech API ── */
  const startListening = useCallback(() => {
    const recognitionWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SR = recognitionWindow.SpeechRecognition || recognitionWindow.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }
    window.speechSynthesis?.cancel();   // stop Pabu speaking before listening
    setSpeaking(false);

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart  = () => setMicActive(true);
    recognition.onend    = () => setMicActive(false);
    recognition.onerror  = () => setMicActive(false);
    recognition.onresult = (e) => {
      let finalText = "";
      let caption = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = e.results[i][0].transcript;
        caption += text;
        if (e.results[i].isFinal) finalText += text;
      }
      setTranscript(caption.trim());
      if (finalText.trim()) askPabu(finalText);
    };

    recogRef.current = recognition;
    recognition.start();
  }, [askPabu]);

  /* ── Activate / deactivate ── */
  useEffect(() => {
    const timer = window.setTimeout(() => {
    if (pabuLiveEnabled && status === "idle") {
      setStatus("starting");
      setErrorMsg("");
      setStatus("live");
      const greet = username
        ? `Hey ${username}, Pabu Live captions are on. Tap me anytime to talk.`
        : "Pabu Live captions are on. Tap the wave anytime to talk to me.";
      setReply(greet);
      speakText(greet, () => setSpeaking(false));
      setSpeaking(true);
    }
    if (!pabuLiveEnabled && (status === "live" || status === "starting")) {
      window.speechSynthesis?.cancel();
      recogRef.current?.abort?.();
      setStatus("idle");
      setMicActive(false);
      setSpeaking(false);
      setTranscript("");
      setReply("");
    }
    }, 0);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pabuLiveEnabled]);

  /* ── Cleanup on unmount ── */
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);

  if (!pabuLiveEnabled && status === "idle") return null;

  /* ── Sphere state → CSS class ── */
  const sphereClass = [
    "plive-sphere",
    micActive  ? "plive-sphere--listening" : "",
    speaking   ? "plive-sphere--speaking"  : "",
    status === "starting" ? "plive-sphere--starting" : "",
  ].filter(Boolean).join(" ");

  return (
    <>
      {/* ══ The live caption cloud ══ */}
      <div className="plive-wrap" aria-label="Pabu Live — click to talk">

        {/* Outer rings — pulse when active */}
        <span className="plive-ring plive-ring--1" aria-hidden />
        <span className="plive-ring plive-ring--2" aria-hidden />
        <span className="plive-ring plive-ring--3" aria-hidden />

        {/* The sphere itself */}
        <button
          className={sphereClass}
          onClick={startListening}
          disabled={micActive || speaking}
          title={micActive ? "Listening…" : speaking ? "Pabu is speaking…" : "Click to talk to Pabu"}
          aria-pressed={micActive}
        >
          {/* Animated multicolour cloud layers */}
          <span className="plive-sphere__c1" aria-hidden />
          <span className="plive-sphere__c2" aria-hidden />
          <span className="plive-sphere__c3" aria-hidden />
          <span className="plive-sphere__gloss" aria-hidden />
          <span className="plive-cloud-wave" aria-hidden>
            {[0, 1, 2, 3, 4, 5, 6].map((bar) => <i key={bar} />)}
          </span>

          {/* Centre icon — changes based on state */}
          <span className="plive-sphere__icon" aria-hidden>
            {status === "starting" && <SpinIcon />}
            {status === "live" && !micActive && !speaking && <MicIcon />}
            {micActive  && <WaveIcon />}
            {speaking   && <SoundIcon />}
          </span>
        </button>

        {/* Status label */}
        <div className="plive-label">
          {status === "starting" && <span>Starting…</span>}
          {status === "live" && !micActive && !speaking && <span>Tap to talk</span>}
          {micActive  && <span className="plive-label--listen">Listening…</span>}
          {speaking   && <span className="plive-label--speak">Pabu speaking</span>}
        </div>

        {/* Live captions — always visible while Pabu Live is active */}
        {status === "live" && (
          <div className="plive-captions" role="status" aria-live="polite">
            <div className="plive-captions__head"><span /> LIVE CAPTIONS</div>
            <p>{micActive ? (transcript || "Listening for your voice…") : (reply || "Tap the wave to start talking.")}</p>
          </div>
        )}

        {/* Mic error */}
        {errorMsg && (
          <div className="plive-error">{errorMsg}</div>
        )}

        {/* Close button */}
        <button
          className="plive-close"
          onClick={() => setPabuLiveEnabled(false)}
          title="Stop Pabu Live"
          aria-label="Stop Pabu Live"
        >
          ✕
        </button>
      </div>

      {/* ══ Styles ══ */}
      <style>{`
        /* ── Wrapper ─────────────────────────────────────── */
        .plive-wrap {
          position: fixed;
          bottom: 100px;
          right: 28px;
          z-index: 1200;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          /* keep label + bubble from affecting layout */
          width: 92px;
        }

        /* ── Pulse rings ─────────────────────────────────── */
        .plive-ring {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          border: 1.5px solid rgba(139,92,246,0.35);
          animation: plive-ring-anim 3s ease-in-out infinite;
        }
        .plive-ring--1 { width: 80px;  height: 80px;  animation-delay: 0s;    }
        .plive-ring--2 { width: 96px;  height: 96px;  animation-delay: 0.6s;  border-color: rgba(236,72,153,0.25); }
        .plive-ring--3 { width: 112px; height: 112px; animation-delay: 1.2s;  border-color: rgba(6,182,212,0.2);   }
        @keyframes plive-ring-anim {
          0%   { opacity: 0.7; transform: scale(0.95); }
          50%  { opacity: 0.3; transform: scale(1.05); }
          100% { opacity: 0.7; transform: scale(0.95); }
        }

        /* When mic is active — rings pulse fast */
        .plive-sphere--listening ~ .plive-ring--1,
        .plive-sphere--listening ~ .plive-ring--2,
        .plive-sphere--listening ~ .plive-ring--3 {
          animation-duration: 0.8s;
          border-color: rgba(34,197,94,0.5);
        }
        /* When speaking — rings pulse medium with pink */
        .plive-sphere--speaking ~ .plive-ring--1 { border-color: rgba(236,72,153,0.6); animation-duration: 1.2s; }
        .plive-sphere--speaking ~ .plive-ring--2 { border-color: rgba(139,92,246,0.4); animation-duration: 1.4s; }
        .plive-sphere--speaking ~ .plive-ring--3 { border-color: rgba(6,182,212,0.3);  animation-duration: 1.6s; }

        /* ── Sphere button ───────────────────────────────── */
        .plive-sphere {
          position: relative;
          width: 64px;
          height: 64px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          padding: 0;
          overflow: hidden;
          outline: none;
          flex-shrink: 0;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          box-shadow:
            0 0 0 2px rgba(139,92,246,0.3),
            0 8px 32px rgba(109,40,217,0.45),
            0 0 60px rgba(236,72,153,0.2);
        }
        .plive-sphere:not(:disabled):hover {
          transform: scale(1.06);
        }
        .plive-sphere:not(:disabled):active {
          transform: scale(0.97);
        }
        .plive-sphere:disabled { cursor: default; }

        /* A soft, asymmetric cloud instead of a conventional circular button. */
        .plive-sphere {
          width: 82px;
          height: 68px;
          border-radius: 47% 53% 52% 48% / 59% 43% 57% 41%;
          overflow: visible;
          isolation: isolate;
          animation: plive-cloud-float 4.6s ease-in-out infinite;
        }
        .plive-sphere__c1,
        .plive-sphere__c2,
        .plive-sphere__c3 {
          border-radius: inherit;
          overflow: hidden;
        }
        .plive-sphere__c1 { filter: saturate(1.2) blur(0.2px); }
        .plive-sphere__c2 { opacity: 0.86; }
        .plive-sphere__gloss { z-index: 1; }
        @keyframes plive-cloud-float {
          0%, 100% { border-radius: 47% 53% 52% 48% / 59% 43% 57% 41%; transform: translateY(0) scale(1); }
          50% { border-radius: 56% 44% 47% 53% / 46% 58% 42% 54%; transform: translateY(-4px) scale(1.025); }
        }
        .plive-cloud-wave {
          position: absolute;
          inset: 0;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          pointer-events: none;
        }
        .plive-cloud-wave i {
          width: 4px;
          height: 17px;
          border-radius: 999px;
          background: linear-gradient(180deg, #fff 0%, #fdf4ff 35%, rgba(255,255,255,0.42) 100%);
          box-shadow: 0 0 9px rgba(255,255,255,0.75);
          animation: plive-spire-wave 1.15s ease-in-out infinite;
        }
        .plive-cloud-wave i:nth-child(2) { animation-delay: -0.16s; height: 28px; }
        .plive-cloud-wave i:nth-child(3) { animation-delay: -0.34s; height: 39px; }
        .plive-cloud-wave i:nth-child(4) { animation-delay: -0.5s; height: 47px; }
        .plive-cloud-wave i:nth-child(5) { animation-delay: -0.66s; height: 39px; }
        .plive-cloud-wave i:nth-child(6) { animation-delay: -0.82s; height: 28px; }
        .plive-cloud-wave i:nth-child(7) { animation-delay: -0.98s; }
        @keyframes plive-spire-wave {
          0%, 100% { transform: scaleY(0.5); opacity: 0.65; }
          50% { transform: scaleY(1.1); opacity: 1; }
        }
        .plive-sphere--listening .plive-cloud-wave i { animation-duration: 0.42s; background: linear-gradient(180deg, #fff, #bbf7d0); }
        .plive-sphere--speaking .plive-cloud-wave i { animation-duration: 0.68s; background: linear-gradient(180deg, #fff, #fbcfe8); }

        /* Colour layer 1 — violet-indigo base */
        .plive-sphere__c1 {
          position: absolute; inset: 0; border-radius: 50%;
          background: conic-gradient(
            from 0deg,
            #6d28d9, #7c3aed, #4f46e5, #06b6d4,
            #ec4899, #f59e0b, #10b981, #6d28d9
          );
          animation: plive-spin1 6s linear infinite;
        }
        /* Colour layer 2 — soft glow overlay */
        .plive-sphere__c2 {
          position: absolute; inset: 0; border-radius: 50%;
          background: conic-gradient(
            from 180deg,
            rgba(236,72,153,0.55), rgba(99,102,241,0.4),
            rgba(6,182,212,0.5), rgba(251,191,36,0.35),
            rgba(236,72,153,0.55)
          );
          animation: plive-spin2 9s linear infinite reverse;
          mix-blend-mode: overlay;
        }
        /* Colour layer 3 — deep shimmer */
        .plive-sphere__c3 {
          position: absolute; inset: 0; border-radius: 50%;
          background: radial-gradient(
            circle at 35% 35%,
            rgba(255,255,255,0.25) 0%,
            transparent 60%
          ),
          radial-gradient(
            circle at 70% 70%,
            rgba(109,40,217,0.4) 0%,
            transparent 50%
          );
          animation: plive-shift 4s ease-in-out infinite alternate;
        }
        /* Gloss highlight */
        .plive-sphere__gloss {
          position: absolute;
          top: 8px; left: 12px;
          width: 28px; height: 18px;
          border-radius: 50%;
          background: radial-gradient(ellipse, rgba(255,255,255,0.55) 0%, transparent 80%);
          pointer-events: none;
        }

        @keyframes plive-spin1 {
          to { transform: rotate(360deg); }
        }
        @keyframes plive-spin2 {
          to { transform: rotate(-360deg); }
        }
        @keyframes plive-shift {
          0%   { opacity: 0.6; }
          100% { opacity: 1; }
        }

        /* Listening state — green pulse overlay */
        .plive-sphere--listening .plive-sphere__c1 {
          animation-duration: 1.5s;
        }
        .plive-sphere--listening .plive-sphere__c2 {
          background: conic-gradient(
            from 0deg, rgba(34,197,94,0.8), rgba(16,185,129,0.6), rgba(34,197,94,0.8)
          );
          animation-duration: 1s;
        }
        .plive-sphere--listening {
          box-shadow:
            0 0 0 3px rgba(34,197,94,0.6),
            0 8px 32px rgba(34,197,94,0.4),
            0 0 60px rgba(34,197,94,0.3);
        }

        /* Speaking state — pink-magenta accent */
        .plive-sphere--speaking .plive-sphere__c1 {
          animation-duration: 2.5s;
        }
        .plive-sphere--speaking {
          box-shadow:
            0 0 0 3px rgba(236,72,153,0.5),
            0 8px 32px rgba(236,72,153,0.4),
            0 0 60px rgba(139,92,246,0.35);
        }

        /* Starting — slow spin */
        .plive-sphere--starting .plive-sphere__c1 { animation-duration: 12s; }

        /* Centre icon */
        .plive-sphere__icon {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255,255,255,0.95);
          pointer-events: none;
          z-index: 2;
        }
        .plive-sphere__icon svg {
          filter: drop-shadow(0 1px 3px rgba(0,0,0,0.4));
        }

        /* ── Label ────────────────────────────────────────── */
        .plive-label {
          font-size: 10.5px;
          font-weight: 600;
          color: var(--muted);
          text-align: center;
          white-space: nowrap;
          letter-spacing: 0.03em;
          margin-top: 2px;
        }
        .plive-label--listen { color: #22c55e; }
        .plive-label--speak  { color: #ec4899; }

        /* ── Live caption panel ───────────────────────────── */
        .plive-captions {
          position: absolute;
          bottom: calc(100% + 12px);
          right: 0;
          width: 252px;
          background: color-mix(in srgb, var(--surface) 91%, #6d28d9 9%);
          border: 1px solid rgba(167, 139, 250, 0.4);
          border-radius: 16px;
          padding: 11px 13px;
          font-size: 12px;
          line-height: 1.5;
          color: var(--text);
          box-shadow: 0 16px 42px rgba(76, 29, 149, 0.24);
          pointer-events: none;
          z-index: 1201;
        }
        .plive-captions__head {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-block-end: 5px;
          color: #a78bfa;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 0.12em;
        }
        .plive-captions__head span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 4px rgba(34,197,94,0.14);
          animation: plive-caption-pulse 1.3s ease-in-out infinite;
        }
        .plive-captions p { margin: 0; }
        @keyframes plive-caption-pulse { 50% { transform: scale(0.65); opacity: 0.55; } }

        /* ── Error ────────────────────────────────────────── */
        .plive-error {
          position: absolute;
          bottom: calc(100% + 12px);
          right: 0;
          width: 220px;
          background: var(--danger-bg);
          border: 1px solid rgba(220,38,38,0.25);
          border-radius: 10px;
          padding: 8px 10px;
          font-size: 11.5px;
          color: var(--danger);
          line-height: 1.4;
        }

        /* ── Close button ─────────────────────────────────── */
        .plive-close {
          position: absolute;
          top: -8px;
          left: -8px;
          width: 20px; height: 20px;
          border-radius: 50%;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--muted);
          font-size: 9px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          transition: background 0.15s, color 0.15s;
          z-index: 1202;
          line-height: 1;
        }
        .plive-close:hover { background: var(--danger-bg); color: var(--danger); }

        /* ── Mobile adjustment ────────────────────────────── */
        @media (max-width: 640px) {
          .plive-wrap { bottom: 90px; right: 16px; }
        }
      `}</style>
    </>
  );
}

/* ── Inline SVG icons (no external dependency) ──────── */
function MicIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="12" rx="3"/>
      <path d="M5 10a7 7 0 0 0 14 0"/>
      <line x1="12" y1="19" x2="12" y2="22"/>
      <line x1="9"  y1="22" x2="15" y2="22"/>
    </svg>
  );
}
function WaveIcon() {
  return (
    <svg width="24" height="18" viewBox="0 0 36 18" fill="currentColor">
      <rect x="0"  y="5" width="4" height="8"  rx="2"><animate attributeName="height" values="4;16;4"  dur="0.8s" repeatCount="indefinite" begin="0s"/><animate attributeName="y" values="7;1;7" dur="0.8s" repeatCount="indefinite" begin="0s"/></rect>
      <rect x="6"  y="3" width="4" height="12" rx="2"><animate attributeName="height" values="8;18;8"  dur="0.7s" repeatCount="indefinite" begin="0.1s"/><animate attributeName="y" values="5;0;5" dur="0.7s" repeatCount="indefinite" begin="0.1s"/></rect>
      <rect x="12" y="1" width="4" height="16" rx="2"><animate attributeName="height" values="12;18;12" dur="0.6s" repeatCount="indefinite" begin="0.2s"/><animate attributeName="y" values="3;0;3" dur="0.6s" repeatCount="indefinite" begin="0.2s"/></rect>
      <rect x="18" y="3" width="4" height="12" rx="2"><animate attributeName="height" values="8;18;8"  dur="0.7s" repeatCount="indefinite" begin="0.15s"/><animate attributeName="y" values="5;0;5" dur="0.7s" repeatCount="indefinite" begin="0.15s"/></rect>
      <rect x="24" y="5" width="4" height="8"  rx="2"><animate attributeName="height" values="4;14;4"  dur="0.9s" repeatCount="indefinite" begin="0.05s"/><animate attributeName="y" values="7;2;7" dur="0.9s" repeatCount="indefinite" begin="0.05s"/></rect>
      <rect x="30" y="6" width="4" height="6"  rx="2"><animate attributeName="height" values="3;12;3"  dur="0.8s" repeatCount="indefinite" begin="0.3s"/><animate attributeName="y" values="7;3;7" dur="0.8s" repeatCount="indefinite" begin="0.3s"/></rect>
    </svg>
  );
}
function SoundIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
    </svg>
  );
}
function SpinIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "plive-icon-spin 1s linear infinite" }}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      <style>{`@keyframes plive-icon-spin { to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}
