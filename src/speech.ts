import { mediaPrefs } from "./media";
import { questionSpeechSteps, WHO_AM_I_QUESTION } from "./question";

interface SpeechStep {
  text: string;
  rate: number;
  pitch: number;
  gap: number;
}

let token = 0;
let chosen: SpeechSynthesisVoice | null = null;
let clipToken = 0;
let speechPrimed = false;
let watchdog = 0;

const ROBOTIC = /espeak|robot|compact|zarvox|bad news|bells|boing|whisper|trinoids|albert|bahh/i;
const TYPE_FALLBACK = "This browser can't hear guesses yet. You can type a guess!";

/** Higher is warmer and more natural. Robotic system voices sink to the bottom. */
export function voiceScore(voice: { name: string; lang: string }): number {
  if (ROBOTIC.test(voice.name)) return -100;
  const lang = voice.lang.toLowerCase();
  let score = lang.startsWith("en") ? 20 : 0;
  if (lang === "en-us" || lang === "en-gb") score += 4;
  if (/neural|natural|premium|enhanced/i.test(voice.name)) score += 16;
  // A grown-up male voice carries the question. Female voices stay available as a fallback.
  if (
    /andrew|guy|davis|christopher|eric|tony|ryan|george|daniel|james|brian|david|fred|aaron|rishi|malcolm|arthur|gordon|lee|alex|mark|oliver/i.test(
      voice.name,
    ) ||
    /google uk english male|microsoft guy|microsoft david|microsoft mark|\bmale\b/i.test(voice.name)
  ) {
    score += 48;
  }
  if (/jenny|aria|samantha|ava|emma|michelle|sonia|libby|ana|zira|serena|karen|moira|fiona|female/i.test(voice.name)) {
    score += 6;
  }
  return score;
}

export function preferSpokenVoice<T extends { name: string; lang: string }>(voices: T[]): T | null {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  const pool = english.length ? english : voices;
  if (!pool.length) return null;
  return [...pool].sort((a, b) => voiceScore(b) - voiceScore(a))[0] ?? null;
}

function synth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
    return null;
  }
  return window.speechSynthesis;
}

export function canSpeak(): boolean {
  return synth() !== null;
}

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export function canListen(): boolean {
  if (typeof window === "undefined" || window.isSecureContext === false) return false;
  return recognitionCtor() !== null;
}

/** A kid-facing reason listening is unavailable, or null when the mic can start. */
export function listenBlocker(): string | null {
  if (typeof window === "undefined") return TYPE_FALLBACK;
  if (window.isSecureContext === false) return "Listening needs a secure page. You can type a guess!";
  if (!recognitionCtor()) return TYPE_FALLBACK;
  return null;
}

export function listenErrorMessage(code: string): string | null {
  if (code === "aborted") return null;
  if (code === "no-speech") return "I didn't catch that. Try again, or type it!";
  if (code === "not-allowed" || code === "service-not-allowed") return "The microphone needs a yes. You can type a guess!";
  if (code === "audio-capture") return "I can't find a microphone. You can type a guess!";
  if (code === "network") return "I can't reach the listening service right now. You can type a guess!";
  if (code === "language-not-supported") return TYPE_FALLBACK;
  return "Let's use typing for this guess.";
}

function chooseVoice(synthesis: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = synthesis.getVoices();
  if (!voices.length) return chosen;
  chosen = preferSpokenVoice(voices);
  return chosen;
}

export function prepareVoices(): void {
  const synthesis = synth();
  if (!synthesis) return;
  const refresh = () => chooseVoice(synthesis);
  refresh();
  synthesis.addEventListener("voiceschanged", refresh);
  try {
    synthesis.getVoices();
  } catch {
    /* Some engines throw until a gesture. */
  }
}

function armWatchdog(): void {
  window.clearInterval(watchdog);
  watchdog = window.setInterval(() => {
    try {
      synth()?.resume();
    } catch {
      /* Ignore engines that throw while paused. */
    }
  }, 4000);
}

function clearWatchdog(): void {
  window.clearInterval(watchdog);
}

export function cancelSpeech(): void {
  token += 1;
  clearWatchdog();
  try {
    synth()?.cancel();
  } catch {
    /* Ignore browsers that throw on cancel. */
  }
}

export function resetSpeechPrime(): void {
  speechPrimed = false;
}

export const MISS_LINE = "That's not what I'm looking for. Try again.";
export const CLOSE_LINE = "That's close, but not what I'm looking for.";

