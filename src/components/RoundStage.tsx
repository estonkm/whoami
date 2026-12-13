import { useEffect, useRef, useState } from "react";
import { Illustration } from "../art";
import { ClueIllustration } from "../clue-art";
import { BulbIcon, Confetti, MicIcon, usePrefersReducedMotion, WhoAmIDrama } from "./chrome";
import { canListen, createRecognizer } from "../speech";
import type { PicturedLine, Riddle } from "../types";
import { CATEGORY_LABEL } from "../types";

export function RoundStage({
  riddle,
  worth,
  hintsUsed,
  shownHints,
  announceKey,
  shakeKey,
  feedback,
  flipped,
  correct,
  earned,
  onHear,
  onHint,
  onType,
  onVoice,
  onStump,
  onContinue,
  continueLabel,
}: {
  riddle: Riddle;
  worth: number;
  hintsUsed: number;
  shownHints: PicturedLine[];
  announceKey: number;
  shakeKey: number;
  feedback: string;
  flipped: boolean;
  correct: boolean;
  earned: number;
  onHear: () => void;
  onHint: () => void;
  onType: (text: string) => void;
  onVoice: (candidates: string[]) => void;
  onStump: () => void;
  onContinue: () => void;
  continueLabel: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [intro, setIntro] = useState(!reduced);
  const [animate, setAnimate] = useState(false);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [confirmStump, setConfirmStump] = useState(false);
  const [shownBeats, setShownBeats] = useState(0);
  const [listening, setListening] = useState(false);
  const [wobbling, setWobbling] = useState(false);
  const [shownPoints, setShownPoints] = useState(0);
  const mounted = useRef(true);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    mounted.current = true;
    const introTimer = window.setTimeout(() => setAnimate(true), reduced ? 0 : 200);
    const hideTimer = window.setTimeout(() => setIntro(false), reduced ? 0 : 1700);
    return () => {
      mounted.current = false;
      window.clearTimeout(introTimer);
      window.clearTimeout(hideTimer);
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) {
      setShownBeats(riddle.beats.length);
      return;
    }
    setShownBeats(0);
    const timers = riddle.beats.map((_, index) =>
      window.setTimeout(() => {
        setShownBeats((current) => Math.max(current, index + 1));
      }, 1650 + index * 700),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [announceKey, reduced, riddle]);

  useEffect(() => {
    if (!shakeKey || flipped) return;
    setWobbling(false);
    const frame = requestAnimationFrame(() => setWobbling(true));
    return () => cancelAnimationFrame(frame);
  }, [shakeKey, flipped]);

  useEffect(() => {
    if (!flipped) return;
    if (!correct || earned <= 0) {
      setShownPoints(earned);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 900);
      const eased = 1 - (1 - progress) ** 3;
      setShownPoints(Math.round(eased * earned));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [flipped, correct, earned]);

  const startListening = () => {
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        setListening(false);
      }
      return;
    }
    setNote("");
    const rec = createRecognizer();
    if (!rec || !canListen()) {
      setNote("This browser can't hear guesses yet. You can type your guess!");
      return;
    }
    recRef.current = rec;
    rec.onresult = (event) => {
      if (!mounted.current) return;
      const result = event.results[0];
      const said: string[] = [];
      if (result) {
        for (let i = 0; i < result.length; i += 1) said.push(result[i]?.transcript ?? "");
      }
      const cleaned = said.map((line) => line.trim()).filter(Boolean);
      if (!cleaned.length) {
        setNote("I didn't catch that. Try again, or type it!");
        return;
      }
      setText(cleaned[0]);
      onVoice(cleaned);
    };
    rec.onerror = (event) => {
      if (!mounted.current) return;
      setListening(false);
      if (event.error === "aborted" || event.error === "no-speech") {
        if (event.error === "no-speech") setNote("I didn't catch that. Try again, or type it!");
        return;
      }
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNote("The microphone is shy. You can type your guess.");
        return;
      }
      setNote("Let's type this guess.");
    };
    rec.onend = () => {
      if (mounted.current) setListening(false);
    };
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setNote("This browser can't hear guesses yet. You can type your guess!");
    }
  };

  const visibleBeats = riddle.beats.slice(0, shownBeats);

  return (
    <div className={`play-layout${flipped ? " is-revealed" : ""}`} data-rid={riddle.id} data-worth={worth}>
      {flipped && correct && <Confetti show />}
      <div className="stage-column">
        <div className={`mystery ${wobbling ? "wobble" : ""}`}>
          <div className="flip-scene">
            <div className={`flip-inner ${flipped ? "is-flipped" : ""}`}>
              <div className="face front">
                <div className={`card-intro ${intro ? "" : "off"}`}>
                  <WhoAmIDrama animate={animate} compact />
                </div>
                <div className={`qmark ${intro ? "wait" : ""}`}>?</div>
                <p className="card-kicker">{CATEGORY_LABEL[riddle.category]}</p>
              </div>
              <div className="face back">
                <Illustration artId={riddle.artId} letter={riddle.answer.slice(0, 1)} />
                <div className="back-copy">
                  <h2>{riddle.answer}</h2>
                  <p className="fact">{riddle.fact}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {!flipped && (
          <>
            <p className="clue" hidden={shownBeats === 0}>
              {riddle.clue}
            </p>
          </>
        )}
      </div>
      {!flipped && visibleBeats.length > 0 && (
        <div className="clue-strip" role="list" aria-label="Clue pictures">
          {visibleBeats.map((beat, index) => (
            <figure className="clue-card" role="listitem" key={`${beat.artId}-${index}`} data-clue-art={beat.artId}>
              {beat.artId ? (
                <ClueIllustration artId={beat.artId} />
              ) : (
                <div className="clue-fallback" aria-hidden="true">
                  {index + 1}
                </div>
              )}
              <figcaption>{beat.text}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {!flipped && (
        <div className="hint-block">
            <button type="button" className="hear" onClick={onHear}>
              Hear it again
            </button>
            <div className="hint-row">
              <div className="bulbs" role="group" aria-label="Hints">
                {[0, 1, 2].map((index) => {
                  const lit = index < hintsUsed;
                  const next = index === hintsUsed && index < riddle.hints.length;
                  return (
                    <button
                      key={index}
                      type="button"
                      className={`bulb ${lit ? "lit" : ""}`}
                      disabled={!next}
                      onClick={onHint}
                      aria-label={lit ? `Hint ${index + 1} used` : next ? "Use a hint" : "Hint locked"}
                    >
                      <BulbIcon />
                    </button>
                  );
                })}
              </div>
              <div className="worth pop" key={worth} aria-live="polite">
                Worth {worth}
              </div>
            </div>
            {riddle.hints.length === 0 && <p className="family-note">This family riddle has no extra hints.</p>}
            {shownHints.length > 0 && (
              <ul className="hint-list">
                {shownHints.map((hint, index) => (
                  <li key={`${hint.text}-${index}`}>
                    {hint.artId ? (
                      <span className="hint-icon">
                        <ClueIllustration artId={hint.artId} />
                      </span>
                    ) : null}
                    <span>
                      <strong>Hint {index + 1}</strong>
                      {hint.text}
                    </span>
                  </li>
                ))}
              </ul>
            )}
        </div>
      )}

      <div className={flipped ? "reveal-aside" : "guess-column"}>
        {flipped ? (
          <div className="panel points-banner">
            <p>{correct ? "The card flips!" : "Mystery solved together"}</p>
            <strong>{shownPoints}</strong>
            {correct && earned > 0 && <span className="plus">+{earned}</span>}
            <p>{correct ? "points for this round" : "points this round — and a new fact"}</p>
            <button type="button" className="btn primary xl block" onClick={onContinue}>
              {continueLabel}
            </button>
          </div>
        ) : (
          <>
            <p className="guess-help">Say it, or type your guess.</p>
            <button type="button" className={`say ${listening ? "listening" : ""}`} onClick={startListening}>
              <MicIcon />
              {listening ? "Listening…" : "Say it"}
            </button>
            {note && <p className="note">{note}</p>}
            <form
              className="guess-form"
              onSubmit={(event) => {
                event.preventDefault();
                const guess = text.trim();
                if (!guess) return;
                onType(guess);
              }}
            >
              <input
                aria-label="Type your guess"
                placeholder="Type your guess…"
                value={text}
                maxLength={80}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                onChange={(event) => setText(event.target.value)}
              />
              <button type="submit" className="btn teal" disabled={!text.trim()}>
                Guess
              </button>
            </form>
            {feedback && (
              <p className="nudge" role="status" key={shakeKey}>
                {feedback}
              </p>
            )}
            {!confirmStump ? (
              <button type="button" className="text-btn light" onClick={() => setConfirmStump(true)}>
                We're stumped
              </button>
            ) : (
              <div className="stump-box">
                <p>Show who it is? You will get 0 points this round.</p>
                <button type="button" className="btn line" onClick={onStump}>
                  Show the answer
                </button>
                <button type="button" className="text-btn" onClick={() => setConfirmStump(false)}>
                  Keep trying
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
