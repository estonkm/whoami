import { useState } from "react";
import type { Level } from "../types";
import { LEVELS, caseTitle, levelInfo } from "../types";

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  const filled = Math.max(0, Math.min(of, n));
  return (
    <span className="stars" aria-label={`${filled} of ${of} stars`}>
      {Array.from({ length: of }, (_, index) => (
        <b key={index} className={index < filled ? "on" : ""}>
          ★
        </b>
      ))}
    </span>
  );
}

export function LevelBar({
  active,
  stars,
  tone = "dark",
  intent = "start",
  direct = false,
  onChoose,
}: {
  active?: Level | null;
  stars: Partial<Record<Level, number>>;
  tone?: "dark" | "light";
  intent?: "start" | "pick";
  direct?: boolean;
  onChoose: (level: Level) => void;
}) {
  const [open, setOpen] = useState<Level | null>(null);
  const picked = open ? levelInfo(open) : null;
  const shapes = ["circle", "triangle", "square", "circle", "triangle"] as const;

  return (
    <div className={`level-bar tone-${tone}`}>
      {LEVELS.map((level) => {
        const earned = stars[level.id] ?? 0;
        return (
          <button
            key={level.id}
            type="button"
            className={`level-pill ${active === level.id ? "on" : ""}`}
            aria-pressed={active === level.id}
            aria-label={`Case ${level.id}, ${level.name}, ${earned} of 3 stars`}
            onClick={() => {
              if (direct) {
                onChoose(level.id);
                return;
              }
              setOpen((current) => (current === level.id ? null : level.id));
            }}
          >
            <span className="case-name">
              <i className={`mark ${shapes[level.id - 1]}`} aria-hidden="true" />
              Case {level.id}
            </span>
            <small>{level.short}</small>
            <Stars n={earned} />
          </button>
        );
      })}
      {picked && (
        <div className="level-pop">
          <p>
            <strong>
              {caseTitle(picked.id)}
            </strong>
          </p>
          <p>{picked.blurb}</p>
          <div className="inline-actions">
            <button
              type="button"
              className="btn teal"
              onClick={() => {
                const level = picked.id;
                setOpen(null);
                onChoose(level);
              }}
            >
              {intent === "pick" ? `Choose Case ${picked.id}` : active === picked.id ? "Replay this case" : `Play Case ${picked.id}`}
            </button>
            <button type="button" className="text-btn" onClick={() => setOpen(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
