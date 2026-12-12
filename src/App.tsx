import { useEffect, useRef, useState } from "react";
import { playCheer, playFanfare, playHint, playIntro, playSoftReveal, playWobble, unlockAudio } from "./audio";
import { Scoreboard, SoundDock } from "./components/chrome";
import { FamilyDrawer } from "./components/FamilyDrawer";
import { FinaleScreen } from "./components/FinaleScreen";
import { HandoffScreen } from "./components/HandoffScreen";
import { RoundStage } from "./components/RoundStage";
import { SetupScreen } from "./components/SetupScreen";
import { TitleScreen } from "./components/TitleScreen";
import { buildPool, dealRiddles, nudgeFor, pictureChoices, pointsForHints } from "./game";
import { matchesAnswer } from "./match";
import { STARTER_RIDDLES } from "./riddles";
import { mediaPrefs } from "./media";
import { MediaProvider } from "./media-context";
import { cancelSpeech, speakLine, speakReveal, speakRound, speakTitle } from "./speech";
import { loadFamily, saveFamily } from "./storage";
import type { FamilyRiddle, GameConfig, Player, Riddle, RoundRecap } from "./types";

type Phase = "title" | "setup" | "handoff" | "play" | "reveal" | "finale";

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
  const [config, setConfig] = useState<GameConfig | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [rounds, setRounds] = useState<Riddle[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [roundKey, setRoundKey] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [shownHints, setShownHints] = useState<string[]>([]);
  const [pictures, setPictures] = useState<Riddle[] | null>(null);
  const [nudge, setNudge] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [last, setLast] = useState<{ correct: boolean; earned: number } | null>(null);
  const [history, setHistory] = useState<RoundRecap[]>([]);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const locked = useRef(false);
  const nudgeRef = useRef<string | null>(null);
  const hintsRef = useRef(0);
  hintsRef.current = hintsUsed;

  const riddle = rounds[roundIndex];
  const player = players[roundIndex % Math.max(players.length, 1)];

  useEffect(() => {
    const titles: Record<Phase, string> = {
      title: "Who Am I?",
      setup: "Who Am I? · Set the stage",
      handoff: "Who Am I? · Pass the device",
      play: `Who Am I? · Round ${roundIndex + 1}`,
      reveal: "Who Am I? · The reveal",
      finale: "Who Am I? · The final bow",
    };
    document.title = titles[phase];
  }, [phase, roundIndex]);

  const playShow = (clue?: string) => {
    void unlockAudio();
    playIntro();
    if (clue) speakRound(clue);
    else speakTitle();
  };

  const beginRound = (index: number, dealt = rounds) => {
    const next = dealt[index];
    if (!next) return;
    locked.current = false;
    nudgeRef.current = null;
    setRoundIndex(index);
    setHintsUsed(0);
    setShownHints([]);
    setNudge("");
    setLast(null);
    setPictures(pictureChoices(next, STARTER_RIDDLES));
    setRoundKey((value) => value + 1);
    setPhase("play");
    setConfirmEnd(false);
    playShow(next.clue);
  };

  const startGame = (nextConfig: GameConfig) => {
    const pool = buildPool(nextConfig, family);
    const dealt = dealRiddles(pool, nextConfig.rounds);
    if (!dealt.length) return;
    const roster =
      nextConfig.mode === "solo"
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
    setPlayers(roster);
    setRounds(dealt);
    setHistory([]);
    setRoundIndex(0);
    if (nextConfig.mode === "pass") {
      locked.current = false;
      setPhase("handoff");
      setConfirmEnd(false);
      return;
    }
    beginRound(0, dealt);
  };

  const finish = (correct: boolean) => {
    if (locked.current || !riddle || !player) return;
    locked.current = true;
    const earned = correct ? pointsForHints(hintsRef.current) : 0;
    setPlayers((prev) => prev.map((item) => (item.id === player.id ? { ...item, score: item.score + earned } : item)));
    setLast({ correct, earned });
    setHistory((prev) => [
      ...prev,
      {
        answer: riddle.answer,
        artId: riddle.artId,
        letter: riddle.answer.slice(0, 1),
        illustrated: riddle.illustrated,
        playerId: player.id,
        playerName: player.name,
        earned,
        correct,
        fact: riddle.fact,
      },
    ]);
    setPhase("reveal");
    cancelSpeech();
    if (correct) playCheer();
    else playSoftReveal();
    if (mediaPrefs.voice) speakReveal(riddle.answer, riddle.fact);
  };

  const wrong = (prefix?: string) => {
    if (locked.current) return;
    setShakeKey((value) => value + 1);
    playWobble();
    const line = nudgeFor(nudgeRef.current);
    nudgeRef.current = line;
    setNudge(prefix ? `${prefix} ${line}` : line);
  };

  const guessText = (value: string) => {
    if (!riddle || locked.current) return;
    if (matches(value, riddle)) finish(true);
    else wrong();
  };

  const guessVoice = (candidates: string[]) => {
    if (!riddle || locked.current) return;
    const cleaned = candidates.map((item) => item.trim()).filter(Boolean);
    if (!cleaned.length) return;
    if (cleaned.some((item) => matches(item, riddle))) finish(true);
    else wrong(`I heard “${cleaned[0].slice(0, 80)}”.`);
  };

  const guessPicture = (id: string) => {
    if (!riddle || locked.current) return;
    if (id === riddle.id) finish(true);
    else wrong("Not that picture.");
  };

  const useHint = () => {
    if (!riddle || locked.current) return;
    if (hintsUsed >= riddle.hints.length || hintsUsed >= 3) return;
    const hint = riddle.hints[hintsUsed];
    if (!hint) return;
    setShownHints((prev) => [...prev, hint]);
    setHintsUsed((value) => value + 1);
    playHint();
  };

  const continueGame = () => {
    const next = roundIndex + 1;
    if (next >= rounds.length) {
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
    cancelSpeech();
    locked.current = false;
    setConfirmEnd(false);
    setPhase("title");
  };

  const leaders =
    phase === "finale"
      ? players.filter((item) => item.score === Math.max(...players.map((playerScore) => playerScore.score), 0)).map((item) => item.id)
      : [];

  return (
    <div className="app-shell" data-phase={phase}>
      <SoundDock />
      {phase !== "title" && phase !== "setup" && (
        <>
          <Scoreboard players={players} activeId={phase === "finale" ? null : player?.id} leaderIds={leaders} />
          <div className="round-head">
            <div>
              <p>
                {phase === "finale" ? "Finale" : `Round ${Math.min(roundIndex + 1, rounds.length)} of ${rounds.length}`}
              </p>
              {phase !== "finale" && player && <p>{player.name}'s turn</p>}
              {phase !== "finale" && (
                <div className="pips" aria-hidden="true">
                  {rounds.map((item, index) => (
                    <i key={item.id} className={index < roundIndex ? "done" : index === roundIndex ? "now" : ""} />
                  ))}
                </div>
              )}
            </div>
            {phase !== "finale" &&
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
        <TitleScreen onPlay={() => setPhase("setup")} onFamily={() => setFamilyOpen(true)} onIntro={() => playShow()} />
      )}
      {phase === "setup" && (
        <SetupScreen family={family} onStart={startGame} onFamily={() => setFamilyOpen(true)} />
      )}
      {phase === "handoff" && player && (
        <HandoffScreen player={player} round={roundIndex + 1} total={rounds.length} onReady={() => beginRound(roundIndex)} />
      )}
      {(phase === "play" || phase === "reveal") && riddle && (
        <RoundStage
          key={roundKey}
          riddle={riddle}
          worth={pointsForHints(hintsUsed)}
          hintsUsed={hintsUsed}
          shownHints={shownHints}
          pictures={pictures}
          shakeKey={shakeKey}
          feedback={nudge}
          flipped={phase === "reveal"}
          correct={last?.correct ?? false}
          earned={last?.earned ?? 0}
          onHear={() => playShow(riddle.clue)}
          onHint={useHint}
          onType={guessText}
          onVoice={guessVoice}
          onPicture={guessPicture}
          onStump={() => finish(false)}
          onContinue={continueGame}
          continueLabel={roundIndex + 1 >= rounds.length ? "See the finale" : config?.mode === "pass" ? `Pass to ${players[(roundIndex + 1) % players.length]?.name ?? "the next player"}` : "Next riddle"}
        />
      )}
      {phase === "finale" && (
        <FinaleScreen
          players={players}
          recap={history}
          onAgain={() => config && startGame(config)}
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

function matches(guess: string, riddle: Riddle): boolean {
  return matchesAnswer(guess, riddle.answer, riddle.aliases);
}
