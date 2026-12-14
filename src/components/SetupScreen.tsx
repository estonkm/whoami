import { useMemo, useState } from "react";
import { DEFAULT_ROUND_LIMIT, buildPool } from "../game";
import type { AvatarId, FamilyRiddle, GameConfig, Level, Player, RoundLimit } from "../types";
import { AVATAR_IDS, TOPIC_LABEL, TOPICS, caseTitle } from "../types";
import { Avatar } from "./chrome";
import { LevelBar } from "./LevelBar";

const DEFAULT_AVATARS: AvatarId[] = ["fox", "owl", "whale", "star"];

export function SetupScreen({
  family,
  stars,
  onStart,
  onFamily,
}: {
  family: FamilyRiddle[];
  stars: Partial<Record<Level, number>>;
  onStart: (config: GameConfig) => void;
  onFamily: () => void;
}) {
  const [mode, setMode] = useState<GameConfig["mode"]>("solo");
  const [level, setLevel] = useState<Level>(1);
  const [topic, setTopic] = useState<GameConfig["topic"]>("mix");
  const [includeFamily, setIncludeFamily] = useState(family.length > 0);
  const [teamName, setTeamName] = useState("Our Team");
  const [soloAvatar, setSoloAvatar] = useState<AvatarId>("fox");
  const [count, setCount] = useState(2);
  const [timeLimit, setTimeLimit] = useState<RoundLimit>(DEFAULT_ROUND_LIMIT);
  const [players, setPlayers] = useState<Player[]>(
    DEFAULT_AVATARS.map((avatar, index) => ({
      id: `p${index + 1}`,
      name: `Player ${index + 1}`,
      avatar,
      score: 0,
    })),
  );

  const pool = useMemo(
    () => buildPool({ level, topic, includeFamily }, family),
    [level, topic, includeFamily, family],
  );

  const updatePlayer = (index: number, patch: Partial<Player>) => {
    setPlayers((prev) => prev.map((player, i) => (i === index ? { ...player, ...patch } : player)));
  };

  const timers: { seconds: RoundLimit; label: string }[] = [
    { seconds: 60, label: "1 min" },
    { seconds: 120, label: "2 min" },
    { seconds: 180, label: "3 min" },
    { seconds: 300, label: "5 min" },
    { seconds: 0, label: "Off" },
  ];

  return (
    <section className="panel setup">
      <h2>Set the stage</h2>
      <p className="lede">Every new game can start at Case 1. Pick another case when you want a bigger puzzle.</p>
      <LevelBar stars={stars} active={level} tone="light" intent="pick" onChoose={setLevel} />

      <div className="mode-grid" role="radiogroup" aria-label="Game mode">
        <button type="button" className={`mode-card ${mode === "solo" ? "selected" : ""}`} aria-pressed={mode === "solo"} onClick={() => setMode("solo")}>
          Solo or team
          <small>One score, shared guesses.</small>
        </button>
        <button type="button" className={`mode-card ${mode === "pass" ? "selected" : ""}`} aria-pressed={mode === "pass"} onClick={() => setMode("pass")}>
          Pass &amp; play
          <small>Up to four players, one device.</small>
        </button>
      </div>

      {mode === "solo" ? (
        <div className="player-card">
          <label htmlFor="team-name">Team name</label>
          <input id="team-name" value={teamName} maxLength={18} onChange={(event) => setTeamName(event.target.value)} />
          <p className="lede">Pick an avatar</p>
          <AvatarPicker selected={soloAvatar} onPick={setSoloAvatar} />
        </div>
      ) : (
        <div>
          <div className="segment" role="radiogroup" aria-label="Number of players">
            {[2, 3, 4].map((n) => (
              <button key={n} type="button" className={`seg ${count === n ? "selected" : ""}`} aria-pressed={count === n} onClick={() => setCount(n)}>
                {n} players
              </button>
            ))}
          </div>
          {players.slice(0, count).map((player, index) => (
            <div className="player-card" key={player.id}>
              <label htmlFor={`name-${player.id}`}>Player {index + 1}</label>
              <input
                id={`name-${player.id}`}
                value={player.name}
                maxLength={18}
                onChange={(event) => updatePlayer(index, { name: event.target.value })}
              />
              <AvatarPicker selected={player.avatar} onPick={(avatar) => updatePlayer(index, { avatar })} />
            </div>
          ))}
        </div>
      )}

      <h3 className="stack-title">Round timer</h3>
      <div className="segment" role="radiogroup" aria-label="Round timer">
        {timers.map((choice) => (
          <button
            key={choice.label}
            type="button"
            className={`seg ${timeLimit === choice.seconds ? "selected" : ""}`}
            aria-pressed={timeLimit === choice.seconds}
            onClick={() => setTimeLimit(choice.seconds)}
          >
            {choice.label}
          </button>
        ))}
      </div>
      <p className="lede">The beaker fills from 0:00. A correct answer is worth a little more when you solve it quickly.</p>

      <h3 className="stack-title">A themed round?</h3>
      <div className="choice-row" role="radiogroup" aria-label="Topic">
        <button type="button" className={`choice ${topic === "mix" ? "selected" : ""}`} aria-pressed={topic === "mix"} onClick={() => setTopic("mix")}>
          Surprise mix
        </button>
        {TOPICS.map((item) => (
          <button key={item} type="button" className={`choice ${topic === item ? "selected" : ""}`} aria-pressed={topic === item} onClick={() => setTopic(item)}>
            {TOPIC_LABEL[item]}
          </button>
        ))}
      </div>

      <label className="check">
        <input type="checkbox" checked={includeFamily} onChange={(event) => setIncludeFamily(event.target.checked)} />
        Include family riddles ({family.length} saved)
      </label>
      <button type="button" className="text-btn" onClick={onFamily}>
        Add a family riddle
      </button>

      <p className={`pool-note ${pool.length ? "" : "warn"}`}>
        {pool.length === 0
          ? "No riddles in this mix yet. Add a family riddle or pick another shelf."
          : `${pool.length} ${pool.length === 1 ? "mystery is" : "mysteries are"} waiting in ${caseTitle(level)}.`}
      </p>

      <button
        type="button"
        className="btn primary xl block"
        disabled={pool.length < 1}
        onClick={() =>
          onStart({
            mode,
            level,
            topic,
            includeFamily,
            teamName,
            soloAvatar,
            players: players.slice(0, count),
            timeLimit,
          })
        }
      >
        Play Case {level}
      </button>
    </section>
  );
}

function AvatarPicker({ selected, onPick }: { selected: AvatarId; onPick: (id: AvatarId) => void }) {
  return (
    <div className="avatar-pick" role="radiogroup" aria-label="Avatar">
      {AVATAR_IDS.map((id) => (
        <button
          key={id}
          type="button"
          className={id === selected ? "selected" : ""}
          aria-label={id}
          aria-pressed={id === selected}
          onClick={() => onPick(id)}
        >
          <Avatar id={id} size={46} />
        </button>
      ))}
    </div>
  );
}
