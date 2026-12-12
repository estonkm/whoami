import { useMemo, useState } from "react";
import { buildPool } from "../game";
import type { AvatarId, Category, FamilyRiddle, GameConfig, Player, Tier } from "../types";
import { AVATAR_IDS, CATEGORY_LABEL, TIER_LABEL } from "../types";
import { Avatar } from "./chrome";

const ROUND_CHOICES = [5, 8, 10] as const;
const DEFAULT_AVATARS: AvatarId[] = ["fox", "owl", "whale", "star"];

export function SetupScreen({
  family,
  onStart,
  onFamily,
}: {
  family: FamilyRiddle[];
  onStart: (config: GameConfig) => void;
  onFamily: () => void;
}) {
  const [mode, setMode] = useState<GameConfig["mode"]>("solo");
  const [rounds, setRounds] = useState<GameConfig["rounds"]>(5);
  const [tier, setTier] = useState<GameConfig["tier"]>("all");
  const [category, setCategory] = useState<GameConfig["category"]>("mix");
  const [includeFamily, setIncludeFamily] = useState(family.length > 0);
  const [teamName, setTeamName] = useState("Our Team");
  const [soloAvatar, setSoloAvatar] = useState<AvatarId>("fox");
  const [count, setCount] = useState(2);
  const [players, setPlayers] = useState<Player[]>(
    DEFAULT_AVATARS.map((avatar, index) => ({
      id: `p${index + 1}`,
      name: `Player ${index + 1}`,
      avatar,
      score: 0,
    })),
  );

  const pool = useMemo(
    () => buildPool({ tier, category, includeFamily }, family),
    [tier, category, includeFamily, family],
  );
  const actual = Math.min(rounds, pool.length);

  const updatePlayer = (index: number, patch: Partial<Player>) => {
    setPlayers((prev) => prev.map((player, i) => (i === index ? { ...player, ...patch } : player)));
  };

  return (
    <section className="panel setup">
      <h2>Set the stage</h2>
      <p className="lede">Play as one team, or pass the device around the couch.</p>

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

      <h3 className="stack-title">How many riddles?</h3>
      <div className="segment" role="radiogroup" aria-label="Number of rounds">
        {ROUND_CHOICES.map((n) => (
          <button key={n} type="button" className={`seg ${rounds === n ? "selected" : ""}`} aria-pressed={rounds === n} onClick={() => setRounds(n)}>
            {n}
          </button>
        ))}
      </div>

      <h3 className="stack-title">Which mysteries?</h3>
      <div className="choice-row" role="radiogroup" aria-label="Difficulty">
        <button type="button" className={`choice ${tier === "all" ? "selected" : ""}`} aria-pressed={tier === "all"} onClick={() => setTier("all")}>
          All tiers
        </button>
        {(Object.keys(TIER_LABEL) as Tier[]).map((item) => (
          <button key={item} type="button" className={`choice ${tier === item ? "selected" : ""}`} aria-pressed={tier === item} onClick={() => setTier(item)}>
            {TIER_LABEL[item]}
          </button>
        ))}
      </div>
      <div className="choice-row" role="radiogroup" aria-label="Category">
        <button type="button" className={`choice ${category === "mix" ? "selected" : ""}`} aria-pressed={category === "mix"} onClick={() => setCategory("mix")}>
          Surprise Mix
        </button>
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((item) => (
          <button key={item} type="button" className={`choice ${category === item ? "selected" : ""}`} aria-pressed={category === item} onClick={() => setCategory(item)}>
            {CATEGORY_LABEL[item]}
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
          : pool.length < rounds
            ? `This shelf has ${pool.length} ${pool.length === 1 ? "riddle" : "riddles"}, so the show will be that long.`
            : `${pool.length} mysteries are waiting backstage.`}
      </p>

      <button
        type="button"
        className="btn primary xl block"
        disabled={actual < 1}
        onClick={() =>
          onStart({
            mode,
            rounds,
            tier,
            category,
            includeFamily,
            teamName,
            soloAvatar,
            players: players.slice(0, count),
          })
        }
      >
        Start {actual > 0 ? actual : ""} {actual === 1 ? "riddle" : "riddles"}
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
