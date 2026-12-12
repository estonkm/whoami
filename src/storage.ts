import type { Category, FamilyRiddle, Tier } from "./types";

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

export function sanitizeFamilyDraft(input: {
  answer: string;
  clue: string;
  hints: string[];
  fact: string;
  tier: string;
  category: string;
}): { ok: true; value: FamilyRiddle } | { ok: false; error: string } {
  const answer = cleanText(input.answer, 40);
  const clue = cleanText(input.clue, 280);
  const fact = cleanText(input.fact, 180);
  const hints = input.hints.map((hint) => cleanText(hint, 140)).filter(Boolean).slice(0, 3);
  if (!clue) return { ok: false, error: "Add a clue so the mystery has something to say." };
  if (!answer) return { ok: false, error: "Add the answer grown-ups will check." };
  const tier = TIERS.has(input.tier as Tier) ? (input.tier as Tier) : "easy";
  const category = CATEGORIES.has(input.category as Category) ? (input.category as Category) : "everyday";
  return {
    ok: true,
    value: {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `fam-${Date.now()}`,
      answer,
      clue,
      hints,
      fact,
      tier,
      category,
    },
  };
}

function isFamilyRiddle(value: unknown): value is FamilyRiddle {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<FamilyRiddle>;
  return (
    typeof row.id === "string" &&
    typeof row.answer === "string" &&
    typeof row.clue === "string" &&
    Array.isArray(row.hints) &&
    typeof row.fact === "string" &&
    TIERS.has(row.tier as Tier) &&
    CATEGORIES.has(row.category as Category)
  );
}

export function loadFamily(): FamilyRiddle[] {
  try {
    const raw = localStorage.getItem(FAMILY_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isFamilyRiddle).slice(0, 100);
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
