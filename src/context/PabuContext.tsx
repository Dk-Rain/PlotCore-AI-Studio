"use client";
import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

/* ── localStorage keys ─────────────────────────────── */
const LS_PABU_LIVE    = "pc_pabu_live_enabled";
const LS_VOICE_RESP   = "pc_voice_responses";
const LS_USERNAME     = "pc_username";

function lsGet(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return window.localStorage.getItem(key) ?? fallback;
}
function lsSet(key: string, value: string) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, value);
}

interface PabuContextType {
  // Panel open/close
  open: boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;

  // User identity
  username: string;
  setUsername: (name: string) => void;

  // Greeting state
  hasGreeted: boolean;
  setHasGreeted: (v: boolean) => void;

  // Voice responses toggle (persisted)
  voiceResponsesEnabled: boolean;
  setVoiceResponsesEnabled: (v: boolean) => void;

  // Speaking state
  isSpeaking: boolean;
  setIsSpeaking: (v: boolean) => void;

  // Pabu Live — screen + mic conversation mode (persisted)
  pabuLiveEnabled: boolean;
  setPabuLiveEnabled: (v: boolean) => void;

  // Last screen insight from Pabu Live
  liveInsight: string;
  setLiveInsight: (v: string) => void;
}

const PabuContext = createContext<PabuContextType>({
  open: false, setOpen: () => {}, toggle: () => {},
  username: "", setUsername: () => {},
  hasGreeted: false, setHasGreeted: () => {},
  voiceResponsesEnabled: false, setVoiceResponsesEnabled: () => {},
  isSpeaking: false, setIsSpeaking: () => {},
  pabuLiveEnabled: false, setPabuLiveEnabled: () => {},
  liveInsight: "", setLiveInsight: () => {},
});

export function PabuProvider({ children }: { children: React.ReactNode }) {
  const [open,  setOpen]  = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveInsight, setLiveInsight] = useState("");

  // Persisted state — initialised from localStorage after mount
  const [username, _setUsername] = useState("");
  const [voiceResponsesEnabled, _setVoice] = useState(false);
  const [pabuLiveEnabled, _setPabuLive] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage once on mount
  useEffect(() => {
    _setUsername(lsGet(LS_USERNAME, ""));
    _setVoice(lsGet(LS_VOICE_RESP, "false") === "true");
    _setPabuLive(lsGet(LS_PABU_LIVE, "false") === "true");
    setHydrated(true);
  }, []);

  const setUsername = useCallback((v: string) => {
    _setUsername(v); lsSet(LS_USERNAME, v);
  }, []);

  const setVoiceResponsesEnabled = useCallback((v: boolean) => {
    _setVoice(v); lsSet(LS_VOICE_RESP, String(v));
  }, []);

  const setPabuLiveEnabled = useCallback((v: boolean) => {
    _setPabuLive(v); lsSet(LS_PABU_LIVE, String(v));
  }, []);

  const toggle = useCallback(() => setOpen((v) => !v), []);

  // Don't render children until hydrated to avoid SSR mismatch
  if (!hydrated) return null;

  return (
    <PabuContext.Provider value={{
      open, setOpen, toggle,
      username, setUsername,
      hasGreeted, setHasGreeted,
      voiceResponsesEnabled, setVoiceResponsesEnabled,
      isSpeaking, setIsSpeaking,
      pabuLiveEnabled, setPabuLiveEnabled,
      liveInsight, setLiveInsight,
    }}>
      {children}
    </PabuContext.Provider>
  );
}

export const usePabu = () => useContext(PabuContext);
