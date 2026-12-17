import { useEffect, useRef, useState } from "react";
import { Illustration } from "../art";
import { ClueArt } from "../clue-art";
import { Confetti, MicIcon, usePrefersReducedMotion, WhoAmIDrama } from "./chrome";
import { CaseTimer } from "./CaseTimer";
import { canListen, createRecognizer, listenBlocker, listenErrorMessage } from "../speech";
import type { ClueCard, Riddle } from "../types";
import { TOPIC_LABEL } from "../types";

export function RoundStage({
  riddle,
  worth,
  nextWorth,
  visible,
  canExtra,
  shakeKey,
  feedback,
  flipped,
  correct,
  earned,
  bonus,
  showCue,
  limitSec,
  elapsedMs,
  timerPaused,
  urgent,
  timeUp,
  funRound,
  drumming,
  onHear,
  onListening,
  onTimeReveal,
  onKeepGuessing,
  onExtra,
  onType,
  onVoice,
  onStump,
  onContinue,
  continueLabel,
}: {
  riddle: Riddle;
  worth: number;
  nextWorth: number;
  visible: ClueCard[];
  canExtra: boolean;
  shakeKey: number;
  feedback: string;
  flipped: boolean;
  correct: boolean;
  earned: number;
  bonus: number;
  showCue: boolean;
  limitSec: number;
  elapsedMs: number;
  timerPaused: boolean;
  urgent: boolean;
  timeUp: boolean;
  funRound: boolean;
  drumming: boolean;
  onHear: () => void;
  onListening: (listening: boolean) => void;
  onTimeReveal: () => void;
  onKeepGuessing: () => void;
  onExtra: () => void;
  onType: (text: string) => void;
  onVoice: (candidates: string[]) => void;
  onStump: () => void;
  onContinue: () => void;
  continueLabel: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [confirmStump, setConfirmStump] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [wobbling, setWobbling] = useState(false);
  const [shownPoints, setShownPoints] = useState(0);
  const mounted = useRef(true);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const submitted = useRef(false);
  const boardRef = useRef<HTMLOListElement | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      onListening(false);
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
    };
  }, [onListening]);

  useEffect(() => {
    if (!shakeKey || flipped) return;
    setWobbling(false);
    const frame = requestAnimationFrame(() => setWobbling(true));
    return () => cancelAnimationFrame(frame);
  }, [shakeKey, flipped]);

  useEffect(() => {
    const fresh = boardRef.current?.querySelector(".is-new");
    fresh?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", inline: "end", block: "nearest" });
  }, [visible.length, reduced]);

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

  const setMic = (next: boolean) => {
    setListening(next);
    onListening(next);
  };

  const startListening = () => {
    if (drumming || flipped) return;
    if (listening) {
      try {
        recRef.current?.stop();
      } catch {
        setMic(false);
      }
      return;
    }
    const blocked = listenBlocker();
    if (blocked || !canListen()) {
      setNote(blocked ?? "This browser can't hear guesses yet. You can type a guess!");
      setHeard("");
      return;
    }
    const rec = createRecognizer();
    if (!rec) {
      setNote("This browser can't hear guesses yet. You can type a guess!");
      return;
    }
    setNote("");
    setHeard("");
    submitted.current = false;
    recRef.current = rec;
    rec.onstart = () => {
      if (mounted.current) setMic(true);
    };
    rec.onaudiostart = () => {
      if (mounted.current) setMic(true);
    };
    rec.onresult = (event) => {
      if (!mounted.current) return;
      let interim = "";
      const finals: string[] = [];
      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (!result) continue;
        if (result.isFinal === false) {
          interim = result[0]?.transcript?.trim() ?? interim;
          continue;
        }
        for (let alt = 0; alt < result.length; alt += 1) {
          const guess = result[alt]?.transcript?.trim() ?? "";
          if (guess) finals.push(guess);
        }
      }
      if (interim && !finals.length) {
        setHeard(interim);
        setText(interim);
      }
      if (!finals.length || submitted.current) return;
      submitted.current = true;
      setHeard(finals[0]);
      setText(finals[0]);
      onVoice(finals);
    };
    rec.onerror = (event) => {
      if (!mounted.current) return;
      setMic(false);
      const message = listenErrorMessage(event.error);
      if (message) setNote(message);
    };
    rec.onnomatch = () => {
      if (!mounted.current) return;
      setNote("I didn't catch that. Try again, or type it!");
    };
    rec.onend = () => {
      if (mounted.current) setMic(false);
    };
    try {
      rec.start();
      setMic(true);
    } catch {
      setMic(false);
      setNote("This browser can't hear guesses yet. You can type a guess!");
    }
  };

  return (
    <div
      className="play-layout"
      data-rid={riddle.id}
      data-answer={riddle.answer}
      data-worth={worth}
      data-clues={visible.length}
      data-question-cue={showCue ? "on" : "off"}
      data-drumming={drumming ? "yes" : "no"}
    >
      {flipped && correct && <Confetti show />}
      <div className="stage-column">
        <div className={`mystery ${wobbling ? "wobble" : ""} ${drumming ? "drumming" : ""}`}>
          <div className="flip-scene">
            <div className={`flip-inner ${flipped ? "is-flipped" : ""}`}>
              <div className="face front">
                {showCue && (
                  <div className="card-intro">
                    <WhoAmIDrama animate compact />
                  </div>
                )}
                {drumming && <p className="drumroll">Drumroll…</p>}
                <div className={`qmark ${showCue || drumming ? "wait" : ""}`}>?</div>
              </div>
              <div className="face back">
                <Illustration artId={riddle.artId} letter={riddle.answer.slice(0, 1)} />
                {flipped && (
                  <div className="back-copy">
                    <p className="topic-badge">{TOPIC_LABEL[riddle.topic]}</p>
                    <h2>{riddle.answer}</h2>
                    <p className="fact">{riddle.fact}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {!flipped && !showCue && (
          <>
            <ol className="storyboard" aria-label="Clue cards" ref={boardRef}>
              {visible.map((clue, index) => (
                <li
                  key={`${clue.artId}-${index}`}
                  className={`clue-card ${index === visible.length - 1 && index >= 3 ? "is-new" : ""}`}
                  style={{ ["--in" as string]: `${Math.min(index, 5) * 180}ms` }}
                >
                  <span className="beam" aria-hidden="true" />
                  <span className="spark" aria-hidden="true" />
                  <span className="clue-num">Clue {index + 1}</span>
                  <ClueArt artId={clue.artId} />
                  <p>{clue.text}</p>
                </li>
              ))}
            </ol>
            <button type="button" className="hear" disabled={drumming} onClick={onHear}>
              Hear it again
            </button>
          </>
        )}
      </div>

      <div className={flipped ? "reveal-aside" : "guess-column"}>
        {flipped ? (
          <div className="panel points-banner">
            <p>{correct ? "The card flips!" : "Mystery solved together"}</p>
            <strong>{shownPoints}</strong>
            {correct && earned > 0 && <span className="plus">+{earned}</span>}
            {correct && bonus > 0 && <p className="speed-note">+{bonus} for being quick</p>}
            <p>{correct ? "points for this round" : "points this round — and a new fact"}</p>
            <button type="button" className="btn primary xl block" onClick={onContinue}>
              {continueLabel}
            </button>
          </div>
        ) : (
          <>
            {limitSec > 0 && (
              <CaseTimer elapsedMs={elapsedMs} limitSec={limitSec} paused={timerPaused && !timeUp} urgent={urgent} />
            )}
            <div className="worth pop" key={worth} aria-live="polite">
              Worth {worth}
              {limitSec > 0 && !funRound && !timeUp && <small>Quick answers add a speed bonus</small>}
            </div>
            {drumming ? (
              <p className="note">Here it comes…</p>
            ) : timeUp && !funRound ? (
              <div className="time-up" role="status">
                <p>Time's up!</p>
                <p>The circle is full. Peek at the answer for 0 points, or keep guessing just for fun.</p>
                <button type="button" className="btn primary block" onClick={onTimeReveal}>
                  Show the answer
                </button>
                <button type="button" className="btn line block" onClick={onKeepGuessing}>
                  Keep guessing
                </button>
              </div>
            ) : (
            <>
            {canExtra && !showCue && !drumming && (
              <button type="button" className="btn teal xl block extra-clue" onClick={onExtra}>
                <span>Get another clue</span>
                <small>
                  {worth} → {nextWorth} points
                </small>
              </button>
            )}
            {funRound && <p className="note">Guessing for fun — this round won't add points.</p>}
            <p className="guess-help">Say who I am, or type it.</p>
            <button
              type="button"
              className={`say ${listening ? "listening" : ""}`}
              aria-pressed={listening}
              data-mic={listening ? "listening" : canListen() ? "ready" : "unavailable"}
              disabled={drumming}
              onClick={startListening}
            >
              <MicIcon />
              {listening ? "Listening…" : "Say it"}
            </button>
            {heard && (
              <p className="heard" role="status">
                {listening ? "Hearing" : "Heard"}: “{heard}”
              </p>
            )}
            {note && (
              <p className="note" role="status">
                {note}
              </p>
            )}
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
                aria-label="Type a guess"
                placeholder="Type a guess…"
                value={text}
                maxLength={80}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                onChange={(event) => setText(event.target.value)}
              />
              <button type="submit" className="btn teal" disabled={!text.trim() || drumming}>
                Guess
              </button>
            </form>
            {feedback && (
              <p className="nudge" role="status" key={shakeKey}>
                {feedback}
              </p>
            )}
            </>
            )}
            {(!timeUp || funRound) &&
              (!confirmStump ? (
                <button type="button" className="text-btn light" disabled={drumming} onClick={() => setConfirmStump(true)}>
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
              ))}
          </>
        )}
      </div>
    </div>
  );
}
