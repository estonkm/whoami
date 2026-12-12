import { FAMILY_CLUE_ICON_IDS } from "./clue-catalog";
import type { Category, FamilyRiddle, PicturedLine, Tier } from "./types";

const FAMILY_KEY = "whoami.familyRiddles.v1";
const SETTINGS_KEY = "whoami.settings.v1";

export interface SavedMedia {
  sound: boolean;
  voice: boolean;
  volume: number;
}

export const DEFAULT_MEDIA: SavedMedia = { sound: true, voice: true, volume: 0.8 };

const TIERS = new Set<Tier>(["easy", "medium", "tricky"]);
const CATEGORIES = new Set<Category>(["animals", "nature", "space", "everyday"]);

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

function cleanArtId(value: unknown): string {
  if (typeof value !== "string") return "";
  return FAMILY_CLUE_ICON_IDS.has(value) ? value : "";
}

function cleanBeats(value: unknown): PicturedLine[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((beat) => {
      if (!beat || typeof beat !== "object") return null;
      const row = beat as Partial<PicturedLine>;
      const text = cleanText(row.text, 140);
      if (!text) return null;
      return { text, artId: cleanArtId(row.artId) };
    })
    .filter((beat): beat is PicturedLine => beat !== null)
    .slice(0, 3);
}

export function sanitizeFamilyDraft(input: {
  answer: string;
  beats: { text: string; artId: string }[];
  hints: string[];
  fact: string;
  tier: string;
  category: string;
}): { ok: true; value: FamilyRiddle } | { ok: false; error: string } {
  const answer = cleanText(input.answer, 40);
  const fact = cleanText(input.fact, 180);
  const hints = input.hints.map((hint) => cleanText(hint, 140)).filter(Boolean).slice(0, 3);
  const beats = cleanBeats(input.beats);
  if (beats.length < 2) return { ok: false, error: "Add at least two clue lines so kids can picture the mystery." };
  if (!answer) return { ok: false, error: "Add the answer grown-ups will check." };
  const tier = TIERS.has(input.tier as Tier) ? (input.tier as Tier) : "easy";
  const category = CATEGORIES.has(input.category as Category) ? (input.category as Category) : "everyday";
  return {
    ok: true,
    value: {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `fam-${Date.now()}`,
      answer,
      beats,
      hints,
      fact,
      tier,
      category,
    },
  };
}

/** Accepts the current family book and older saves that stored one clue string. */
export function normalizeFamilyRecord(value: unknown): FamilyRiddle | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<FamilyRiddle> & { clue?: unknown };
  if (typeof row.id !== "string" || typeof row.answer !== "string" || typeof row.fact !== "string") return null;
  if (!TIERS.has(row.tier as Tier) || !CATEGORIES.has(row.category as Category)) return null;
  if (!Array.isArray(row.hints) || !row.hints.every((hint) => typeof hint === "string")) return null;
  let beats = cleanBeats(row.beats);
  if (!beats.length && typeof row.clue === "string") {
    const text = cleanText(row.clue, 280);
    if (text) beats = [{ text, artId: "" }];
  }
  if (!beats.length || !cleanText(row.answer, 40)) return null;
  return {
    id: row.id,
    answer: cleanText(row.answer, 40),
    beats,
    hints: row.hints.map((hint) => cleanText(hint, 140)).filter(Boolean).slice(0, 3),
    fact: cleanText(row.fact, 180),
    tier: row.tier as Tier,
    category: row.category as Category,
  };
}

export function loadFamily(): FamilyRiddle[] {
  try {
    const raw = localStorage.getItem(FAMILY_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map(normalizeFamilyRecord).filter((row): row is FamilyRiddle => row !== null).slice(0, 100);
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
