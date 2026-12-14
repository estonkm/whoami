import { useEffect, useMemo, useState } from "react";
import { useMedia } from "../media-context";
import { QUESTION_WORD_AT_MS, WHO_AM_I_QUESTION } from "../question";
import type { AvatarId, Player } from "../types";

const COLORS: Record<AvatarId, string> = {
  fox: "#f4a261",
  owl: "#6d4c41",
  whale: "#4cc9f0",
  star: "#ffd166",
  sun: "#ffb703",
  flower: "#ff8fab",
  rocket: "#ef476f",
  cat: "#f6bd60",
  moon: "#c7b8ea",
  frog: "#52b788",
  heart: "#ff5d8f",
  panda: "#f8f9fa",
};

export function Avatar({ id, size = 48 }: { id: AvatarId; size?: number }) {
  const bg = COLORS[id];
  return (
    <svg className="avatar-svg" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill={bg} />
      {id === "fox" && (
        <>
          <path d="M10 18l12 14L16 20zM54 18L42 32l6-12z" fill="#e76f51" />
          <ellipse cx="32" cy="38" rx="12" ry="9" fill="#fff3e4" />
          <circle cx="26" cy="30" r="2.4" fill="#241842" />
          <circle cx="38" cy="30" r="2.4" fill="#241842" />
          <circle cx="32" cy="36" r="2" fill="#e76f51" />
        </>
      )}
      {id === "owl" && (
        <>
          <circle cx="22" cy="30" r="9" fill="#fff8ee" />
          <circle cx="42" cy="30" r="9" fill="#fff8ee" />
          <circle cx="22" cy="30" r="3.5" fill="#241842" />
          <circle cx="42" cy="30" r="3.5" fill="#241842" />
          <path d="M29 38l3 5 3-5z" fill="#f4a261" />
        </>
      )}
      {id === "whale" && (
        <>
          <path d="M12 36c8-12 18-14 28-10 8 3 12 2 16-2-2 10-8 16-18 18-10 2-18 0-26-6z" fill="#f4fbff" />
          <path d="M40 20c6-8 10-8 12-4" fill="none" stroke="#e0f7ff" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="32" r="2" fill="#17324d" />
        </>
      )}
      {id === "star" && (
        <path d="M32 8l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#fff6d4" />
      )}
      {id === "sun" && (
        <>
          <circle cx="32" cy="32" r="12" fill="#fff3bf" />
          <path d="M32 8v8M32 48v8M8 32h8M48 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M20 44l-6 6" stroke="#fff3bf" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {id === "flower" && (
        <>
          <circle cx="32" cy="18" r="8" fill="#ffd6e4" />
          <circle cx="46" cy="32" r="8" fill="#ffd6e4" />
          <circle cx="32" cy="46" r="8" fill="#ffd6e4" />
          <circle cx="18" cy="32" r="8" fill="#ffd6e4" />
          <circle cx="32" cy="32" r="7" fill="#ffd166" />
        </>
      )}
      {id === "rocket" && (
        <>
          <path d="M32 10c8 8 10 18 10 28H22c0-10 2-20 10-28z" fill="#fff" />
          <circle cx="32" cy="26" r="4" fill="#4cc9f0" />
          <path d="M22 36l-6 10h8zM42 36l6 10h-8z" fill="#ffd166" />
        </>
      )}
      {id === "cat" && (
        <>
          <path d="M16 26l8 8-2-12zM48 26l-8 8 2-12z" fill="#ffe8c2" />
          <circle cx="26" cy="32" r="2.3" fill="#241842" />
          <circle cx="38" cy="32" r="2.3" fill="#241842" />
          <path d="M24 40h6M34 40h6" stroke="#241842" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M30 36l2 3 2-3" fill="#e76f51" />
        </>
      )}
      {id === "moon" && (
        <>
          <circle cx="34" cy="32" r="16" fill="#fff6d4" />
          <circle cx="42" cy="28" r="13" fill={bg} />
        </>
      )}
      {id === "frog" && (
        <>
          <circle cx="22" cy="26" r="8" fill="#d8f3dc" />
          <circle cx="42" cy="26" r="8" fill="#d8f3dc" />
          <circle cx="22" cy="26" r="3" fill="#241842" />
          <circle cx="42" cy="26" r="3" fill="#241842" />
          <path d="M26 40c4 4 8 4 12 0" fill="none" stroke="#1b4332" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {id === "heart" && (
        <path d="M32 50s-16-9-16-20a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 20-16 20z" fill="#fff0f3" />
      )}
      {id === "panda" && (
        <>
          <circle cx="16" cy="18" r="8" fill="#1d2433" />
          <circle cx="48" cy="18" r="8" fill="#1d2433" />
          <ellipse cx="24" cy="32" rx="8" ry="7" fill="#1d2433" />
          <ellipse cx="40" cy="32" rx="8" ry="7" fill="#1d2433" />
          <circle cx="25" cy="32" r="2.2" fill="#fff" />
          <circle cx="39" cy="32" r="2.2" fill="#fff" />
          <ellipse cx="32" cy="40" rx="4" ry="3" fill="#1d2433" />
        </>
      )}
    </svg>
  );
}

export function SoundDock() {
  const media = useMedia();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="gear-btn"
        aria-label="Settings"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <GearIcon />
      </button>
      {open && (
        <button type="button" className="sheet-backdrop" aria-label="Close settings" onClick={() => setOpen(false)} />
      )}
      <div className={`sound-dock ${open ? "is-open" : ""}`} role="group" aria-label="Sound and voice">
        <button type="button" className="sheet-close" onClick={() => setOpen(false)}>
          Close
        </button>
        <button
          type="button"
          className="dock-btn"
          aria-pressed={media.sound}
          aria-label={media.sound ? "Sound on" : "Sound off"}
          onClick={() => media.setSound(!media.sound)}
        >
          <SpeakerIcon muted={!media.sound} />
          <span className="dock-label">{media.sound ? "Sound" : "Muted"}</span>
        </button>
        <button
          type="button"
          className="dock-btn"
          aria-pressed={media.voice}
          aria-label={media.voice ? "Voice on" : "Voice off"}
          onClick={() => media.setVoice(!media.voice)}
        >
          <VoiceIcon muted={!media.voice} />
          <span className="dock-label">{media.voice ? "Voice" : "Quiet"}</span>
        </button>
        <label className="vol">
          <span className="sr-only">Volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={media.volume}
            aria-valuetext={`${Math.round(media.volume * 100)} percent`}
            onChange={(event) => media.setVolume(Number(event.target.value))}
          />
        </label>
      </div>
    </>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.14 12.94a7.5 7.5 0 0 0 .05-.94 7.5 7.5 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.3 7.3 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7.3 7.3 0 0 0-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.5 7.5 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.39 1.05.71 1.63.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54c.58-.23 1.13-.55 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5z"
      />
    </svg>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 10h3l5-4v12l-5-4H4z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="M16 10l5 5M21 10l-5 5" />
      ) : (
        <path d="M16 9a4 4 0 0 1 0 6M18.5 7a7 7 0 0 1 0 10" />
      )}
    </svg>
  );
}

function VoiceIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
      {muted && <path d="M4 4l16 16" />}
    </svg>
  );
}

