import { useCallback, useEffect, useRef, useState } from "react";
import { playCheer, playClockTick, playDrumroll, playFanfare, playHint, playQuestionMotif, playSoftReveal, playWobble, stopMysteryHum, stopQuestionMotif, unlockAudio } from "./audio";
import { LabSky, Scoreboard, SoundDock } from "./components/chrome";
import { FamilyDrawer } from "./components/FamilyDrawer";
import { FinaleScreen } from "./components/FinaleScreen";
import { HandoffScreen } from "./components/HandoffScreen";
import { LevelBar } from "./components/LevelBar";
import { LevelUpScreen } from "./components/LevelUpScreen";
import { RoundStage } from "./components/RoundStage";
import { SetupScreen } from "./components/SetupScreen";
import { TitleScreen } from "./components/TitleScreen";
import { DEFAULT_ROUND_LIMIT, URGENT_SECONDS, buildPool, dealLevel, extraCount, nudgeFor, pointsForExtras, pointsForRound, starsFor, visibleClues } from "./game";
import { isNearMiss, matchesAnswer } from "./match";
import { mediaPrefs } from "./media";
import { MediaProvider } from "./media-context";
import { QUESTION_CHIME_DELAY_SEC, cancelQuestionIntro, runQuestionIntro, WHO_AM_I_QUESTION, type QuestionPorts } from "./question";
import { cancelSpeech, playQuestionClip, primeSpeech, speakClues, speakLine, speakQuestionPhrase, speakReveal, speakWrong, stopQuestionClip } from "./speech";
import { loadFamily, loadProgress, loadRecentIds, rememberRiddle, saveFamily, saveProgress, type Progress } from "./storage";
import type { FamilyRiddle, GameConfig, Level, Player, Riddle, RoundRecap } from "./types";
import { caseTitle, levelInfo } from "./types";

type Phase = "title" | "setup" | "handoff" | "play" | "reveal" | "levelup" | "finale";

const questionPorts: QuestionPorts = {
  stopAudio() {
    cancelSpeech();
    stopQuestionClip();
    stopQuestionMotif();
  },
  playMotif() {
    playQuestionMotif(QUESTION_CHIME_DELAY_SEC);
  },
  playQuestion(phrase, onDone, onFallback) {
    if (phrase !== WHO_AM_I_QUESTION) {
      onFallback();
      return;
    }
    primeSpeech();
    playQuestionClip(onDone, onFallback);
  },
  speakQuestion(phrase, onDone) {
    speakQuestionPhrase(phrase, onDone);
  },
  speakClues(lines) {
    speakClues(lines);
  },
  after(ms, fn) {
    window.setTimeout(fn, ms);
  },
};

const QUICK_PLAY: GameConfig = {
  mode: "solo",
  level: 1,
  topic: "mix",
  includeFamily: false,
  teamName: "Our Team",
  soloAvatar: "fox",
  players: [],
  timeLimit: DEFAULT_ROUND_LIMIT,
};

export default function App() {
  return (
    <MediaProvider>
      <Game />
    </MediaProvider>
  );
}

