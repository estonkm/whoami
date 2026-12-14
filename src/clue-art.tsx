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

const RED = "#E10600";
const YELLOW = "#F5C400";
const BLUE = "#0047BB";
const BLACK = "#141414";
const PAPER = "#F4F0E6";
const WHITE = "#FFFdf8";

/** Snap illustration colors to flat Bauhaus primaries. */
function bauhausColor(raw: string | undefined): string {
  const hex = (raw ?? "").trim().toLowerCase();
  if (!hex.startsWith("#")) return BLACK;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
  if (h.length !== 6 || /[^0-9a-f]/.test(h)) return BLACK;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 510;
  const sat = max === 0 ? 0 : (max - min) / max;
  if (sat < 0.18) {
    if (light > 0.82) return WHITE;
    if (light > 0.62) return PAPER;
    return BLACK;
  }
  const hue = (() => {
    const d = max - min;
    let value = 0;
    if (max === r) value = ((g - b) / d) % 6;
    else if (max === g) value = (b - r) / d + 2;
    else value = (r - g) / d + 4;
    return (value * 60 + 360) % 360;
  })();
  if (hue < 45 || hue >= 330) return RED;
  if (hue < 170) return YELLOW;
  return BLUE;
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
          if (op === "c") return <circle key={index} cx={n(0)} cy={n(1)} r={n(2)} fill={bauhausColor(a[3])} />;
          if (op === "e") return <ellipse key={index} cx={n(0)} cy={n(1)} rx={n(2)} ry={n(3)} fill={bauhausColor(a[4])} />;
          if (op === "r") {
            return (
              <rect
                key={index}
                x={n(0) - n(2) / 2}
                y={n(1) - n(3) / 2}
                width={n(2)}
                height={n(3)}
                fill={bauhausColor(a[5])}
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
                stroke={bauhausColor(a[4])}
                strokeWidth={Math.max(3, n(5) || 3)}
              />
            );
          }
          if (op === "p") return <path key={index} d={a[0]} fill={bauhausColor(a[1])} />;
          if (op === "s") {
            return (
              <path
                key={index}
                d={a[0]}
                fill="none"
                stroke={bauhausColor(a[1])}
                strokeWidth={Math.max(3, n(2) || 3)}
                strokeLinejoin="miter"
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
                fontFamily="Jost, Futura, sans-serif"
                fontSize={n(3) || 16}
                fontWeight="700"
                fill={bauhausColor(a[4])}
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
  const body = mood === "sleep" ? BLUE : mood === "giggle" || mood === "wiggle" ? YELLOW : RED;
  const shut = mood === "giggle" || mood === "sleep" || mood === "nose" || mood === "wiggle";
  return (
    <g>
      <rect x="-12" y="0" width="24" height="22" fill={body} />
      <circle cy="-16" r="12" fill={YELLOW} />
      {shut ? (
        <>
          <rect x="-8" y="-18" width="6" height="2" fill={BLACK} />
          <rect x="2" y="-18" width="6" height="2" fill={BLACK} />
        </>
      ) : (
        <>
          <circle cx="-4" cy="-17" r="1.7" fill={BLACK} />
          <circle cx="4" cy="-17" r="1.7" fill={BLACK} />
        </>
      )}
      <rect x="-12" y="22" width="7" height="12" fill={BLACK} />
      <rect x="5" y="22" width="7" height="12" fill={BLACK} />
      {mood === "stretch" && (
        <>
          <rect x="-26" y="-6" width="14" height="6" fill={YELLOW} />
          <rect x="12" y="-6" width="14" height="6" fill={YELLOW} />
        </>
      )}
      {mood === "point" && <rect x="12" y="6" width="18" height="5" fill={YELLOW} />}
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
  const scene = CLUE_SCENES[artId] ?? CLUE_SCENES["pick-question"];
  return (
    <svg viewBox="0 0 200 150" className="clue-svg" aria-hidden="true" focusable="false">
      <rect width="200" height="150" fill={PAPER} />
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
