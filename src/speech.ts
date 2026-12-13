import { mediaPrefs } from "./media";
import { questionUtterance, WHO_AM_I_QUESTION } from "./question";

interface SpeechStep {
  text: string;
  rate: number;
  pitch: number;
  gap: number;
}

let token = 0;
let chosen: SpeechSynthesisVoice | null = null;
let clip: HTMLAudioElement | null = null;
let clipToken = 0;

const ROBOTIC = /espeak|robot|compact|zarvox|bad news|bells|boing|whisper|trinoids|albert|bahh/i;

/** Higher is warmer and more natural. Robotic system voices sink to the bottom. */
export function voiceScore(voice: { name: string; lang: string }): number {
  if (ROBOTIC.test(voice.name)) return -100;
  const lang = voice.lang.toLowerCase();
  let score = lang.startsWith("en") ? 20 : 0;
  if (lang === "en-us" || lang === "en-gb") score += 4;
  const ranked: RegExp[] = [
    /neural|natural|premium|enhanced/i,
    /jenny|aria|samantha|ava|emma|michelle|sonia|libby/i,
    /google uk english female|google us english|microsoft zira|serena|karen|moira|fiona/i,
    /female/i,
  ];
  ranked.forEach((pattern, index) => {
    if (pattern.test(voice.name)) score += (ranked.length - index) * 8;
  });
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

export function canListen(): boolean {
  return typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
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
  chooseVoice(synthesis);
  synthesis.onvoiceschanged = () => chooseVoice(synthesis);
}

export function cancelSpeech(): void {
  token += 1;
  try {
    synth()?.cancel();
  } catch {
    /* Ignore browsers that throw on cancel. */
  }
}

function clipSource(): string {
  return `${import.meta.env.BASE_URL}audio/who-am-i.mp3`;
}

export function preloadQuestionClip(): void {
  if (typeof Audio === "undefined") return;
  if (!clip) {
    clip = new Audio(clipSource());
    clip.preload = "auto";
  }
}

export function syncQuestionClipVolume(): void {
  if (!clip) return;
  clip.volume = Math.min(1, Math.max(0, mediaPrefs.volume));
}

export function stopQuestionClip(): void {
  clipToken += 1;
  if (!clip) return;
  clip.onended = null;
  clip.onerror = null;
  try {
    clip.pause();
  } catch {
    /* ignore */
  }
}

/** Unlocks speech synthesis during the click that starts a riddle, so later clue lines are allowed to play. */
export function primeSpeech(): void {
  const synthesis = synth();
  if (!synthesis || !mediaPrefs.voice || mediaPrefs.volume <= 0.001) return;
  try {
    synthesis.resume();
    const primer = new SpeechSynthesisUtterance(" ");
    primer.volume = 0;
    primer.rate = 2;
    primer.lang = "en-US";
    synthesis.speak(primer);
  } catch {
    /* Speech is optional. */
  }
}

export function playQuestionClip(onDone: () => void, onFail: () => void): void {
  if (!mediaPrefs.voice || mediaPrefs.volume <= 0.001) {
    onFail();
    return;
  }
  preloadQuestionClip();
  if (!clip) {
    onFail();
    return;
  }
  const mine = ++clipToken;
  clip.onended = null;
  clip.onerror = null;
  try {
    clip.pause();
  } catch {
    /* ignore */
  }
  syncQuestionClipVolume();
  const finish = () => {
    if (mine === clipToken) onDone();
  };
  const fail = () => {
    if (mine === clipToken) onFail();
  };
  clip.onended = finish;
  clip.onerror = fail;
  try {
    clip.currentTime = 0;
  } catch {
    /* The element may not have metadata yet. play() still starts at the beginning. */
  }
  let pending: Promise<void> | void;
  try {
    pending = clip.play();
  } catch {
    fail();
    return;
  }
  if (pending && typeof pending.catch === "function") {
    void pending.catch((error: unknown) => {
      if (mine !== clipToken) return;
      const name = error instanceof DOMException ? error.name : "";
      if (name === "AbortError") return;
      fail();
    });
  }
}

function speakSteps(steps: SpeechStep[], onDone?: () => void): void {
  const synthesis = synth();
  if (!synthesis || !mediaPrefs.voice || mediaPrefs.volume <= 0.001) {
    onDone?.();
    return;
  }
  const mine = ++token;
  try {
    synthesis.cancel();
  } catch {
    /* continue */
  }
  const utter = (index: number) => {
    if (mine !== token || !mediaPrefs.voice) return;
    const step = steps[index];
    if (!step) {
      onDone?.();
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(step.text);
      utterance.rate = step.rate;
      utterance.pitch = step.pitch;
      utterance.volume = Math.min(1, Math.max(0, mediaPrefs.volume));
      utterance.lang = "en-US";
      const voice = chooseVoice(synthesis);
      if (voice) utterance.voice = voice;
      const next = () => {
        if (mine !== token) return;
        if (index + 1 >= steps.length) onDone?.();
        else window.setTimeout(() => utter(index + 1), step.gap);
      };
      utterance.onend = next;
      utterance.onerror = next;
      synthesis.speak(utterance);
    } catch {
      onDone?.();
    }
  };
  utter(0);
}

export function speakQuestionPhrase(phrase: string = WHO_AM_I_QUESTION, onDone?: () => void): void {
  const uttered = questionUtterance(phrase || WHO_AM_I_QUESTION);
  speakSteps([{ text: uttered.text, rate: uttered.rate, pitch: uttered.pitch, gap: 0 }], onDone);
}

export function speakClues(clue: string | string[]): void {
  const lines = (Array.isArray(clue) ? clue : [clue])
    .map((line) => line.replace(/\s+/g, " ").trim().slice(0, 220))
    .filter(Boolean)
    .slice(0, 6);
  if (!lines.length) return;
  speakSteps(
    lines.map((line, index) => ({
      text: line,
      rate: 0.92,
      pitch: 1.04,
      gap: index === lines.length - 1 ? 0 : 420,
    })),
  );
}

export function speakReveal(answer: string, fact: string): void {
  const name = answer.replace(/\s+/g, " ").trim().slice(0, 40);
  const line = fact.replace(/\s+/g, " ").trim().slice(0, 180);
  speakSteps([{ text: `${name}! ${line}`, rate: 0.96, pitch: 1.06, gap: 0 }]);
}

export function speakLine(text: string): void {
  const line = text.replace(/\s+/g, " ").trim().slice(0, 160);
  if (!line) return;
  speakSteps([{ text: line, rate: 0.96, pitch: 1.05, gap: 0 }]);
}

export function createRecognizer(): SpeechRecognitionLike | null {
  const Ctor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!Ctor) return null;
  try {
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 4;
    return rec;
  } catch {
    return null;
  }
}