function Game() {
  const [phase, setPhase] = useState<Phase>("title");
  const [familyOpen, setFamilyOpen] = useState(false);
  const [family, setFamily] = useState<FamilyRiddle[]>(() => loadFamily());
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [config, setConfig] = useState<GameConfig | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [rounds, setRounds] = useState<Riddle[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [roundKey, setRoundKey] = useState(0);
  const [extrasUnlocked, setExtrasUnlocked] = useState(0);
  const [nudge, setNudge] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [last, setLast] = useState<{ correct: boolean; earned: number; bonus: number } | null>(null);
  const [history, setHistory] = useState<RoundRecap[]>([]);
  const [run, setRun] = useState<{ earned: number; seconds: number }[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [listening, setListening] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [funRound, setFunRound] = useState(false);
  const [drumming, setDrumming] = useState(false);
  const [justStars, setJustStars] = useState<1 | 2 | 3>(1);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [holdingClues, setHoldingClues] = useState(false);
  const locked = useRef(false);
  const nudgeRef = useRef<string | null>(null);
  const extrasRef = useRef(0);
  const elapsedRef = useRef(0);
  const timeUpRef = useRef(false);
  const noPointsRef = useRef(false);
  const drumTimer = useRef<number | null>(null);
  extrasRef.current = extrasUnlocked;

  const riddle = rounds[roundIndex];
  const player = players[roundIndex % Math.max(players.length, 1)];
  const level = config?.level ?? 1;
  const levelLabel = caseTitle(level);
  const limitSec = config?.timeLimit ?? DEFAULT_ROUND_LIMIT;
  const timerPaused = phase !== "play" || holdingClues || listening || drumming || timeUp;
  const remainingSec = limitSec > 0 ? limitSec - elapsedMs / 1000 : Number.POSITIVE_INFINITY;
  const urgent = limitSec > 0 && !timeUp && remainingSec <= URGENT_SECONDS && remainingSec > 0;

  useEffect(() => {
    const titles: Record<Phase, string> = {
      title: "Who Am I?",
      setup: "Who Am I? · Set the stage",
      handoff: "Who Am I? · Pass the device",
      play: `Who Am I? · ${levelLabel}`,
      reveal: "Who Am I? · The reveal",
      levelup: "Who Am I? · Level up",
      finale: "Who Am I? · The final bow",
    };
    document.title = titles[phase];
  }, [phase, levelLabel]);

  const clearDrum = () => {
    if (drumTimer.current !== null) {
      window.clearTimeout(drumTimer.current);
      drumTimer.current = null;
    }
  };

  const resetClock = () => {
    clearDrum();
    elapsedRef.current = 0;
    timeUpRef.current = false;
    noPointsRef.current = false;
    setElapsedMs(0);
    setTimeUp(false);
    setFunRound(false);
    setListening(false);
    setDrumming(false);
  };

  useEffect(() => {
    if (timerPaused) return;
    const origin = performance.now();
    const base = elapsedRef.current;
    const id = window.setInterval(() => {
      const next = base + (performance.now() - origin);
      if (limitSec > 0 && next >= limitSec * 1000) {
        elapsedRef.current = limitSec * 1000;
        if (!timeUpRef.current) {
          timeUpRef.current = true;
          setTimeUp(true);
          playClockTick(true);
        }
        setElapsedMs(limitSec * 1000);
        return;
      }
      elapsedRef.current = next;
      setElapsedMs(next);
    }, 100);
    return () => window.clearInterval(id);
  }, [timerPaused, limitSec]);

  useEffect(() => {
    if (!urgent || timerPaused) return;
    const fast = remainingSec <= 10;
    playClockTick(fast);
    const id = window.setInterval(() => playClockTick(fast), fast ? 480 : 900);
    return () => window.clearInterval(id);
  }, [urgent, timerPaused, remainingSec <= 10]);

  useEffect(() => {
    stopMysteryHum();
  }, [phase, holdingClues, drumming, timeUp, funRound]);

  useEffect(() => () => clearDrum(), []);

  const onListening = useCallback((next: boolean) => {
    setListening(next);
  }, []);

  const askWhoAmI = (lines?: string[]) => {
    void unlockAudio();
    primeSpeech();
    runQuestionIntro(lines ?? [], { voice: mediaPrefs.voice, sound: mediaPrefs.sound }, questionPorts, {
      onCueStart: () => setHoldingClues(true),
      onCueEnd: () => setHoldingClues(false),
    });
  };

  const beginRound = (index: number, dealt = rounds) => {
    const next = dealt[index];
    if (!next) return;
    resetClock();
    locked.current = false;
    nudgeRef.current = null;
    setRoundIndex(index);
    setExtrasUnlocked(0);
    setNudge("");
    setLast(null);
    setRoundKey((value) => value + 1);
    setPhase("play");
    setConfirmEnd(false);
    askWhoAmI(visibleClues(next.clues, 0).map((clue) => clue.text));
  };

  const launch = (nextConfig: GameConfig, keepScores: boolean) => {
    const pool = buildPool(nextConfig, family);
    const dealt = dealLevel(pool, Math.random, loadRecentIds());
    if (!dealt.length) return;
    clearDrum();
    stopMysteryHum();
    cancelQuestionIntro();
    const roster = keepScores
      ? players
      : nextConfig.mode === "solo"
        ? [
            {
              id: "solo",
              name: nextConfig.teamName.trim().slice(0, 18) || "Our Team",
              avatar: nextConfig.soloAvatar,
              score: 0,
            },
          ]
        : nextConfig.players.slice(0, 4).map((item, index) => ({
            ...item,
            name: item.name.trim().slice(0, 18) || `Player ${index + 1}`,
            score: 0,
          }));
    setConfig(nextConfig);
    setPlayers(keepScores ? roster : roster.map((item) => ({ ...item, score: 0 })));
    setRounds(dealt);
    setRun([]);
    if (!keepScores) setHistory([]);
    setRoundIndex(0);
    if (nextConfig.mode === "pass") {
      locked.current = false;
      setPhase("handoff");
      setConfirmEnd(false);
      return;
    }
    beginRound(0, dealt);
  };

  const rememberStars = (earned: number, count: number) => {
    if (!config || count < 1) return;
    const stars = starsFor(earned, count);
    setJustStars(stars);
    setProgress((prev) => {
      const current = prev.stars[config.level] ?? 0;
      const best = Math.max(current, stars) as 1 | 2 | 3;
      const next = { stars: { ...prev.stars, [config.level]: best } };
      saveProgress(next);
      return next;
    });
  };

  const finish = (correct: boolean) => {
    if (locked.current || !riddle || !player) return;
    locked.current = true;
    const limit = config?.timeLimit ?? DEFAULT_ROUND_LIMIT;
    const elapsedSeconds = elapsedRef.current / 1000;
    const expired = timeUpRef.current || noPointsRef.current;
    const earned = correct ? pointsForRound(extrasRef.current, elapsedSeconds, limit, expired) : 0;
    const bonus = correct && !expired ? Math.max(0, earned - pointsForExtras(extrasRef.current)) : 0;
    const seconds = Math.round(elapsedSeconds);
    const solved = riddle;
    const who = player;
    setDrumming(true);
    stopMysteryHum();
    playDrumroll();
    clearDrum();
    drumTimer.current = window.setTimeout(() => {
      drumTimer.current = null;
      setDrumming(false);
      setPlayers((prev) => prev.map((item) => (item.id === who.id ? { ...item, score: item.score + earned } : item)));
      setLast({ correct, earned, bonus });
      setRun((prev) => [...prev, { earned, seconds }]);
      setHistory((prev) => [
        ...prev,
        {
          answer: solved.answer,
          artId: solved.artId,
          letter: solved.answer.slice(0, 1),
          topic: solved.topic,
          playerId: who.id,
          playerName: who.name,
          earned,
          correct,
          fact: solved.fact,
          seconds,
        },
      ]);
      setPhase("reveal");
      rememberRiddle(solved.id);
      cancelQuestionIntro();
      if (correct) playCheer();
      else playSoftReveal();
      if (mediaPrefs.voice) speakReveal(solved.answer, solved.fact, correct);
    }, 1200);
  };

  const wrong = (prefix?: string, close = false) => {
    if (locked.current) return;
    setShakeKey((value) => value + 1);
    playWobble();
    if (close) {
      const line = "That's close but not what I am looking for.";
      nudgeRef.current = line;
      setNudge(prefix ? `${prefix} ${line}` : line);
    } else {
      const line = nudgeFor(nudgeRef.current);
      nudgeRef.current = line;
      const heard = prefix ? `${prefix} That's not it.` : "That's not it.";
      setNudge(`${heard} ${line}`);
    }
    if (mediaPrefs.voice) speakWrong(close);
  };

  const guessText = (value: string) => {
    if (!riddle || locked.current) return;
    if (matchesAnswer(value, riddle.answer, riddle.aliases)) finish(true);
    else wrong(undefined, isNearMiss(value, riddle.answer, riddle.aliases));
  };

  const guessVoice = (candidates: string[]) => {
    if (!riddle || locked.current) return;
    const cleaned = candidates.map((item) => item.trim()).filter(Boolean);
    if (!cleaned.length) return;
    if (cleaned.some((item) => matchesAnswer(item, riddle.answer, riddle.aliases))) finish(true);
    else wrong(`I heard “${cleaned[0].slice(0, 80)}”.`, cleaned.some((item) => isNearMiss(item, riddle.answer, riddle.aliases)));
  };

  const useExtra = () => {
    if (!riddle || locked.current) return;
    if (extrasUnlocked >= extraCount(riddle.clues)) return;
    const clue = riddle.clues[3 + extrasUnlocked];
    if (!clue) return;
    setExtrasUnlocked((value) => value + 1);
    playHint();
    speakLine(clue.text);
  };

  const continueGame = () => {
    cancelQuestionIntro();
    const next = roundIndex + 1;
    if (next >= rounds.length) {
      const earned = run.reduce((sum, item) => sum + item.earned, 0);
      rememberStars(earned, run.length);
      if ((config?.level ?? 1) < 5) {
        setPhase("levelup");
        void unlockAudio();
        playFanfare();
        const upcoming = levelInfo(((config?.level ?? 1) + 1) as Level);
        if (mediaPrefs.voice) speakLine(`Case ${upcoming.id} is ready! ${upcoming.name}.`);
        return;
      }
      setPhase("finale");
      void unlockAudio();
      playFanfare();
      const top = Math.max(...players.map((item) => item.score), 0);
      const winners = players.filter((item) => item.score === top);
      if (mediaPrefs.voice) {
        if (players.length <= 1) speakLine(`The final bow! ${players[0]?.name ?? "Team"} scored ${players[0]?.score ?? 0} points.`);
        else if (winners.length === 1) speakLine(`${winners[0].name} wins the night!`);
        else speakLine("It's a tie. Everybody take a bow!");
      }
      return;
    }
    if (config?.mode === "pass") {
      setRoundIndex(next);
      setPhase("handoff");
      return;
    }
    beginRound(next);
  };

  const goHome = () => {
    clearDrum();
    stopMysteryHum();
    cancelQuestionIntro();
    locked.current = false;
    setConfirmEnd(false);
    setPhase("title");
  };

  const jumpTo = (nextLevel: Level) => {
    if (!config) {
      launch({ ...QUICK_PLAY, level: nextLevel }, false);
      return;
    }
    launch({ ...config, level: nextLevel }, true);
  };

  const leaders =
    phase === "finale"
      ? players.filter((item) => item.score === Math.max(...players.map((playerScore) => playerScore.score), 0)).map((item) => item.id)
      : [];

  const showChrome = phase !== "title" && phase !== "setup";
  const clues = riddle ? visibleClues(riddle.clues, extrasUnlocked) : [];
  const worth = pointsForExtras(extrasUnlocked);
  const nextWorth = pointsForExtras(extrasUnlocked + 1);

  return (
      <div className="app-shell" data-phase={phase} data-level={showChrome ? level : undefined}>
      <LabSky />
      <SoundDock />
      {showChrome && (
        <>
          <Scoreboard players={players} activeId={phase === "finale" || phase === "levelup" ? null : player?.id} leaderIds={leaders} />
          <LevelBar stars={progress.stars} active={level} onChoose={jumpTo} />
          <div className="round-head">
            <div>
              <p>{phase === "finale" ? "Finale" : phase === "levelup" ? "Level up" : levelLabel}</p>
              {phase !== "finale" && phase !== "levelup" && player && <p>{player.name}'s turn</p>}
              {phase !== "finale" && phase !== "levelup" && (
                <p>
                  Round {Math.min(roundIndex + 1, rounds.length)} of {rounds.length}
                </p>
              )}
              {phase !== "finale" && phase !== "levelup" && (
                <div className="pips" aria-hidden="true">
                  {rounds.map((item, index) => (
                    <i key={item.id} className={index < roundIndex ? "done" : index === roundIndex ? "now" : ""} />
                  ))}
                </div>
              )}
            </div>
            {phase !== "finale" &&
              phase !== "levelup" &&
              (confirmEnd ? (
                <div className="confirm-end">
                  <span>Leave this game?</span>
                  <button type="button" className="btn line" onClick={goHome}>
                    Yes, go home
                  </button>
                  <button type="button" className="text-btn" onClick={() => setConfirmEnd(false)}>
                    Stay
                  </button>
                </div>
              ) : (
                <button type="button" className="text-btn light" onClick={() => setConfirmEnd(true)}>
                  End game
                </button>
              ))}
          </div>
        </>
      )}

      {phase === "title" && (
        <TitleScreen
          stars={progress.stars}
          onPlay={() => launch(QUICK_PLAY, false)}
          onLevel={(nextLevel) => launch({ ...QUICK_PLAY, level: nextLevel }, false)}
          onSetup={() => setPhase("setup")}
          onFamily={() => setFamilyOpen(true)}
          onIntro={() => askWhoAmI()}
        />
      )}
      {phase === "setup" && (
        <SetupScreen family={family} stars={progress.stars} onStart={(next) => launch(next, false)} onFamily={() => setFamilyOpen(true)} />
      )}
      {phase === "handoff" && player && (
        <HandoffScreen
          player={player}
          round={roundIndex + 1}
          total={rounds.length}
          levelLabel={levelLabel}
          onReady={() => beginRound(roundIndex)}
        />
      )}
      {(phase === "play" || phase === "reveal") && riddle && (
        <RoundStage
          key={roundKey}
          riddle={riddle}
          worth={worth}
          nextWorth={nextWorth}
          visible={clues}
          canExtra={extrasUnlocked < extraCount(riddle.clues)}
          shakeKey={shakeKey}
          feedback={nudge}
          flipped={phase === "reveal"}
          correct={last?.correct ?? false}
          earned={last?.earned ?? 0}
          bonus={last?.bonus ?? 0}
          showCue={phase === "play" && holdingClues}
          limitSec={limitSec}
          elapsedMs={elapsedMs}
          timerPaused={holdingClues || listening || drumming}
          urgent={urgent}
          timeUp={timeUp && phase === "play"}
          funRound={funRound}
          drumming={drumming}
          onHear={() => askWhoAmI(clues.map((clue) => clue.text))}
          onListening={onListening}
          onTimeReveal={() => finish(false)}
          onKeepGuessing={() => {
            noPointsRef.current = true;
            setFunRound(true);
          }}
          onExtra={useExtra}
          onType={guessText}
          onVoice={guessVoice}
          onStump={() => finish(false)}
          onContinue={continueGame}
          continueLabel={
            roundIndex + 1 >= rounds.length
              ? (config?.level ?? 1) < 5
                ? "Level up!"
                : "See the finale"
              : config?.mode === "pass"
                ? `Pass to ${players[(roundIndex + 1) % players.length]?.name ?? "the next player"}`
                : "Next riddle"
          }
        />
      )}
      {phase === "levelup" && config && (
        <LevelUpScreen
          finished={config.level}
          stars={justStars}
          seconds={run.reduce((sum, item) => sum + item.seconds, 0)}
          onNext={() => launch({ ...config, level: (config.level + 1) as Level }, true)}
          onReplay={() => launch(config, true)}
        />
      )}
      {phase === "finale" && (
        <FinaleScreen
          players={players}
          recap={history}
          onAgain={() => config && launch(config, false)}
          onSetup={() => setPhase("setup")}
          onHome={goHome}
        />
      )}

      <FamilyDrawer
        open={familyOpen}
        riddles={family}
        onClose={() => setFamilyOpen(false)}
        onSave={(entry) => {
          const next = [entry, ...family].slice(0, 100);
          setFamily(next);
          saveFamily(next);
        }}
        onDelete={(id) => {
          const next = family.filter((item) => item.id !== id);
          setFamily(next);
          saveFamily(next);
        }}
      />
    </div>
  );
}