const CLIP_FILES = {
  who: "who-am-i.mp3",
  miss: "not-looking.mp3",
  close: "close-looking.mp3",
} as const;

type ClipId = keyof typeof CLIP_FILES;

const clips = new Map<ClipId, HTMLAudioElement>();

function audioFor(id: ClipId): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  let element = clips.get(id);
  if (!element) {
    element = new Audio(`${import.meta.env.BASE_URL}audio/${CLIP_FILES[id]}`);
    element.preload = "auto";
    clips.set(id, element);
  }
  element.volume = Math.min(1, Math.max(0, mediaPrefs.volume));
  return element;
}

function pauseClips(): void {
  clips.forEach((element) => {
    element.onended = null;
    element.onerror = null;
    try {
      element.pause();
    } catch {
      /* already stopped */
    }
  });
}

export function preloadQuestionClip(): void {
  (Object.keys(CLIP_FILES) as ClipId[]).forEach((id) => {
    try {
      audioFor(id)?.load();
    } catch {
      /* a failed preload falls back to speech synthesis */
    }
  });
}

export function syncQuestionClipVolume(): void {
  const volume = Math.min(1, Math.max(0, mediaPrefs.volume));
  clips.forEach((element) => {
    element.volume = volume;
  });
}

export function stopQuestionClip(): void {
  clipToken += 1;
  pauseClips();
}

/**
 * Unlocks speech synthesis inside the Play tap.
 * A zero-volume utterance is ignored on iOS, so this queues a very short,
 * nearly silent syllable. Later clue lines can then speak outside the gesture.
 */
export function primeSpeech(): void {
  const synthesis = synth();
  if (!synthesis || !mediaPrefs.voice || mediaPrefs.volume <= 0.001) return;
  try {
    synthesis.resume();
    synthesis.getVoices();
    if (speechPrimed) return;
    const primer = new SpeechSynthesisUtterance("a");
    primer.volume = 0.01;
    primer.rate = 2.8;
    primer.pitch = 0.5;
    primer.lang = "en-US";
    synthesis.speak(primer);
    speechPrimed = true;
  } catch {
    /* Speech is optional. */
  }
}

function playOne(id: ClipId, mine: number, onDone: () => void, onFail: () => void): void {
  const element = audioFor(id);
  if (!element || mine !== clipToken) {
    onFail();
    return;
  }
  pauseClips();
  syncQuestionClipVolume();
  let settled = false;
  const finish = (ok: boolean) => {
    if (settled || mine !== clipToken) return;
    settled = true;
    window.clearTimeout(timer);
    if (ok) onDone();
    else onFail();
  };
  const timer = window.setTimeout(() => finish(true), 8000);
  element.onended = () => finish(true);
  element.onerror = () => finish(false);
  try {
    element.currentTime = 0;
  } catch {
    /* The element may not have metadata yet. play() still starts at the beginning. */
  }
  let pending: Promise<void> | void;
  try {
    pending = element.play();
  } catch {
    finish(false);
    return;
  }
  if (pending && typeof pending.catch === "function") {
    void pending.catch((error: unknown) => {
      if (mine !== clipToken) return;
      const name = error instanceof DOMException ? error.name : "";
      if (name === "AbortError") return;
      finish(false);
    });
  }
}

/** Play recorded phrases in order. onFail runs when the first phrase cannot start. */
export function playClipSequence(ids: ClipId[], onDone: () => void, onFail: () => void): void {
  if (!mediaPrefs.voice || mediaPrefs.volume <= 0.001 || ids.length === 0) {
    onFail();
    return;
  }
  const mine = ++clipToken;
  const next = (index: number) => {
    if (mine !== clipToken) return;
    const id = ids[index];
    if (!id) {
      onDone();
      return;
    }
    playOne(
      id,
      mine,
      () => next(index + 1),
      () => {
        if (mine !== clipToken) return;
        if (index === 0) onFail();
        else onDone();
      },
    );
  };
  next(0);
}

/** Play the recorded question. Calls onDone when it finishes, onFail if it cannot play. */
export function playQuestionClip(onDone: () => void, onFail: () => void): void {
  playClipSequence(["who"], onDone, onFail);
}

function whenVoicesReady(synthesis: SpeechSynthesis, fn: () => void): void {
  if (synthesis.getVoices().length) {
    fn();
    return;
  }
  let ran = false;
  const go = () => {
    if (ran) return;
    ran = true;
    synthesis.removeEventListener("voiceschanged", go);
    fn();
  };
  synthesis.addEventListener("voiceschanged", go);
  try {
    synthesis.getVoices();
  } catch {
    /* continue to the timeout */
  }
  window.setTimeout(go, 280);
}

