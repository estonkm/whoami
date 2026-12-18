import { DEFAULT_PICKER_ID, PICKER_IDS } from "./picker";
import type { ClueCard, FamilyRiddle, Level, Topic } from "./types";
import { isLevel, TOPICS } from "./types";

const FAMILY_KEY = "whoami.familyRiddles.v1";
const SETTINGS_KEY = "whoami.settings.v1";
const PROGRESS_KEY = "whoami.progress.v1";
const RECENT_KEY = "whoami.recentRiddles.v1";
const RECENT_LIMIT = 40;

export interface SavedMedia {
  sound: boolean;
  voice: boolean;
  volume: number;
}

export interface Progress {
  stars: Partial<Record<Level, 1 | 2 | 3>>;
}

export const DEFAULT_MEDIA: SavedMedia = { sound: true, voice: true, volume: 0.8 };

const TOPICS_SET = new Set<Topic>(TOPICS);

const LEGACY_TIER_LEVEL: Record<string, Level> = {
  easy: 1,
  medium: 3,
  tricky: 5,
};

const LEGACY_CATEGORY_TOPIC: Record<string, Topic> = {
  animals: "nature",
  nature: "nature",
  space: "science",
  everyday: "home",
};

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function pickerArt(value: unknown, fallbackIndex: number): string {
  if (typeof value === "string" && PICKER_IDS.has(value)) return value;
  return CLUE_FALLBACKS[fallbackIndex % CLUE_FALLBACKS.length] ?? DEFAULT_PICKER_ID;
}

const CLUE_FALLBACKS = [
  "pick-question",
  "pick-spark",
  "pick-book",
  "pick-star",
  "pick-heart",
  "pick-moon",
];

export function sanitizeFamilyDraft(input: {
  answer: string;
  clues: { text: string; artId: string }[];
  fact: string;
  level: number | string;
  topic: string;
}): { ok: true; value: FamilyRiddle } | { ok: false; error: string } {
  const answer = cleanText(input.answer, 40);
  const fact = cleanText(input.fact, 180);
  const clues = (input.clues ?? [])
    .map((clue, index) => ({
      text: cleanText(clue?.text, 160),
      artId: pickerArt(clue?.artId, index),
    }))
    .filter((clue) => clue.text)
    .slice(0, 6);
  if (!answer) return { ok: false, error: "Add the answer grown-ups will check." };
  if (clues.length < 3) return { ok: false, error: "Add three starter clues so the mystery can begin." };
  const levelNum = typeof input.level === "number" ? input.level : Number(input.level);
  const level: Level = isLevel(levelNum) ? levelNum : 1;
  const topic: Topic = TOPICS_SET.has(input.topic as Topic) ? (input.topic as Topic) : "home";
  return {
    ok: true,
    value: {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `fam-${Date.now()}`,
      answer,
      clues,
      fact,
      level,
      topic,
    },
  };
}

function asClueList(value: unknown): ClueCard[] | null {
  if (!Array.isArray(value)) return null;
  const clues: ClueCard[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as Partial<ClueCard>;
    const text = cleanText(row.text, 160);
    if (!text) continue;
    clues.push({ text, artId: pickerArt(row.artId, clues.length) });
  }
  return clues.slice(0, 6);
}

function legacyClues(row: { clue?: unknown; hints?: unknown }): ClueCard[] {
  const texts = [cleanText(row.clue, 280)];
  if (Array.isArray(row.hints)) {
    for (const hint of row.hints) texts.push(cleanText(hint, 160));
  }
  return texts.filter(Boolean).slice(0, 6).map((text, index) => ({ text, artId: pickerArt(undefined, index) }));
}

function normalizeFamily(value: unknown): FamilyRiddle | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = cleanText(row.id, 80);
  const answer = cleanText(row.answer, 40);
  const fact = cleanText(row.fact, 180);
  if (!id || !answer) return null;

  let clues = asClueList(row.clues);
  if (!clues || clues.length === 0) clues = legacyClues(row);
  if (!clues.length) return null;

  let level: Level = 1;
  if (typeof row.level === "number" && isLevel(row.level)) level = row.level;
  else if (typeof row.tier === "string" && row.tier in LEGACY_TIER_LEVEL) level = LEGACY_TIER_LEVEL[row.tier];

  let topic: Topic = "home";
  if (typeof row.topic === "string" && TOPICS_SET.has(row.topic as Topic)) topic = row.topic as Topic;
  else if (typeof row.category === "string" && row.category in LEGACY_CATEGORY_TOPIC) {
    topic = LEGACY_CATEGORY_TOPIC[row.category];
  }

  return { id, answer, clues, fact, level, topic };
}

export function loadFamily(): FamilyRiddle[] {
  try {
    const raw = localStorage.getItem(FAMILY_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const riddles: FamilyRiddle[] = [];
    for (const item of data) {
      const riddle = normalizeFamily(item);
      if (riddle) riddles.push(riddle);
      if (riddles.length >= 100) break;
    }
    return riddles;
  } catch {
    return [];
  }
}

export function saveFamily(riddles: FamilyRiddle[]): void {
  try {
    localStorage.setItem(FAMILY_KEY, JSON.stringify(riddles.slice(0, 100)));
  } catch {
    /* Storage can be full or blocked. The in-memory list still works this visit. */
  }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { stars: {} };
    const parsed = JSON.parse(raw) as { stars?: Record<string, unknown> };
    const stars: Progress["stars"] = {};
    for (const key of Object.keys(parsed.stars ?? {})) {
      const level = Number(key);
      const value = parsed.stars?.[key];
      if (!isLevel(level) || (value !== 1 && value !== 2 && value !== 3)) continue;
      stars[level] = value;
    }
    return { stars };
  } catch {
    return { stars: {} };
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* Ignore private-mode storage failures. */
  }
}

export function loadMedia(): SavedMedia {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_MEDIA };
    const parsed = JSON.parse(raw) as Partial<SavedMedia>;
    const volume = typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : DEFAULT_MEDIA.volume;
    return {
      sound: parsed.sound !== false,
      voice: parsed.voice !== false,
      volume,
    };
  } catch {
    return { ...DEFAULT_MEDIA };
  }
}

export function saveMedia(settings: SavedMedia): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* Ignore private-mode storage failures. */
  }
}

/** Ids of riddles this browser has played lately, oldest first. */
export function loadRecentIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && id.length > 0).slice(-RECENT_LIMIT);
  } catch {
    return [];
  }
}

export function rememberRiddle(id: string): void {
  if (!id) return;
  try {
    const next = [...loadRecentIds().filter((item) => item !== id), id].slice(-RECENT_LIMIT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* Ignore private-mode storage failures. */
  }
}
