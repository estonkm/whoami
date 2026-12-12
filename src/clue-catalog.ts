import { BANK_A } from "./clue-bank-a";
import { BANK_B } from "./clue-bank-b";
import { BANK_C } from "./clue-bank-c";
import type { ClueIcon, FamilyClueIcon } from "./clue-model";

export const CLUE_ICONS: Record<string, ClueIcon> = { ...BANK_A, ...BANK_B, ...BANK_C };

const sourceIds = [...Object.keys(BANK_A), ...Object.keys(BANK_B), ...Object.keys(BANK_C)];
if (new Set(sourceIds).size !== sourceIds.length) {
  const seen = new Set<string>();
  const dupes = sourceIds.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
  throw new Error(`Duplicate clue pictures: ${dupes.join(", ")}`);
}

export const CLUE_ART_IDS = Object.keys(CLUE_ICONS);

export const FAMILY_CLUE_ICONS: FamilyClueIcon[] = [
  { id: "c-tiny-pipe", label: "Tiny pipe" },
  { id: "c-scared-kid", label: "Scared kid" },
  { id: "c-passport-plane", label: "Passport and airplane" },
  { id: "c-long-neck", label: "Long neck" },
  { id: "c-safari", label: "Safari" },
  { id: "c-spiral-horn", label: "Spiral horn" },
  { id: "c-unicorn", label: "Unicorn" },
  { id: "c-swim", label: "Swimming" },
  { id: "c-tuxedo", label: "Suit" },
  { id: "c-big-ears", label: "Big ears" },
  { id: "c-hose", label: "Hose" },
  { id: "c-crawler", label: "Crawler" },
  { id: "c-cocoon", label: "Little case" },
  { id: "c-wake-wings", label: "Wings" },
  { id: "c-many-arms", label: "Many arms" },
  { id: "c-night-fly", label: "Night flight" },
  { id: "c-pocket-baby", label: "Pocket" },
  { id: "c-from-sky", label: "Sky" },
  { id: "c-every-color", label: "Every color" },
  { id: "c-mountain", label: "Mountain" },
  { id: "c-become-tree", label: "Tree" },
  { id: "c-ball-light", label: "Ball of light" },
  { id: "c-white-line", label: "White line in the sky" },
  { id: "c-tug-metal", label: "Tugging metal" },
  { id: "c-loop-star", label: "Loop around a star" },
  { id: "c-built", label: "Built with tools" },
  { id: "c-morning-teeth", label: "Teeth" },
  { id: "c-clouds-cry", label: "Crying cloud" },
  { id: "c-hands-no-clap", label: "Hands" },
  { id: "c-face-no-smile", label: "Face" },
  { id: "c-open-locked", label: "Lock" },
  { id: "c-birthday", label: "Birthday" },
  { id: "c-soft", label: "Something soft" },
  { id: "c-flame-hat", label: "Flame hat" },
  { id: "c-heart", label: "Heart" },
  { id: "c-book", label: "Book" },
  { id: "c-house", label: "House" },
  { id: "c-music", label: "Music" },
  { id: "c-map", label: "Map" },
  { id: "c-leaf", label: "Leaf" },
  { id: "c-star", label: "Star" },
  { id: "c-fish", label: "Fish" },
];

export const FAMILY_CLUE_ICON_IDS = new Set(FAMILY_CLUE_ICONS.map((icon) => icon.id));
