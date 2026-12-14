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
      <div className="title-hero">
        <p className="eyebrow">A science mystery</p>
        <div className="bauhaus-row" aria-hidden="true">
          <span className="mark circle" />
          <span className="mark triangle" />
          <span className="mark square" />
        </div>
        <h1>
          <button type="button" className="drama-hit" onClick={replay}>
            <WhoAmIDrama animate={animate} />
          </button>
        </h1>
        <div className="title-actions">
          <button type="button" className="btn primary xl play-launch" onClick={onPlay}>
            Play
          </button>
        </div>
      </div>
      <div className="title-more">
        <p className="tap-hint">Tap the title to hear “Who am I?”</p>
        <p className="tagline">Riddles for kids and the grown-ups who cheer them on.</p>
        <p className="tap-hint">Play starts Case 1 right away.</p>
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
      </div>
    </section>
  );
}
