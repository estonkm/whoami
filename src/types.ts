export type Tier = "easy" | "medium" | "tricky";
export type Category = "animals" | "nature" | "space" | "everyday";

export interface Riddle {
  id: string;
  answer: string;
  aliases: string[];
  clue: string;
  hints: string[];
  fact: string;
  tier: Tier;
  category: Category;
  artId: string;
  illustrated: boolean;
}

export interface FamilyRiddle {
  id: string;
  answer: string;
  clue: string;
  hints: string[];
  fact: string;
  tier: Tier;
  category: Category;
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
  illustrated: boolean;
  playerId: string;
  playerName: string;
  earned: number;
  correct: boolean;
  fact: string;
}

export interface GameConfig {
  mode: "solo" | "pass";
  rounds: 5 | 8 | 10;
  tier: Tier | "all";
  category: Category | "mix";
  includeFamily: boolean;
  teamName: string;
  soloAvatar: AvatarId;
  players: Player[];
}

export const CATEGORY_LABEL: Record<Category, string> = {
  animals: "Animals",
  nature: "Nature & Weather",
  space: "Space & Science",
  everyday: "Everyday Things",
};

export const TIER_LABEL: Record<Tier, string> = {
  easy: "Easy",
  medium: "Medium",
  tricky: "Tricky",
};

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