export function LabSky() {
  return (
    <div className="lab-sky" aria-hidden="true">
      {Array.from({ length: 7 }, (_, index) => (
        <span key={index} className={`bubble n${index + 1}`} />
      ))}
      <svg className="motif glass" viewBox="0 0 64 64">
        <circle cx="26" cy="26" r="14" fill="none" stroke="#c6f54a" strokeWidth="4" />
        <path d="M36 36l14 14" stroke="#2ee6c7" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg className="motif atom" viewBox="0 0 64 64">
        <ellipse cx="32" cy="32" rx="22" ry="8" fill="none" stroke="#7af0ff" strokeWidth="2.4" />
        <ellipse cx="32" cy="32" rx="22" ry="8" fill="none" stroke="#c6f54a" strokeWidth="2.4" transform="rotate(60 32 32)" />
        <ellipse cx="32" cy="32" rx="22" ry="8" fill="none" stroke="#ffb020" strokeWidth="2.4" transform="rotate(120 32 32)" />
        <circle cx="32" cy="32" r="4" fill="#fff6c8" />
      </svg>
      <svg className="motif tube" viewBox="0 0 48 72">
        <path d="M16 8h6v34a10 10 0 0 0 20 0V22h6v20a16 16 0 0 1-32 0V8z" fill="#16324a" />
        <path d="M18 28h18v14a9 9 0 0 1-18 0V28z" fill="#2ee6c7" />
        <circle cx="24" cy="36" r="2" fill="#fff" />
        <circle cx="30" cy="42" r="1.4" fill="#eaffaa" />
      </svg>
      <svg className="motif scope" viewBox="0 0 72 72">
        <path d="M18 50l16-28 8 6-16 28z" fill="#24345c" />
        <circle cx="40" cy="22" r="12" fill="none" stroke="#c6f54a" strokeWidth="4" />
        <circle cx="40" cy="22" r="5" fill="#7af0ff" />
        <path d="M14 58h28" stroke="#ffb020" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <svg className="motif prints" viewBox="0 0 80 48">
        <ellipse cx="18" cy="28" rx="8" ry="12" fill="#7af0ff" transform="rotate(-18 18 28)" />
        <ellipse cx="40" cy="22" rx="8" ry="12" fill="#c6f54a" transform="rotate(8 40 22)" />
        <ellipse cx="62" cy="30" rx="8" ry="12" fill="#ffb020" transform="rotate(-12 62 30)" />
      </svg>
      <svg className="motif q" viewBox="0 0 48 64">
        <text x="8" y="46" fill="#ffe56b" fontFamily="Baloo 2, Fredoka, sans-serif" fontSize="48" fontWeight="700">
          ?
        </text>
      </svg>
    </div>
  );
}

