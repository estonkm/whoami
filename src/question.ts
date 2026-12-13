/** One connected question, so the final "I?" can rise instead of flattening into a statement. */
export const WHO_AM_I_QUESTION = "Who am I?";

/** How long the silent on-screen cue stays up when voice is off. */
export const SILENT_CUE_MS = 880;

export interface QuestionUtterance {
  text: string;
  rate: number;
  pitch: number;
}

/**
 * Fallback prosody for the Web Speech API.
 * One utterance, a bright pitch, and a natural pace — ellipses and slow splits
 * make engines drop the rising question tune.
 */
export function questionUtterance(phrase: string = WHO_AM_I_QUESTION): QuestionUtterance {
  return { text: phrase, rate: 1.02, pitch: 1.18 };
}

export function isCleanQuestionPhrase(text: string): boolean {
  return text === WHO_AM_I_QUESTION && !text.includes("…") && !text.includes("...");
}

export interface QuestionPrefs {
  voice: boolean;
  sound: boolean;
}

export interface QuestionPorts {
  stopAudio(): void;
  playMotif(): void;
  playQuestion(phrase: string, onDone: () => void, onFallback: () => void): void;
  speakQuestion(phrase: string, onDone: () => void): void;
  speakClues(lines: string[]): void;
  after(ms: number, fn: () => void): void;
}

export interface QuestionHooks {
  onCueStart?: () => void;
  onCueEnd?: () => void;
}

let generation = 0;
let releaseCue: (() => void) | null = null;
let stopAudio: () => void = () => {};

export function resetQuestionIntroForTests(): void {
  generation = 0;
  releaseCue = null;
  stopAudio = () => {};
}

/** Stops in-flight speech, the question clip, and the motif, and releases the visual cue. */
export function cancelQuestionIntro(): void {
  generation += 1;
  const stop = stopAudio;
  const release = releaseCue;
  releaseCue = null;
  try {
    stop();
  } finally {
    release?.();
  }
}

/**
 * Play "Who am I?" before clue lines.
 * Every riddle entry (first play, next riddle, level change, family riddle, replay, hear-again)
 * goes through this so the question cannot be skipped or stacked.
 */
export function runQuestionIntro(
  clues: string[],
  prefs: QuestionPrefs,
  ports: QuestionPorts,
  hooks: QuestionHooks = {},
): void {
  stopAudio = ports.stopAudio;
  cancelQuestionIntro();
  const mine = generation;
  let revealed = false;
  let released = false;

  const release = () => {
    if (released) return;
    released = true;
    releaseCue = null;
    hooks.onCueEnd?.();
  };
  releaseCue = release;
  hooks.onCueStart?.();
  if (prefs.sound) ports.playMotif();

  const reveal = () => {
    if (mine !== generation || revealed) return;
    revealed = true;
    release();
    if (prefs.voice && clues.length) ports.speakClues(clues);
  };

  if (!prefs.voice) {
    ports.after(SILENT_CUE_MS, reveal);
    return;
  }

  const phrase = questionUtterance().text;
  ports.playQuestion(phrase, reveal, () => {
    if (mine !== generation) return;
    ports.speakQuestion(phrase, reveal);
  });
}
