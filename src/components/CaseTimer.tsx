import { formatClock } from "../game";

export function CaseTimer({
  elapsedMs,
  limitSec,
  paused,
  urgent,
}: {
  elapsedMs: number;
  limitSec: number;
  paused: boolean;
  urgent: boolean;
}) {
  const ratio = Math.min(1, Math.max(0, elapsedMs / (limitSec * 1000)));
  const clock = formatClock(elapsedMs / 1000);
  const cap = formatClock(limitSec);
  const radius = 26;
  const length = 2 * Math.PI * radius;
  const filled = length * ratio;

  return (
    <div
      className={`case-timer ${urgent ? "urgent" : ""} ${paused ? "paused" : ""} ${ratio >= 1 ? "full" : ""}`}
      role="timer"
      aria-label="Round timer"
      data-time={clock}
      data-urgent={urgent ? "yes" : "no"}
    >
      <svg className="timer-ring" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r={radius} fill="#F4F0E6" stroke="#141414" strokeWidth="3" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke={urgent ? "#E10600" : "#0047BB"}
          strokeWidth="8"
          strokeDasharray={`${filled} ${length}`}
          transform="rotate(-90 32 32)"
        />
      </svg>
      <div className="timer-readout">
        <strong>{clock}</strong>
        <small>{paused ? "Paused" : ratio >= 1 ? "Time's up" : `of ${cap}`}</small>
      </div>
    </div>
  );
}
