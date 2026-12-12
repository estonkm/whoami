import { mediaPrefs } from "./media";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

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

function noiseBuffer(context: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === context.sampleRate) return noise;
  const length = Math.floor(context.sampleRate * 0.25);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  noise = buffer;
  return buffer;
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
): void {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), when);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), when + dur);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(when);
  osc.stop(when + dur + 0.03);
}

function snare(context: AudioContext, destination: AudioNode, when: number, peak: number): void {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1400;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(when);
  source.stop(when + 0.08);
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

/** Suspense drumroll that blooms into a bright chime. */
export function playIntro(): void {
  play((context, destination, when) => {
    const hits = 18;
    let cursor = when;
    for (let i = 0; i < hits; i++) {
      const k = i / (hits - 1);
      const gap = 0.125 - k * 0.08;
      snare(context, destination, cursor, 0.08 + k * 0.1);
      tone(context, destination, cursor, 196 - k * 50, 0.09, "sine", 0.16 + k * 0.08, 90);
      cursor += gap;
    }
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, index) => bell(context, destination, cursor + index * 0.08, freq, 0.22));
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
