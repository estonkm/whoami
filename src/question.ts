/** The on-screen question. Spoken as three separate words, never one rushed phrase. */
export const WHO_AM_I_QUESTION = "Who am I?";

/**
 * When each word becomes audible in Eston's "Who am I?" (take 2).
 * A long pause follows "Who". "am" and "I" sit closer together. The visual cue uses the same beats.
 */
export const QUESTION_WORD_AT_MS = [80, 1600, 2040] as const;

/** The upward chime lands with the questioning "I". */
export const QUESTION_CHIME_DELAY_SEC = 2.04;

/** Silence after each of the first two spoken words in the Web Speech fallback. */
export const QUESTION_GAP_MS = 700;

/** How long the on-screen cue stays up when voice is off, long enough for the three words. */
export const SILENT_CUE_MS = 3000;

export interface QuestionStep {
  text: string;
  rate: number;
  pitch: number;
  gap: number;
}

/**
 * Web Speech fallback when the recorded clip cannot play.
 * A lower pitch keeps a grown-up voice from sounding like a child.
 * The last word still rises, so "I?!" stays a question.
 */
export function questionSpeechSteps(): QuestionStep[] {
  return [
    { text: "Who", rate: 0.78, pitch: 0.88, gap: QUESTION_GAP_MS },
    { text: "am", rate: 0.76, pitch: 0.9, gap: QUESTION_GAP_MS },
    { text: "I?!", rate: 0.74, pitch: 1.18, gap: 0 },
  ];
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

  const phrase = WHO_AM_I_QUESTION;
  ports.playQuestion(phrase, reveal, () => {
    if (mine !== generation) return;
    ports.speakQuestion(phrase, reveal);
  });
}
