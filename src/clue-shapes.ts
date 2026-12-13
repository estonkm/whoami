import type { ClueIcon, ClueShape } from "./clue-model";

export const p = (d: string, fill?: string, stroke?: string, sw?: number, o?: number): ClueShape => ({
  t: "p",
  d,
  fill,
  stroke,
  sw,
  o,
});
export const c = (cx: number, cy: number, r: number, fill: string, o?: number): ClueShape => ({ t: "c", cx, cy, r, fill, o });
export const e = (cx: number, cy: number, rx: number, ry: number, fill: string, rot?: number, o?: number): ClueShape => ({
  t: "e",
  cx,
  cy,
  rx,
  ry,
  fill,
  rot,
  o,
});
export const r = (x: number, y: number, w: number, h: number, fill: string, rx = 0, rot?: number): ClueShape => ({
  t: "r",
  x,
  y,
  w,
  h,
  fill,
  rx,
  rot,
});
export const l = (x1: number, y1: number, x2: number, y2: number, stroke: string, sw = 4): ClueShape => ({
  t: "l",
  x1,
  y1,
  x2,
  y2,
  stroke,
  sw,
});
export const tx = (x: number, y: number, text: string, fill: string, size = 28): ClueShape => ({
  t: "x",
  x,
  y,
  text,
  fill,
  size,
});
export const icon = (from: string, to: string, shapes: ClueShape[]): ClueIcon => ({ from, to, shapes });
