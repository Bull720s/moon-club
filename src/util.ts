import type { Sess } from "./store";

export const PV = ["var(--p0)", "var(--p1)", "var(--p2)", "var(--p3)", "var(--p4)", "var(--p5)"];
export const PASTEL = ["#141414", "#181612", "#1c1914", "#151412", "#191713", "#1a1815"];
export const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
export const num = (v: string) => { const n = parseFloat((v || "").replace(",", ".")); return isNaN(n) ? 0 : n; };
export const mondayOf = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export const volume = (sess: Sess) => Object.values(sess.sets).flat().filter(r => r.done).reduce((a, r) => a + num(r.w) * num(r.r), 0);
export const dayKey = (d: Date | string) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`; };

/** Semanas consecutivas (hasta la actual o la anterior) con al menos `goal` entrenamientos. */
export function weekStreak(hist: Sess[], goal: number) {
  const by = new Map<number, number>();
  hist.forEach(h => { const k = +mondayOf(new Date(h.date)); by.set(k, (by.get(k) || 0) + 1); });
  let streak = 0; const cur = mondayOf(new Date());
  let k = +cur; if ((by.get(k) || 0) < goal) k -= 7 * 864e5;
  while ((by.get(k) || 0) >= goal) { streak++; k -= 7 * 864e5; }
  return streak;
}
