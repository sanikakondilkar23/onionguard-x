import { ZoneData } from "./simulation";

export type RangeId = "1H" | "6H" | "24H" | "7D" | "30D";

export const RANGES: Record<RangeId, { points: number; spread: number; labels: [string, string, string] }> = {
  "1H": { points: 12, spread: 0.7, labels: ["-60 min", "-30 min", "now"] },
  "6H": { points: 18, spread: 1.4, labels: ["-6 h", "-3 h", "now"] },
  "24H": { points: 24, spread: 2.4, labels: ["-24 h", "-12 h", "now"] },
  "7D": { points: 21, spread: 3.2, labels: ["-7 d", "-3.5 d", "now"] },
  "30D": { points: 30, spread: 4.2, labels: ["-30 d", "-15 d", "now"] },
};

export function hashCode(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function genSeries(
  seedStr: string,
  points: number,
  spread: number,
  anchor: number,
  min: number,
  max: number
): number[] {
  const rnd = mulberry32(hashCode(seedStr));
  const out: number[] = [];
  let v = anchor + (rnd() - 0.5) * spread;
  for (let i = 0; i < points; i++) {
    v += (rnd() - 0.5) * spread * 0.9;
    v += (anchor - v) * 0.08;
    out.push(Math.min(max, Math.max(min, v)));
  }
  out[points - 1] = anchor;
  return out;
}

export function genFanActivity(seedStr: string, points: number, riskPct: number, currentlyOn: boolean): boolean[] {
  const rnd = mulberry32(hashCode(seedStr));
  const p = Math.min(0.65, riskPct / 130 + 0.08);
  const arr = Array.from({ length: points }, () => rnd() < p);
  arr[points - 1] = currentlyOn;
  return arr;
}

export function gasBase(zone: ZoneData) {
  const base =
    zone.humidity_pct * 0.55 +
    (zone.airflow === "LOW" ? 18 : 0) +
    (zone.moisture !== "Normal" ? 12 : 0);
  return Math.min(95, Math.max(5, Math.round(base)));
}

export function gasLabel(v: number) {
  if (v >= 60) return "High";
  if (v >= 35) return "Elevated";
  return "Normal";
}
