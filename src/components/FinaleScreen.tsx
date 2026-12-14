import { Illustration } from "../art";
import { formatClock } from "../game";
import type { Player, RoundRecap } from "../types";
import { TOPIC_LABEL } from "../types";
import { Avatar, Confetti } from "./chrome";

export function FinaleScreen({
  players,
  recap,
  onAgain,
  onSetup,
  onHome,
}: {
  players: Player[];
  recap: RoundRecap[];
  onAgain: () => void;
  onSetup: () => void;
  onHome: () => void;
}) {
  const top = Math.max(0, ...players.map((player) => player.score));
  const seconds = recap.reduce((sum, item) => sum + item.seconds, 0);
  const winners = players.filter((player) => player.score === top);
  const title =
    players.length < 2
      ? "The final bow"
      : winners.length === 1
        ? `The spotlight is on ${winners[0].name}!`
        : "A shared bow!";

  return (
    <section className="finale-screen">
      <div className="curtain left" aria-hidden="true" />
      <div className="curtain right" aria-hidden="true" />
      <div className="spot" aria-hidden="true" />
      <Confetti show />
      <div className="panel finale-card">
        <p className="eyebrow on-light">Case closed</p>
        <h2>{title}</h2>
        <p className="lede">Time taken {formatClock(seconds)}.</p>
        <div className="winner-row">
          {winners.map((player) => (
            <div className="winner" key={player.id}>
              <Avatar id={player.avatar} size={84} />
              <div>{player.name}</div>
              <div>{player.score} points</div>
            </div>
          ))}
        </div>
        {players.length > 1 && (
          <ul className="score-list">
            {[...players]
              .sort((a, b) => b.score - a.score)
              .map((player) => (
                <li key={player.id}>
                  <span>{player.name}</span>
                  <span>{player.score}</span>
                </li>
              ))}
          </ul>
        )}
        <h3 className="stack-title">Tonight's mysteries</h3>
        <ul className="recap">
          {recap.map((item, index) => (
            <li key={`${item.answer}-${index}`}>
              <Illustration artId={item.artId} letter={item.letter} />
              <span>
                <strong>{item.answer}</strong>
                <br />
                {TOPIC_LABEL[item.topic]} · {item.playerName} · {formatClock(item.seconds)}
                {item.correct ? "" : " peeked"}
              </span>
              <strong>{item.earned}</strong>
            </li>
          ))}
        </ul>
        <div className="finale-actions">
          <button type="button" className="btn primary xl" onClick={onAgain}>
            Play again
          </button>
          <button type="button" className="btn line" onClick={onSetup}>
            New game
          </button>
          <button type="button" className="text-btn" onClick={onHome}>
            Home
          </button>
        </div>
      </div>
    </section>
  );
}
