import { useId, type ReactNode } from "react";
import { CLUE_ICONS } from "./clue-catalog";
import type { ClueShape } from "./clue-model";

function paint(shape: ClueShape, key: number): ReactNode {
  const opacity = "o" in shape ? shape.o : undefined;
  if (shape.t === "c") {
    return (
      <circle key={key} cx={shape.cx} cy={shape.cy} r={shape.r} fill={shape.fill} opacity={opacity} stroke={shape.stroke} strokeWidth={shape.sw} />
    );
  }
  if (shape.t === "e") {
    return (
      <ellipse
        key={key}
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
        fill={shape.fill}
        opacity={opacity}
        transform={shape.rot ? `rotate(${shape.rot} ${shape.cx} ${shape.cy})` : undefined}
      />
    );
  }
  if (shape.t === "r") {
    return (
      <rect
        key={key}
        x={shape.x}
        y={shape.y}
        width={shape.w}
        height={shape.h}
        rx={shape.rx}
        fill={shape.fill}
        opacity={opacity}
        transform={shape.rot ? `rotate(${shape.rot} ${shape.x} ${shape.y})` : undefined}
      />
    );
  }
  if (shape.t === "l") {
    return (
      <line
        key={key}
        x1={shape.x1}
        y1={shape.y1}
        x2={shape.x2}
        y2={shape.y2}
        stroke={shape.stroke}
        strokeWidth={shape.sw ?? 4}
        strokeLinecap="round"
        opacity={opacity}
      />
    );
  }
  if (shape.t === "x") {
    return (
      <text
        key={key}
        x={shape.x}
        y={shape.y}
        fill={shape.fill}
        fontFamily="Nunito, sans-serif"
        fontWeight={800}
        fontSize={shape.size ?? 22}
        textAnchor="middle"
      >
        {shape.text}
      </text>
    );
  }
  return (
    <path
      key={key}
      d={shape.d}
      fill={shape.fill ?? "none"}
      stroke={shape.stroke}
      strokeWidth={shape.sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

function ClueScene({ from, to, shapes }: { from: string; to: string; shapes: ClueShape[] }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      <defs>
        <linearGradient id={`${raw}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="28" fill={`url(#${raw}g)`} />
      {shapes.map((shape, index) => paint(shape, index))}
    </>
  );
}

export function ClueIllustration({ artId }: { artId: string }) {
  const icon = CLUE_ICONS[artId];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 160 160" className="illustration clue-illustration" aria-hidden="true" focusable="false">
      <ClueScene from={icon.from} to={icon.to} shapes={icon.shapes} />
    </svg>
  );
}
