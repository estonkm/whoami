export interface PickerArt {
  id: string;
  label: string;
}

export const CLUE_PICKER: PickerArt[] = [
  { id: "pick-giggle", label: "Giggling kids" },
  { id: "pick-shrug", label: "A big shrug" },
  { id: "pick-ocean", label: "Ocean waves" },
  { id: "pick-tree", label: "A tree" },
  { id: "pick-moon", label: "Moon and stars" },
  { id: "pick-sun", label: "Sunshine" },
  { id: "pick-bed", label: "A cozy bed" },
  { id: "pick-book", label: "A book" },
  { id: "pick-heart", label: "A heart" },
  { id: "pick-star", label: "A gold star" },
  { id: "pick-home", label: "A little house" },
  { id: "pick-bug", label: "A friendly bug" },
  { id: "pick-fish", label: "A fish" },
  { id: "pick-bird", label: "A bird" },
  { id: "pick-flower", label: "A flower" },
  { id: "pick-rain", label: "Rain" },
  { id: "pick-snow", label: "Snow" },
  { id: "pick-mountain", label: "A mountain" },
  { id: "pick-key", label: "A key" },
  { id: "pick-clock", label: "A clock" },
  { id: "pick-music", label: "Music notes" },
  { id: "pick-ball", label: "A ball" },
  { id: "pick-hat", label: "A hat" },
  { id: "pick-cup", label: "A cup" },
  { id: "pick-apple", label: "An apple" },
  { id: "pick-rocket", label: "A rocket" },
  { id: "pick-paw", label: "A paw print" },
  { id: "pick-spark", label: "A spark" },
  { id: "pick-question", label: "A mystery mark" },
];

export const PICKER_IDS = new Set(CLUE_PICKER.map((item) => item.id));

export const DEFAULT_PICKER_ID = CLUE_PICKER[0]?.id ?? "pick-question";
