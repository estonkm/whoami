import { beforeEach, describe, expect, it } from "vitest";
import {
  WHO_AM_I_QUESTION,
  cancelQuestionIntro,
  QUESTION_CHIME_DELAY_SEC,
  QUESTION_GAP_MS,
  QUESTION_WORD_AT_MS,
  isCleanQuestionPhrase,
  questionSpeechSteps,
  resetQuestionIntroForTests,
  runQuestionIntro,
  SILENT_CUE_MS,
  type QuestionPorts,
} from "./question";
import { preferSpokenVoice } from "./speech";

interface LogPorts {
  log: string[];
  ports: QuestionPorts;
  finishQuestion: () => void;
  failQuestion: () => void;
  flushSilent: () => void;
  snapshotFinish: () => () => void;
}

function harness(options?: { holdQuestion?: boolean }): LogPorts {
  const log: string[] = [];
  const slot = { finish: () => {}, fail: () => {}, flush: () => {} };
  const ports: QuestionPorts = {
    stopAudio() {
      log.push("stop");
    },
    playMotif() {
      log.push("motif");
    },
    playQuestion(phrase, onDone, onFallback) {
      log.push(`question:${phrase}`);
      slot.finish = onDone;
      slot.fail = onFallback;
      if (!options?.holdQuestion) onDone();
    },
    speakQuestion(phrase, onDone) {
      log.push(`speak:${phrase}`);
      onDone();
    },
    speakClues(lines) {
      log.push(`clues:${lines.join(" | ")}`);
    },
    after(ms, fn) {
      log.push(`after:${ms}`);
      slot.flush = fn;
    },
  };
  return {
    log,
    ports,
    finishQuestion: () => slot.finish(),
    failQuestion: () => slot.fail(),
    flushSilent: () => slot.flush(),
    snapshotFinish: () => slot.finish,
  };
}

describe("Who am I? question phrasing", () => {
  it("speaks three slow words with pauses and a rising I", () => {
    const steps = questionSpeechSteps();
    expect(steps.map((step) => step.text)).toEqual(["Who", "am", "I?!"]);
    expect(steps[0]?.gap).toBe(QUESTION_GAP_MS);
    expect(steps[1]?.gap).toBe(QUESTION_GAP_MS);
    expect(QUESTION_GAP_MS).toBeGreaterThanOrEqual(600);
    expect(QUESTION_GAP_MS).toBeLessThanOrEqual(800);
    expect(steps.every((step) => step.rate < 0.85)).toBe(true);
    expect((steps[0]?.pitch ?? 1) < 1).toBe(true);
    expect((steps[2]?.pitch ?? 0) > (steps[0]?.pitch ?? 1)).toBe(true);
    expect(steps[2]?.pitch).toBeGreaterThan(1.1);
    expect(isCleanQuestionPhrase(WHO_AM_I_QUESTION)).toBe(true);
    // Eston's take 2: a long pause after "Who", then "am" and "I" close together.
    expect(QUESTION_WORD_AT_MS[1] - QUESTION_WORD_AT_MS[0]).toBeGreaterThanOrEqual(1000);
    expect(QUESTION_WORD_AT_MS[2]).toBeGreaterThan(QUESTION_WORD_AT_MS[1]);
    expect(QUESTION_CHIME_DELAY_SEC * 1000).toBe(QUESTION_WORD_AT_MS[2]);
    expect(WHO_AM_I_QUESTION.includes("…")).toBe(false);
  });

  it("prefers a natural English voice over a robotic one", () => {
    const picked = preferSpokenVoice([
      { name: "eSpeak English", lang: "en-US" },
      { name: "Microsoft Jenny Neural", lang: "en-US" },
      { name: "Bad News", lang: "en-US" },
    ]);
    expect(picked?.name).toBe("Microsoft Jenny Neural");
  });

  it("prefers a grown-up male voice when one is available", () => {
    const picked = preferSpokenVoice([
      { name: "Microsoft Jenny Neural", lang: "en-US" },
      { name: "Microsoft Andrew Neural", lang: "en-US" },
      { name: "Samantha", lang: "en-US" },
    ]);
    expect(picked?.name).toBe("Microsoft Andrew Neural");
  });
});

