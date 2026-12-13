import { Stars } from "./LevelBar";
import { Confetti } from "./chrome";
import type { Level } from "../types";
import { levelInfo } from "../types";

export function LevelUpScreen({
  finished,
  stars,
  onNext,
  onReplay,
}: {
  finished: Level;
  stars: 1 | 2 | 3;
  onNext: () => void;
  onReplay: () => void;
}) {
  const done = levelInfo(finished);
  const next = levelInfo((finished + 1) as Level);

  return (
    <section className="panel levelup">
      <Confetti show />
      <p className="eyebrow" style={{ color: "#9a6b12" }}>
        Level up!
      </p>
      <Stars n={stars} />
      <h2>
        {done.name} complete
      </h2>
      <p className="lede">
        You finished Level {done.id}. Next up is Level {next.id}: {next.name}. {next.blurb}
      </p>
      <button type="button" className="btn primary xl block" onClick={onNext}>
        Play Level {next.id}
      </button>
      <button type="button" className="btn line block" onClick={onReplay}>
        Replay {done.name}
      </button>
    </section>
  );
}
