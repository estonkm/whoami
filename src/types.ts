export type Level = 1 | 2 | 3 | 4 | 5;

export type Topic = "maths" | "science" | "home" | "school" | "beach" | "nature" | "giggles";

export interface ClueCard {
  text: string;
  artId: string;
}

export interface Riddle {
  id: string;
  answer: string;
  aliases: string[];
  clues: ClueCard[];
  fact: string;
  level: Level;
  topic: Topic;
  artId: string;
}

export interface FamilyRiddle {
  id: string;
  answer: string;
  clues: ClueCard[];
  fact: string;
  level: Level;
  topic: Topic;
}

export type AvatarId =
  | "fox"
  | "owl"
  | "whale"
  | "star"
  | "sun"
  | "flower"
  | "rocket"
  | "cat"
  | "moon"
  | "frog"
  | "heart"
  | "panda";

export interface Player {
  id: string;
  name: string;
  avatar: AvatarId;
  score: number;
}

export interface RoundRecap {
  answer: string;
  artId: string;
  letter: string;
  topic: Topic;
  playerId: string;
  playerName: string;
  earned: number;
  correct: boolean;
  fact: string;
  seconds: number;
}

/** Per-riddle limit in seconds. 0 turns the timer off. */
export type RoundLimit = 0 | 60 | 120 | 180 | 300;

export interface GameConfig {
  mode: "solo" | "pass";
  level: Level;
  topic: Topic | "mix";
  includeFamily: boolean;
  teamName: string;
  soloAvatar: AvatarId;
  players: Player[];
  timeLimit: RoundLimit;
}

export interface LevelInfo {
  id: Level;
  name: string;
  short: string;
  blurb: string;
}

export const LEVELS: LevelInfo[] = [
  { id: 1, name: "Warm-Up", short: "Warm-Up", blurb: "Easy mysteries that show you how the game works." },
  { id: 2, name: "Explorer", short: "Explorer", blurb: "Look closer. Familiar things still have secrets." },
  { id: 3, name: "Clever Thinker", short: "Clever", blurb: "Sneaky clues, sideways ideas, and a few giggles." },
  { id: 4, name: "Mind Bender", short: "Bender", blurb: "Subtler hints. The answer is hiding in plain sight." },
  { id: 5, name: "Master Detective", short: "Master", blurb: "Poetic puzzles for a big, bright aha." },
];

export const TOPIC_LABEL: Record<Topic, string> = {
  maths: "Maths",
  science: "Science",
  home: "At Home",
  school: "At School",
  beach: "At the Beach",
  nature: "Nature & Wildlife",
  giggles: "Giggles",
};

export const TOPICS = Object.keys(TOPIC_LABEL) as Topic[];

export function isLevel(value: number): value is Level {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function levelInfo(level: Level): LevelInfo {
  return LEVELS[level - 1] ?? LEVELS[0];
}

export function caseTitle(level: Level): string {
  const info = levelInfo(level);
  return `Case ${info.id}: ${info.name}`;
}

export const AVATAR_IDS: AvatarId[] = [
  "fox",
  "owl",
  "whale",
  "star",
  "sun",
  "flower",
  "rocket",
  "cat",
  "moon",
  "frog",
  "heart",
  "panda",
];
