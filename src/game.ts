import { STARTER_RIDDLES } from "./riddles";
import type { Category, FamilyRiddle, Riddle, Tier } from "./types";

export const POINT_LADDER = [100, 70, 40, 20] as const;

export const NUDGES = [
  "Good try! The mystery is still hiding.",
  "Ooh, not quite. Want to hear the clue again?",
  "Nice idea! Try another guess.",
  "Almost a storybook ending. Keep going!",
  "That was brave guessing. Listen for a clue in the words.",
  "Hmm, not this time. You've got this!",
  "What a creative guess. The answer is still backstage.",
  "So close in spirit! Give it another go.",
];

export function pointsForHints(hintsUsed: number): number {
  const index = Math.max(0, Math.min(hintsUsed, POINT_LADDER.length - 1));
  return POINT_LADDER[index];
}

export function familyToRiddle(family: FamilyRiddle): Riddle {
  return {
    id: family.id,
    answer: family.answer,
    aliases: [],
    clue: family.clue,
    hints: family.hints.slice(0, 3),
    fact: family.fact || "Somebody in your family invented this riddle.",
    tier: family.tier,
    category: family.category,
    artId: "monogram",
    illustrated: false,
  };
}

export function buildPool(
  options: { tier: Tier | "all"; category: Category | "mix"; includeFamily: boolean },
  family: FamilyRiddle[],
): Riddle[] {
  const extras = options.includeFamily ? family.map(familyToRiddle) : [];
  return [...STARTER_RIDDLES, ...extras].filter(
    (riddle) =>
      (options.tier === "all" || riddle.tier === options.tier) &&
      (options.category === "mix" || riddle.category === options.category),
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

export function pictureChoices(
  answer: Riddle,
  bank: Riddle[],
  rng: () => number = Math.random,
): Riddle[] | null {
  if (!answer.illustrated) return null;
  const others = bank.filter((riddle) => riddle.illustrated && riddle.id !== answer.id);
  const same = dealRiddles(
    others.filter((riddle) => riddle.category === answer.category),
    others.length,
    rng,
  );
  const rest = dealRiddles(
    others.filter((riddle) => riddle.category !== answer.category),
    others.length,
    rng,
  );
  const picked = [...same, ...rest].slice(0, 3);
  if (picked.length < 3) return null;
  return dealRiddles([answer, ...picked], 4, rng);
}

export function nudgeFor(previous: string | null, rng: () => number = Math.random): string {
  const choices = NUDGES.filter((line) => line !== previous);
  const pool = choices.length ? choices : NUDGES;
  return pool[Math.floor(rng() * pool.length)] ?? NUDGES[0];
}
