import { formatClock } from "../game";
import { Stars } from "./LevelBar";
import { Confetti } from "./chrome";
import type { Level } from "../types";
import { caseTitle, levelInfo } from "../types";

export function LevelUpScreen({
  finished,
  stars,
  seconds,
  onNext,
  onReplay,
}: {
  finished: Level;
  stars: 1 | 2 | 3;
  seconds: number;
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
      <h2>{caseTitle(done.id)} complete</h2>
      <p className="lede">Time taken {formatClock(seconds)}.</p>
      <p className="lede">
        You finished Case {done.id}. Next up is {caseTitle(next.id)}. {next.blurb}
      </p>
      <button type="button" className="btn primary xl block" onClick={onNext}>
        Play Case {next.id}
      </button>
      <button type="button" className="btn line block" onClick={onReplay}>
        Replay {done.name}
      </button>
    </section>
  );
}