export function WhoAmIDrama({ animate, compact = false }: { animate: boolean; compact?: boolean }) {
  const [who, am, eye] = QUESTION_WORD_AT_MS;
  return (
    <span
      className={`drama ${compact ? "compact" : ""} ${animate ? "play" : ""}`}
      data-question-phrase={WHO_AM_I_QUESTION}
      aria-label={WHO_AM_I_QUESTION}
      style={{ ["--beat-who" as string]: `${who}ms`, ["--beat-am" as string]: `${am}ms`, ["--beat-i" as string]: `${eye}ms` }}
    >
      <span className="word w1">Who</span>
      <span className="word w2">am</span>
      <span className="i-group">
        <span className="word w3">I</span>
        <span className="word wq">?</span>
      </span>
    </span>
  );
}

export function Scoreboard({
  players,
  activeId,
  leaderIds = [],
}: {
  players: Player[];
  activeId?: string | null;
  leaderIds?: string[];
}) {
  if (!players.length) return null;
  return (
    <div className="scoreboard" aria-label="Scoreboard">
      {players.map((player) => {
        const on = player.id === activeId;
        const lead = leaderIds.includes(player.id);
        return (
          <div key={player.id} className={`score-chip ${on ? "on" : ""} ${lead ? "lead" : ""}`}>
            <Avatar id={player.avatar} size={40} />
            <span className="who">
              <strong>{player.name}</strong>
              {on && <small>playing</small>}
              {lead && !on && <small>in the lead</small>}
            </span>
            <strong>{player.score}</strong>
          </div>
        );
      })}
    </div>
  );
}

const CONFETTI_COLORS = ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#ff8fab", "#f4a261", "#c77dff", "#fff6e8"];

export function Confetti({ show }: { show: boolean }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 46 }, (_, id) => ({
        id,
        left: Math.random() * 100,
        delay: Math.random() * 0.35,
        duration: 1.5 + Math.random() * 1.3,
        color: CONFETTI_COLORS[id % CONFETTI_COLORS.length],
        size: 7 + Math.random() * 8,
        drift: (Math.random() - 0.5) * 80,
        round: id % 3 === 0,
      })),
    [],
  );
  if (!show) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((bit) => (
        <i
          key={bit.id}
          style={{
            left: `${bit.left}%`,
            width: bit.size,
            height: bit.round ? bit.size : bit.size * 1.6,
            background: bit.color,
            borderRadius: bit.round ? "50%" : "2px",
            animationDuration: `${bit.duration}s`,
            animationDelay: `${bit.delay}s`,
            transform: `translateX(${bit.drift}px)`,
          }}
        />
      ))}
    </div>
  );
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return reduced;
}

export function MicIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <rect x="12" y="4" width="8" height="14" rx="4" fill="currentColor" stroke="none" />
      <path d="M8 15a8 8 0 0 0 16 0M16 23v5" strokeLinecap="round" />
    </svg>
  );
}