describe("Who am I? before every riddle", () => {
  beforeEach(() => {
    resetQuestionIntroForTests();
  });

  it("asks the question before clues on the first riddle, the next riddle, and a level switch", () => {
    const moments = [
      ["first riddle", "I open level one."],
      ["next riddle", "I am the following card."],
      ["level switch", "I belong to the new level."],
      ["family riddle", "I was written by the family."],
      ["replay", "I am being played again."],
    ] as const;
    const { log, ports } = harness();
    for (const [, clue] of moments) {
      runQuestionIntro([clue], { voice: true, sound: true }, ports, {
        onCueStart: () => log.push("cue"),
        onCueEnd: () => log.push("cue-end"),
      });
    }
    const story = log.filter((entry) => entry.startsWith("question:") || entry.startsWith("clues:"));
    expect(story).toEqual(moments.flatMap(([, clue]) => ["question:Who am I?", `clues:${clue}`]));
    expect(log.some((entry) => entry.includes("…") || entry.includes("..."))).toBe(false);
  });

  it("cancels an in-progress question so the next riddle does not double-fire", () => {
    const { log, ports, finishQuestion, snapshotFinish } = harness({ holdQuestion: true });
    runQuestionIntro(["First clue."], { voice: true, sound: true }, ports);
    const finishFirst = snapshotFinish();
    runQuestionIntro(["Second clue."], { voice: true, sound: true }, ports);
    finishFirst();
    finishQuestion();
    expect(log.filter((entry) => entry.startsWith("clues:"))).toEqual(["clues:Second clue."]);
    expect(log.filter((entry) => entry === "question:Who am I?")).toHaveLength(2);
    expect(log.filter((entry) => entry === "stop").length).toBeGreaterThanOrEqual(2);
  });

  it("shows the visual cue silently when voice and sound are muted", () => {
    const { log, ports, flushSilent } = harness();
    let cue = false;
    runQuestionIntro(["A quiet clue."], { voice: false, sound: false }, ports, {
      onCueStart: () => {
        cue = true;
        log.push("cue");
      },
      onCueEnd: () => {
        cue = false;
        log.push("cue-end");
      },
    });
    expect(cue).toBe(true);
    expect(log).toContain("cue");
    expect(log).toContain(`after:${SILENT_CUE_MS}`);
    expect(log.some((entry) => entry.startsWith("question:") || entry.startsWith("speak:") || entry === "motif")).toBe(false);
    flushSilent();
    expect(cue).toBe(false);
    expect(log.some((entry) => entry.startsWith("clues:"))).toBe(false);
  });

  it("falls back to one spoken question phrase when the clip cannot play", () => {
    const { log, ports, failQuestion } = harness({ holdQuestion: true });
    runQuestionIntro(["Fallback clue."], { voice: true, sound: false }, ports);
    expect(log).toContain("question:Who am I?");
    expect(log).not.toContain("motif");
    failQuestion();
    expect(log).toContain("speak:Who am I?");
    expect(log.indexOf("speak:Who am I?")).toBeLessThan(log.indexOf("clues:Fallback clue."));
    expect(isCleanQuestionPhrase("Who am I?")).toBe(true);
  });

  it("drops a stale question when the intro is cancelled", () => {
    const { log, ports, finishQuestion } = harness({ holdQuestion: true });
    runQuestionIntro(["Still talking."], { voice: true, sound: true }, ports, {
      onCueEnd: () => log.push("cue-end"),
    });
    cancelQuestionIntro();
    finishQuestion();
    expect(log).toContain("cue-end");
    expect(log.some((entry) => entry.startsWith("clues:"))).toBe(false);
  });
});
