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
  const liquidHeight = 46 * ratio;
  const liquidY = 62 - liquidHeight;

  return (
    <div
      className={`case-timer ${urgent ? "urgent" : ""} ${paused ? "paused" : ""} ${ratio >= 1 ? "full" : ""}`}
      role="timer"
      aria-label="Round timer"
      data-time={clock}
      data-urgent={urgent ? "yes" : "no"}
    >
      <svg className="beaker-svg" viewBox="0 0 72 86" aria-hidden="true">
        <defs>
          <clipPath id="beaker-liquid">
            <rect x="18" y="16" width="36" height="48" rx="4" />
          </clipPath>
        </defs>
        <path d="M26 16v-6h20v6" fill="none" stroke="#16324a" strokeWidth="3" strokeLinecap="round" />
        <rect x="16" y="14" width="40" height="52" rx="10" fill="#f3fffb" stroke="#16324a" strokeWidth="3" />
        <g clipPath="url(#beaker-liquid)">
          <rect x="16" y={liquidY} width="40" height={liquidHeight + 6} fill={urgent ? "#ffb020" : "#2ee6c7"} />
          <circle className="mini-bubble one" cx="28" cy="52" r="2.2" fill="#ffffff" />
          <circle className="mini-bubble two" cx="40" cy="46" r="1.6" fill="#ffffff" />
          <circle className="mini-bubble three" cx="34" cy="58" r="1.3" fill="#eaffaa" />
        </g>
        <path d="M22 66h28" stroke="#16324a" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="timer-readout">
        <strong>{clock}</strong>
        <small>{paused ? "Paused" : ratio >= 1 ? "Time's up" : `of ${cap}`}</small>
      </div>
    </div>
  );
}
