import type { Player } from "../types";
import { Avatar } from "./chrome";

export function HandoffScreen({
  player,
  round,
  total,
  levelLabel,
  onReady,
}: {
  player: Player;
  round: number;
  total: number;
  levelLabel: string;
  onReady: () => void;
}) {
  return (
    <section className="panel handoff">
      <p className="eyebrow" style={{ color: "#9a6b12" }}>
        {levelLabel} · Round {round} of {total}
      </p>
      <Avatar id={player.avatar} size={96} />
      <h2>Pass the device to {player.name}</h2>
      <p className="lede">No peeking. The next mystery starts when you are ready.</p>
      <button type="button" className="btn primary xl" onClick={onReady}>
        I'm ready
      </button>
    </section>
  );
}
