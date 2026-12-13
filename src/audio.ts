import { mediaPrefs } from "./media";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function ensure(): AudioContext | null {
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.003;
    comp.release.value = 0.18;
    master = ctx.createGain();
    master.gain.value = mediaPrefs.sound ? mediaPrefs.volume : 0;
    comp.connect(master);
    master.connect(ctx.destination);
    ctx.__whoamiComp = comp;
  }
  return ctx;
}

function bus(): AudioNode | null {
  const context = ensure();
  if (!context || !context.__whoamiComp) return null;
  return context.__whoamiComp;
}

export function syncAudioGain(): void {
  if (!master || !ctx) return;
  const target = mediaPrefs.sound ? mediaPrefs.volume : 0;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(Math.max(0, target), ctx.currentTime, 0.02);
}

export async function unlockAudio(): Promise<boolean> {
  try {
    const context = ensure();
    if (!context) return false;
    if (context.state === "suspended") await context.resume();
    syncAudioGain();
    return context.state === "running";
  } catch {
    return false;
  }
}

function tone(
  context: AudioContext,
  destination: AudioNode,
  when: number,
  freq: number,
  dur: number,
  type: OscillatorType,
  peak: number,
  slideTo?: number,
  bucket?: OscillatorNode[],
): void {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), when + dur);
  if (bucket) bucket.push(osc);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(when);
  osc.stop(when + dur + 0.03);
}

function bell(context: AudioContext, destination: AudioNode, when: number, freq: number, peak: number): void {
  tone(context, destination, when, freq, 0.85, "sine", peak);
  tone(context, destination, when, freq * 2.01, 0.45, "triangle", peak * 0.22);
}

function play(build: (context: AudioContext, destination: AudioNode, when: number) => void): void {
  if (!mediaPrefs.sound || mediaPrefs.volume <= 0.001) return;
  try {
    const context = ensure();
    const destination = bus();
    if (!context || !destination) return;
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    syncAudioGain();
    build(context, destination, context.currentTime + 0.02);
  } catch {
    /* Audio is a delight, never a blocker. */
  }
}

let motifOscs: OscillatorNode[] = [];

export function stopQuestionMotif(): void {
  const now = ctx?.currentTime ?? 0;
  const dying = motifOscs;
  motifOscs = [];
  for (const osc of dying) {
    try {
      osc.stop(now);
    } catch {
      /* already stopped */
    }
  }
}

/** A quiet upward chime that lifts with the spoken question mark. */
export function playQuestionMotif(): void {
  stopQuestionMotif();
  play((context, destination, when) => {
    const bucket: OscillatorNode[] = [];
    tone(context, destination, when, 392, 0.2, "sine", 0.045, 440, bucket);
    tone(context, destination, when + 0.14, 523.25, 0.22, "sine", 0.05, 622.25, bucket);
    tone(context, destination, when + 0.28, 698.46, 0.4, "sine", 0.07, 1046.5, bucket);
    tone(context, destination, when + 0.32, 1318.5, 0.22, "triangle", 0.018, undefined, bucket);
    motifOscs = bucket;
  });
}

export function playCheer(): void {
  play((context, destination, when) => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, index) => bell(context, destination, when + index * 0.09, freq, 0.2));
    bell(context, destination, when + 0.52, 1568, 0.12);
  });
}

export function playSoftReveal(): void {
  play((context, destination, when) => {
    tone(context, destination, when, 392, 0.35, "triangle", 0.12, 523.25);
    tone(context, destination, when + 0.16, 494, 0.4, "sine", 0.1);
  });
}

export function playWobble(): void {
  play((context, destination, when) => {
    tone(context, destination, when, 220, 0.16, "triangle", 0.14, 140);
    tone(context, destination, when + 0.12, 180, 0.18, "sine", 0.1, 110);
  });
}

export function playHint(): void {
  play((context, destination, when) => {
    bell(context, destination, when, 1174, 0.12);
    bell(context, destination, when + 0.1, 1568, 0.1);
  });
}

export function playFanfare(): void {
  play((context, destination, when) => {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((freq, index) => bell(context, destination, when + index * 0.11, freq, 0.18));
  });
}

declare global {
  interface AudioContext {
    __whoamiComp?: DynamicsCompressorNode;
  }
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
