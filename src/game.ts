import { STARTER_RIDDLES } from "./riddles";
import type { ClueCard, FamilyRiddle, Level, Riddle, Topic } from "./types";

export const POINT_LADDER = [100, 75, 50, 25] as const;
export const STARTER_CLUES = 3;
export const MAX_EXTRAS = 3;
/** Extra points for a correct answer, scaled by how much of the round limit is left. */
export const SPEED_BONUS_MAX = 20;
export const URGENT_SECONDS = 30;
export const DEFAULT_ROUND_LIMIT = 300;

export const NUDGES = [
  "Good try! The mystery is still hiding.",
  "Ooh, not quite. Want another look at the clues?",
  "Nice idea! Try another guess.",
  "Almost a storybook ending. Keep going!",
  "That was brave guessing. The pictures are whispering.",
  "Hmm, not this time. You've got this!",
  "What a creative guess. The answer is still backstage.",
  "So close in spirit! Give it another go.",
];

export function pointsForExtras(extrasUnlocked: number): number {
  const index = Math.max(0, Math.min(extrasUnlocked, POINT_LADDER.length - 1));
  return POINT_LADDER[index];
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/** Small bonus for answering early. No bonus when the timer is off or the limit has passed. */
export function speedBonus(elapsedSeconds: number, limitSeconds: number): number {
  if (limitSeconds <= 0) return 0;
  const remaining = Math.max(0, limitSeconds - elapsedSeconds);
  const ratio = Math.min(1, remaining / limitSeconds);
  return Math.round(SPEED_BONUS_MAX * ratio);
}

export function pointsForRound(
  extrasUnlocked: number,
  elapsedSeconds: number,
  limitSeconds: number,
  expired: boolean,
): number {
  if (expired) return 0;
  return pointsForExtras(extrasUnlocked) + speedBonus(elapsedSeconds, limitSeconds);
}

export function extraCount(clues: ClueCard[]): number {
  return Math.max(0, Math.min(MAX_EXTRAS, clues.length - STARTER_CLUES));
}

export function visibleClues(clues: ClueCard[], extrasUnlocked: number): ClueCard[] {
  const extras = Math.max(0, Math.min(extrasUnlocked, extraCount(clues)));
  return clues.slice(0, Math.min(clues.length, STARTER_CLUES + extras));
}

export function familyToRiddle(family: FamilyRiddle): Riddle {
  return {
    id: family.id,
    answer: family.answer,
    aliases: [],
    clues: family.clues.slice(0, STARTER_CLUES + MAX_EXTRAS),
    fact: family.fact || "Somebody in your family invented this riddle.",
    level: family.level,
    topic: family.topic,
    artId: "monogram",
  };
}

export function buildPool(
  options: { level: Level; topic: Topic | "mix"; includeFamily: boolean },
  family: FamilyRiddle[],
): Riddle[] {
  const extras = options.includeFamily ? family.map(familyToRiddle) : [];
  return [...STARTER_RIDDLES, ...extras].filter(
    (riddle) =>
      riddle.level === options.level && (options.topic === "mix" || riddle.topic === options.topic),
  );
}

export function dealRiddles<T>(items: T[], count: number, rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(Math.max(count, 0), copy.length));
}

/** How many riddles one visit to a case plays. The pool is larger, so the seven can change. */
export const ROUND_COUNT = 7;

/**
 * Deal one visit to a case.
 * Vaccine still opens a fresh Level 1. Recently played ids are skipped when
 * enough new riddles remain, and otherwise they wait at the back of the line.
 */
export function dealLevel(pool: Riddle[], rng: () => number = Math.random, avoid: string[] = []): Riddle[] {
  const avoided = new Set(avoid);
  const fresh = pool.filter((riddle) => !avoided.has(riddle.id));
  const source = fresh.length >= ROUND_COUNT ? fresh : pool;
  const opener = source.find((riddle) => riddle.id === "vaccine" && !avoided.has(riddle.id));
  const rest = source.filter((riddle) => riddle.id !== opener?.id);
  const preferred = dealRiddles(
    rest.filter((riddle) => !avoided.has(riddle.id)),
    rest.length,
    rng,
  );
  const repeats = dealRiddles(
    rest.filter((riddle) => avoided.has(riddle.id)),
    rest.length,
    rng,
  );
  const ordered = opener ? [opener, ...preferred, ...repeats] : [...preferred, ...repeats];
  return ordered.slice(0, Math.min(ROUND_COUNT, ordered.length));
}

export function starsFor(earned: number, rounds: number): 1 | 2 | 3 {
  if (rounds <= 0) return 1;
  const ratio = earned / (rounds * 100);
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.55) return 2;
  return 1;
}

export function nudgeFor(previous: string | null, rng: () => number = Math.random): string {
  const choices = NUDGES.filter((line) => line !== previous);
  const pool = choices.length ? choices : NUDGES;
  return pool[Math.floor(rng() * pool.length)] ?? NUDGES[0];
}
