/**
 * studio-store.ts
 * ───────────────
 * Unified localStorage persistence for the PlotCore studio data layer.
 * All five creative areas (characters, worlds, scenes, voices, script) live here.
 *
 * Mock seed data from mock-data.ts is shown to every user automatically until
 * they add their own content. Real user content is stored under separate keys
 * and merged with the seed data at read-time so nothing disappears.
 */

import type { Character, World, Scene } from "@/lib/types";

/* ─── Storage keys ───────────────────────────────────────── */
export const KEYS = {
  characters: "pc_characters",
  worlds:     "pc_worlds",
  scenes:     "pc_scenes",
  voices:     "pc_voices",       // Record<characterId, VoiceEntry>
  script:     "pc_script_lines", // ScriptLine[]
} as const;

/* ─── Voice entry ───────────────────────────────────────── */
export interface VoiceEntry {
  characterId: string;
  characterName: string;
  voiceType: string;
  pitch: string;
  speed: string;
  emotion: string;
  accent: string;
  tone: string;
  sampleLine: string;
  tags: string[];
  transform: string;
  /** assigned | pending */
  status: "assigned" | "pending";
}

/* ─── Script line (mirrors script/page.tsx ScriptLine) ──── */
export type ScriptLineType = "scene-heading" | "action" | "dialogue" | "transition";
export interface ScriptLine {
  id: number;
  act: string;
  type: ScriptLineType;
  text: string;
  speaker?: string;
}

/* ─── Helpers ────────────────────────────────────────────── */
function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

/* ═══════════════════════════════════════════════════════════
   CHARACTERS
═══════════════════════════════════════════════════════════ */
export function readUserCharacters(): Character[] {
  return readJSON<Character[]>(KEYS.characters) ?? [];
}

export function saveCharacter(char: Character): void {
  const list = readUserCharacters();
  const idx  = list.findIndex((c) => c.id === char.id);
  if (idx >= 0) list[idx] = char;
  else list.unshift(char);
  writeJSON(KEYS.characters, list);
}

export function deleteCharacter(id: string): void {
  const list = readUserCharacters().filter((c) => c.id !== id);
  writeJSON(KEYS.characters, list);
}

/* ═══════════════════════════════════════════════════════════
   WORLDS
═══════════════════════════════════════════════════════════ */
export function readUserWorlds(): World[] {
  return readJSON<World[]>(KEYS.worlds) ?? [];
}

export function saveWorld(world: World): void {
  const list = readUserWorlds();
  const idx  = list.findIndex((w) => w.id === world.id);
  if (idx >= 0) list[idx] = world;
  else list.unshift(world);
  writeJSON(KEYS.worlds, list);
}

export function deleteWorld(id: string): void {
  const list = readUserWorlds().filter((w) => w.id !== id);
  writeJSON(KEYS.worlds, list);
}

/* ═══════════════════════════════════════════════════════════
   SCENES
═══════════════════════════════════════════════════════════ */
export function readUserScenes(): Scene[] {
  return readJSON<Scene[]>(KEYS.scenes) ?? [];
}

export function saveScene(scene: Scene): void {
  const list = readUserScenes();
  const idx  = list.findIndex((s) => s.id === scene.id);
  if (idx >= 0) list[idx] = scene;
  else list.push(scene);
  writeJSON(KEYS.scenes, list);
}

export function deleteScene(id: string): void {
  const list = readUserScenes().filter((s) => s.id !== id);
  writeJSON(KEYS.scenes, list);
}

/* ═══════════════════════════════════════════════════════════
   VOICES
═══════════════════════════════════════════════════════════ */
export function readVoices(): Record<string, VoiceEntry> {
  return readJSON<Record<string, VoiceEntry>>(KEYS.voices) ?? {};
}

export function saveVoice(entry: VoiceEntry): void {
  const map = readVoices();
  map[entry.characterId] = entry;
  writeJSON(KEYS.voices, map);
}

export function deleteVoice(characterId: string): void {
  const map = readVoices();
  delete map[characterId];
  writeJSON(KEYS.voices, map);
}

/* ═══════════════════════════════════════════════════════════
   SCRIPT
═══════════════════════════════════════════════════════════ */
export function readScriptLines(): ScriptLine[] | null {
  return readJSON<ScriptLine[]>(KEYS.script);
}

export function saveScriptLines(lines: ScriptLine[]): void {
  writeJSON(KEYS.script, lines);
}

/* ─── Unique ID generator ────────────────────────────────── */
export function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