function speakSteps(steps: SpeechStep[], onDone?: () => void): void {
  const synthesis = synth();
  if (!synthesis || !mediaPrefs.voice || mediaPrefs.volume <= 0.001) {
    onDone?.();
    return;
  }
  const mine = ++token;
  armWatchdog();
  const finish = () => {
    if (mine !== token) return;
    clearWatchdog();
    onDone?.();
  };
  const run = () => {
    if (mine !== token || !mediaPrefs.voice) return;
    try {
      synthesis.cancel();
    } catch {
      /* continue */
    }
    try {
      synthesis.resume();
    } catch {
      /* continue */
    }
    // Chrome drops an utterance spoken in the same turn as cancel().
    window.setTimeout(() => utter(0), 50);
  };
  const utter = (index: number) => {
    if (mine !== token || !mediaPrefs.voice) return;
    const step = steps[index];
    if (!step) {
      finish();
      return;
    }
    try {
      synthesis.resume();
      const utterance = new SpeechSynthesisUtterance(step.text);
      utterance.rate = step.rate;
      utterance.pitch = step.pitch;
      utterance.volume = Math.min(1, Math.max(0.05, mediaPrefs.volume));
      utterance.lang = "en-US";
      const voice = chooseVoice(synthesis);
      if (voice) utterance.voice = voice;
      let moved = false;
      const advance = () => {
        if (moved || mine !== token) return;
        moved = true;
        window.clearTimeout(safety);
        if (index + 1 >= steps.length) finish();
        else window.setTimeout(() => utter(index + 1), step.gap);
      };
      const safety = window.setTimeout(advance, Math.min(9000, 800 + step.text.length * 85));
      utterance.onend = advance;
      utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
        const code = event.error ?? "";
        if ((code === "interrupted" || code === "canceled") && mine !== token) return;
        advance();
      };
      synthesis.speak(utterance);
    } catch {
      finish();
    }
  };
  whenVoicesReady(synthesis, run);
}

export function speakQuestionPhrase(phrase: string = WHO_AM_I_QUESTION, onDone?: () => void): void {
  const steps = phrase === WHO_AM_I_QUESTION || !phrase ? questionSpeechSteps() : [{ text: phrase, rate: 0.72, pitch: 1.08, gap: 0 }];
  speakSteps(steps, onDone);
}

export function speakClues(clue: string | string[]): void {
  const lines = (Array.isArray(clue) ? clue : [clue])
    .map((line) => line.replace(/\s+/g, " ").trim().slice(0, 220))
    .filter(Boolean)
    .slice(0, 6);
  if (!lines.length) return;
  const steps: SpeechStep[] = lines.map((line) => ({
    text: line,
    rate: 0.9,
    pitch: 0.94,
    gap: 620,
  }));
  steps.push({ text: "Your turn.", rate: 0.88, pitch: 0.92, gap: 0 });
  speakSteps(steps);
}

/** Eston's reply for a miss, then his question again. Speech synthesis covers a missing clip. */
export function speakWrong(close: boolean): void {
  const line = close ? CLOSE_LINE : MISS_LINE;
  const first: ClipId = close ? "close" : "miss";
  cancelSpeech();
  playClipSequence(
    [first],
    () => {
      playClipSequence(["who"], () => undefined, () => speakSteps(questionSpeechSteps()));
    },
    () => {
      speakSteps([{ text: line, rate: 0.88, pitch: 0.9, gap: 480 }, ...questionSpeechSteps()]);
    },
  );
}

export function speakReveal(answer: string, fact: string, celebrate = false): void {
  const name = answer.replace(/\s+/g, " ").trim().slice(0, 40);
  const line = fact.replace(/\s+/g, " ").trim().slice(0, 180);
  const lead = celebrate ? "Correct! " : "";
  speakSteps([{ text: `${lead}${name}! ${line}`, rate: celebrate ? 0.94 : 0.96, pitch: celebrate ? 1.16 : 1.06, gap: 0 }]);
}

export function speakLine(text: string): void {
  const line = text.replace(/\s+/g, " ").trim().slice(0, 160);
  if (!line) return;
  speakSteps([{ text: line, rate: 0.96, pitch: 1.05, gap: 0 }]);
}

export function createRecognizer(): SpeechRecognitionLike | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  try {
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    return rec;
  } catch {
    return null;
  }
}
