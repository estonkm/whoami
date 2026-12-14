import { useId } from "react";
import { CLUE_SCENES } from "./clue-scenes";
import { RECIPES } from "./clue-recipes";

export function parseBit(spec: string): { i: string; x: number; y: number; s: number; f: number } {
  const at = spec.lastIndexOf("@");
  const i = spec.slice(0, at);
  const [xs, ys, ss, fs] = spec.slice(at + 1).split(",");
  return {
    i,
    x: Number(xs),
    y: Number(ys),
    s: Number(ss || 1),
    f: Number(fs || 1) < 0 ? -1 : 1,
  };
}

function Recipe({ src }: { src: string }) {
  return (
    <>
      {src
        .split(";")
        .map((raw) => raw.trim())
        .filter(Boolean)
        .map((bit, index) => {
          const [op, ...a] = bit.split("|");
          const n = (k: number) => Number(a[k] ?? 0);
          if (op === "c") return <circle key={index} cx={n(0)} cy={n(1)} r={n(2)} fill={a[3]} />;
          if (op === "e") return <ellipse key={index} cx={n(0)} cy={n(1)} rx={n(2)} ry={n(3)} fill={a[4]} />;
          if (op === "r") {
            return (
              <rect
                key={index}
                x={n(0) - n(2) / 2}
                y={n(1) - n(3) / 2}
                width={n(2)}
                height={n(3)}
                rx={n(4)}
                fill={a[5]}
              />
            );
          }
          if (op === "l") {
            return (
              <line
                key={index}
                x1={n(0)}
                y1={n(1)}
                x2={n(2)}
                y2={n(3)}
                stroke={a[4]}
                strokeWidth={n(5) || 3}
                strokeLinecap="round"
              />
            );
          }
          if (op === "p") return <path key={index} d={a[0]} fill={a[1]} />;
          if (op === "s") {
            return (
              <path
                key={index}
                d={a[0]}
                fill="none"
                stroke={a[1]}
                strokeWidth={n(2) || 3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }
          if (op === "t") {
            return (
              <text
                key={index}
                x={n(0)}
                y={n(1)}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="Fredoka, sans-serif"
                fontSize={n(3) || 16}
                fontWeight="800"
                fill={a[4]}
              >
                {a[2]}
              </text>
            );
          }
          return null;
        })}
    </>
  );
}

function Kid({ mood }: { mood: string }) {
  const skin = "#ffd0b4";
  const shirt =
    mood === "giggle" || mood === "nose" ? "#ff8fab" : mood === "sleep" ? "#6d7cff" : mood === "wiggle" ? "#ffd166" : "#4c8dff";
  const closed = mood === "giggle" || mood === "sleep" || mood === "nose" || mood === "wiggle" || mood === "burst";
  const open = mood === "stretch" || mood === "surprise";
  const flat = mood === "serious" || mood === "pretend" || mood === "think";
  return (
    <g>
      <path d="M-16 6 h32 l7 28 h-46 z" fill={shirt} />
      <path d="M-8 32 v12 M8 32 v12" stroke="#241842" strokeWidth="4" strokeLinecap="round" />
      {mood === "stretch" && <path d="M-16 10 l-12 -18 M16 10 l12 -18" stroke={skin} strokeWidth="5" strokeLinecap="round" />}
      {mood === "shrug" && (
        <path d="M-18 4 l-14 10 M18 4 l14 10" stroke={skin} strokeWidth="5" strokeLinecap="round" />
      )}
      {mood === "point" && (
        <>
          <path d="M14 12 h24" stroke={skin} strokeWidth="5" strokeLinecap="round" />
          <path d="M34 12 l-6 -4 M34 12 l-6 4" stroke="#241842" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {mood === "think" && <path d="M10 10 q10 4 2 12" stroke={skin} strokeWidth="5" strokeLinecap="round" />}
      {mood === "wiggle" && (
        <path d="M-22 14 q10 10 -2 2 M22 18 q-12 -8 0 6" stroke={skin} strokeWidth="5" fill="none" strokeLinecap="round" />
      )}
      {mood === "nose" && <path d="M-4 -2 h8" stroke="#241842" strokeWidth="2.4" strokeLinecap="round" />}
      {(mood === "giggle" || mood === "plain" || mood === "burst" || mood === "sleep" || mood === "serious" || mood === "pretend" || mood === "surprise") && (
        <path d="M-18 12 l-8 12 M18 12 l8 12" stroke={skin} strokeWidth="5" strokeLinecap="round" />
      )}
      <circle cy="-8" r="16" fill={skin} />
      <path d="M-14 -18 q14 -12 28 0 q-6 -8 -14 -4 q-8 -8 -14 4" fill="#3a2158" />
      {closed ? (
        <path d="M-10 -8 q4 5 8 0 M2 -8 q4 5 8 0" fill="none" stroke="#241842" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="-5" cy="-8" r="2.4" fill="#241842" />
          <circle cx="6" cy="-8" r="2.4" fill="#241842" />
        </>
      )}
      {open ? (
        <ellipse cx="0" cy="2" rx="5" ry={mood === "stretch" ? 7 : 4.5} fill="#241842" />
      ) : flat ? (
        <path d="M-6 2 h12" stroke="#241842" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M-6 1 q6 8 12 0" fill="none" stroke="#241842" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {mood === "nose" && (
        <>
          <circle cx="-2" cy="-1" r="1.4" fill="#e09a7a" />
          <path d="M-9 -1 h5 M4 -1 h5" stroke="#c47b5a" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {mood === "burst" && (
        <path d="M18 -4 h14 M16 2 h16 M18 8 h10" stroke="#7ec8e3" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {mood === "sleep" && <path d="M16 -22 h6 l-5 5 h7" fill="none" stroke="#d7e3ff" strokeWidth="2" strokeLinecap="round" />}
    </g>
  );
}

function Icon({ name }: { name: string }) {
  if (name.startsWith("kid:")) return <Kid mood={name.slice(4)} />;
  const src = RECIPES[name];
  if (!src) return <Recipe src="c|0|0|16|#fff;t|0|2|?|22|#241842" />;
  return <Recipe src={src} />;
}

export function hasClueIcon(name: string): boolean {
  return name.startsWith("kid:") || name in RECIPES;
}

export function ClueArt({ artId }: { artId: string }) {
  const uid = useId().replace(/:/g, "");
  const scene = CLUE_SCENES[artId] ?? CLUE_SCENES["pick-question"];
  return (
    <svg viewBox="0 0 200 150" className="clue-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`c${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={scene.from} />
          <stop offset="100%" stopColor={scene.to} />
        </linearGradient>
      </defs>
      <rect width="200" height="150" rx="22" fill={`url(#c${uid})`} />
      {scene.bits.map((spec, index) => {
        const bit = parseBit(spec);
        return (
          <g key={index} transform={`translate(${bit.x} ${bit.y}) scale(${bit.f * bit.s} ${bit.s})`}>
            <Icon name={bit.i} />
          </g>
        );
      })}
    </svg>
  );
}
