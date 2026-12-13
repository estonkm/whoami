export type ClueShape =
  | { t: "c"; cx: number; cy: number; r: number; fill: string; o?: number; stroke?: string; sw?: number }
  | { t: "e"; cx: number; cy: number; rx: number; ry: number; fill: string; rot?: number; o?: number }
  | { t: "r"; x: number; y: number; w: number; h: number; fill: string; rx?: number; rot?: number; o?: number }
  | { t: "p"; d: string; fill?: string; stroke?: string; sw?: number; o?: number }
  | { t: "l"; x1: number; y1: number; x2: number; y2: number; stroke: string; sw?: number; o?: number }
  | { t: "x"; x: number; y: number; text: string; fill: string; size?: number };

export interface ClueIcon {
  from: string;
  to: string;
  shapes: ClueShape[];
}

export interface FamilyClueIcon {
  id: string;
  label: string;
}
