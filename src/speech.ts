import { mediaPrefs } from "./media";

interface SpeechStep {
  text: string;
  rate: number;
  pitch: number;
  gap: number;
}

let token = 0;
let chosen: SpeechSynthesisVoice | null = null;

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
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  const pool = english.length ? english : voices;
  chosen =
    pool.find((voice) => /samantha|google uk english female|google us english|natural|aria|jenny/i.test(voice.name)) ??
    pool.find((voice) => /female/i.test(voice.name)) ??
    pool[0] ??
    null;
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

function speakSteps(steps: SpeechStep[]): void {
  const synthesis = synth();
  if (!synthesis || !mediaPrefs.voice || mediaPrefs.volume <= 0.001) return;
  const mine = ++token;
  try {
    synthesis.cancel();
  } catch {
    /* continue */
  }
  const utter = (index: number) => {
    if (mine !== token || !mediaPrefs.voice) return;
    const step = steps[index];
    if (!step) return;
    try {
      const utterance = new SpeechSynthesisUtterance(step.text);
      utterance.rate = step.rate;
      utterance.pitch = step.pitch;
      utterance.volume = Math.min(1, Math.max(0, mediaPrefs.volume));
      utterance.lang = "en-US";
      const voice = chooseVoice(synthesis);
      if (voice) utterance.voice = voice;
      utterance.onend = () => {
        window.setTimeout(() => utter(index + 1), step.gap);
      };
      utterance.onerror = () => {
        window.setTimeout(() => utter(index + 1), step.gap);
      };
      synthesis.speak(utterance);
    } catch {
      /* Speech is optional. */
    }
  };
  utter(0);
}

const TITLE_STEPS: SpeechStep[] = [
  { text: "Who", rate: 0.72, pitch: 0.82, gap: 420 },
  { text: "am", rate: 0.7, pitch: 0.9, gap: 420 },
  { text: "I?", rate: 0.66, pitch: 0.96, gap: 0 },
];

export function speakTitle(): void {
  speakSteps(TITLE_STEPS);
}

export function speakRound(clue: string | string[]): void {
  const lines = (Array.isArray(clue) ? clue : [clue])
    .map((line) => line.replace(/\s+/g, " ").trim().slice(0, 220))
    .filter(Boolean)
    .slice(0, 6);
  speakSteps([
    { text: "Who", rate: 0.72, pitch: 0.82, gap: 380 },
    { text: "am", rate: 0.7, pitch: 0.9, gap: 380 },
    { text: "I?", rate: 0.66, pitch: 0.96, gap: 640 },
    ...lines.map((line, index) => ({
      text: line,
      rate: 0.92,
      pitch: 1.04,
      gap: index === lines.length - 1 ? 0 : 420,
    })),
  ]);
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
