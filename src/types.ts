export type Tier = "easy" | "medium" | "tricky";
export type Category = "animals" | "nature" | "space" | "everyday";

/** A line of the riddle paired with a picture of the clue, never the answer. */
export interface PicturedLine {
  text: string;
  artId: string;
}

export interface Riddle {
  id: string;
  answer: string;
  aliases: string[];
  /** Full line read aloud after the “Who… am… I?” intro. */
  clue: string;
  beats: PicturedLine[];
  hints: PicturedLine[];
  fact: string;
  tier: Tier;
  category: Category;
  /** Illustration of the answer, shown only on the flip. */
  artId: string;
  illustrated: boolean;
}

export interface FamilyRiddle {
  id: string;
  answer: string;
  beats: PicturedLine[];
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
