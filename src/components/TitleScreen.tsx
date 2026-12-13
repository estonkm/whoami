import { useEffect, useState } from "react";
import { LevelBar } from "./LevelBar";
import { WhoAmIDrama } from "./chrome";
import type { Level } from "../types";

export function TitleScreen({
  stars,
  onPlay,
  onLevel,
  onSetup,
  onFamily,
  onIntro,
}: {
  stars: Partial<Record<Level, number>>;
  onPlay: () => void;
  onLevel: (level: Level) => void;
  onSetup: () => void;
  onFamily: () => void;
  onIntro: () => void;
}) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setAnimate(true), 280);
    return () => window.clearTimeout(id);
  }, []);

  const replay = () => {
    setAnimate(false);
    window.setTimeout(() => setAnimate(true), 30);
    onIntro();
  };

  return (
    <section className="title-screen">
      <div className="curtain left" aria-hidden="true" />
      <div className="curtain right" aria-hidden="true" />
      <div className="spot" aria-hidden="true" />
      <p className="eyebrow">A storybook mystery</p>
      <h1>
        <button type="button" className="drama-hit" onClick={replay}>
          <WhoAmIDrama animate={animate} />
        </button>
      </h1>
      <p className="tap-hint">Tap the title for the drumroll and the voice.</p>
      <p className="tagline">Riddles for kids and the grown-ups who cheer them on.</p>
      <div className="title-actions">
        <button type="button" className="btn primary xl" onClick={onPlay}>
          Play
        </button>
      </div>
      <p className="tap-hint">Play starts Level 1 right away.</p>
      <LevelBar stars={stars} direct onChoose={onLevel} />
      <div className="title-actions">
        <button type="button" className="text-btn light" onClick={onSetup}>
          Customize
        </button>
        <button type="button" className="text-btn light" onClick={onFamily}>
          Family Riddles
        </button>
      </div>
      <ol className="how">
        <li>
          <span>1</span>See three clues
        </li>
        <li>
          <span>2</span>Say it or type it
        </li>
        <li>
          <span>3</span>Flip the card
        </li>
      </ol>
    </section>
  );
}
