import React, { useState } from "react";
import { X } from "lucide-react";
import type { Ex, Sess } from "./store";
import { num } from "./util";
import { nameEs } from "./entrenoData";
import { SIL_F } from "./heatSilF";
import { SIL_B } from "./heatSilB";
import { FRENTE_A } from "./heatFrontA";
import { FRENTE_B } from "./heatFrontB";
import { ESPALDA_A } from "./heatBackA";
import { ESPALDA_B } from "./heatBackB";

/** Mapa muscular (frente y espalda) con ficha por músculo. Dibujo vectorial propio. Lienzo 410 x 770. */
const FRENTE: [string, string, string][] = [...FRENTE_A, ...FRENTE_B];
const ESPALDA: [string, string, string][] = [...ESPALDA_A, ...ESPALDA_B];
const LAB: Record<string, string> = { chest: "Pecho", shoulders: "Hombros", biceps: "Bíceps", triceps: "Tríceps", forearms: "Antebrazos", abs: "Abdomen", quads: "Cuádriceps", calves: "Pantorrillas", traps: "Trapecio", lats: "Dorsales", lowback: "Lumbar", glutes: "Glúteos", hams: "Isquiotibiales", adductors: "Aductores" };
const TG: Record<string, string> = { chest: "chest", shoulders: "shoulders", biceps: "biceps", triceps: "triceps", forearms: "forearms", abdominals: "abs", quadriceps: "quads", calves: "calves", "middle back": "traps", traps: "traps", lats: "lats", "lower back": "lowback", glutes: "glutes", hamstrings: "hams", adductors: "adductors", abductors: "glutes" };
const DAY = 864e5;
const MOON_HEAT: Record<string, string> = {
  "#355d39": "#4a3719",
  "#43744a": "#8a6435",
  "#68cd67": "#c98f2e",
  "#a1dda9": "#e8a33d",
};
const heatColor = (c: string) => MOON_HEAT[c.toLowerCase()] || "#e8a33d";

const fmt = (n: number) => String(Math.round(n * 10) / 10);

export default function Heat({ hist, exs }: { hist: Sess[]; exs: Ex[] }) {
  const [back, setBack] = useState(false);
  const [range, setRange] = useState(7);
  const [sel, setSel] = useState("");
  const since = Date.now() - range * DAY;
  const sets: Record<string, number> = {}; const per: Record<string, Record<string, { s: number; v: number }>> = {}; const last: Record<string, number> = {}; const hw: Record<string, { t: number; w: number }[]> = {};
  hist.forEach(h => { const t = +new Date(h.date); Object.entries(h.sets).forEach(([id, rows]) => {
    const ex = exs.find(e => e.id === id); if (!ex) return; const done = rows.filter(r => r.done); if (!done.length) return;
    const regs: [string, number][] = []; const p = TG[ex.tg]; if (p) regs.push([p, 1]); (ex.sec || []).forEach(m => { const r = TG[m]; if (r && r !== p) regs.push([r, .5]); });
    const best = Math.max(0, ...done.map(r => num(r.w)));
    regs.forEach(([r, k]) => { last[r] = Math.max(last[r] || 0, t); (hw[r + "|" + id] ||= []).push({ t, w: best }); if (t < since) return; sets[r] = (sets[r] || 0) + done.length * k; const o = ((per[r] ||= {})[id] ||= { s: 0, v: 0 }); o.s += done.length; o.v += done.reduce((a, x) => a + num(x.w) * num(x.r), 0); });
  }); });
  const wk = (r: string) => ((sets[r] || 0) * 7) / range;
  const list = back ? ESPALDA : FRENTE;
  const fig = <svg viewBox="0 0 410 770" className="mm-svg" role="img" aria-label="Mapa muscular">
    <path d={back ? SIL_B : SIL_F} fill="#1d1d1d" fillRule="evenodd" />
    {list.map(([r, d, c], i) => { const mc = heatColor(c); return <path key={i} className={"mm-m" + (sel === r ? " sel" : "")} d={d} fill={mc} style={{ "--f": mc } as React.CSSProperties} onClick={() => setSel(r)} />; })}
  </svg>;
  const rows = sel ? Object.entries(per[sel] || {}).sort((a, b) => b[1].s - a[1].s) : [];
  const tot = rows.reduce((a, [, o]) => a + o.s, 0) || 1; const vol = rows.reduce((a, [, o]) => a + o.v, 0);
  const days = last[sel] ? Math.max(0, Math.round((Date.now() - last[sel]) / DAY)) : null;
  const v = wk(sel); const top = rows[0]; const series = top ? (hw[sel + "|" + top[0]] || []).sort((a, b) => a.t - b.t).slice(-8) : [];
  const nm = (id: string) => nameEs(id, exs.find(e => e.id === id)?.n || id);
  let line = null as null | React.ReactElement;
  if (series.length > 1) { const w = series.map(x => x.w), lo = Math.min(...w), hi = Math.max(...w), rg = hi - lo || 1; const pts = series.map((x, i) => [8 + i * (284 / (series.length - 1)), 70 - ((x.w - lo) / rg) * 52]);
    line = <><p className="mm-h">{nm(top![0])} · peso reciente</p><svg viewBox="0 0 300 84" className="mm-line"><polyline points={pts.map(p => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth="2.2" />{pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.4" fill="#fff" />)}</svg><div className="mm-ends"><span>Primero · {fmt(series[0].w)} kg</span><span>Último · {fmt(series[series.length - 1].w)} kg</span></div></>; }
  return <div className="mm">
    <div className="mm-top"><b className="mm-t">Cuerpo</b></div>
    <div className="mm-stage">{fig}<div className="mm-scale"><small>16+</small><i /><small>1</small></div></div>
    <div className="mm-btns"><button onClick={() => setBack(!back)}>{back ? "Espalda" : "Frente"} ⇄</button><button onClick={() => setRange(range === 7 ? 30 : range === 30 ? 90 : 7)}>{range} días ▾</button></div>
    {sel && <div className="mm-sheet" onClick={e => { if (e.target === e.currentTarget) setSel(""); }}><div className="mm-card">
      <button className="mm-x" onClick={() => setSel("")}><X size={14} /> Cuerpo</button>
      <div className="mm-hd"><b>{LAB[sel]}</b><span className="mm-chip">{fmt(v)} a la semana</span></div>
      <p className="mm-st">{v < 10 ? "Por debajo" : v <= 20 ? "En meta" : "Por encima"} · 10 a 20 por semana · últimos {range} días</p>
      <div className="mm-kpis"><div><b>{rows.length}</b><small>Ejercicios</small></div><div><b>{fmt(v)}</b><small>Series a la semana</small></div><div><b>{vol >= 1000 ? fmt(vol / 1000) + "k" : fmt(vol)}<em>kg</em></b><small>Volumen</small></div><div><b>{days === null ? "-" : days + "d"}</b><small>Último</small></div></div>
      {rows.length > 0 ? <><p className="mm-h">Tus ejercicios · por series</p>{rows.slice(0, 6).map(([id, o]) => <div key={id} className="mm-row"><span>{nm(id)}</span><i><u style={{ width: Math.round(o.s / tot * 100) + "%" }} /></i><em>{Math.round(o.s / tot * 100)}%</em></div>)}</> : <p className="mm-vacio">Sin series de este músculo en el rango elegido.</p>}
      {line}</div></div>}
  </div>;
}
