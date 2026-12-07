import { useState } from "react";
import { Moon } from "lucide-react";
import type { Ex, State, Nutrition } from "./store";
import { getLunaPhase } from "./services/moonSchema";
import { mondayOf } from "./util";

const ymd = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const rd = (k: string, d: number) => { const v = parseFloat(localStorage.getItem(k) || ""); return Number.isFinite(v) ? v : d; };
// Solo primera letra en mayúscula: la regla CSS text-transform:capitalize
// capitalizaba cada palabra ("Sábado, 5 De Diciembre"); ver index.css.
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Pantalla de resumen del día: anillo de actividad, pasos, distancia, última sesión y logros. */
export default function Resumen({ s, userId, exs: _exs, goal: _goal, onAch }: { s: State; userId: string; exs: Ex[]; goal: number; onAch: () => void }) {
  const hist = s.history[userId] || [];
  const today = new Date().toDateString();
  const todays = hist.filter(h => new Date(h.date).toDateString() === today);
  const stepKey = "moon-steps-" + ymd();
  const [steps, setSteps] = useState(() => rd(stepKey, 0));
  const [kgoal, setKgoal] = useState(() => rd("moon-move-goal", 320));
  const [edit, setEdit] = useState(false);
  const burned = Math.round(todays.reduce((a, h) => a + h.minutes * 6, 0) + steps * 0.04);
  const pct = Math.min(1, burned / Math.max(1, kgoal));
  const km = Math.round(steps * 0.00075 * 100) / 100;
  const last = hist[0];
  const luna = getLunaPhase((s.visits[userId] || []).length);
  const r = 62, c = 2 * Math.PI * r;
  const save = (v: number) => { setSteps(v); localStorage.setItem(stepKey, String(v)); };
  const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const wk = hist.filter(h => new Date(h.date) >= mondayOf(new Date())).length;
  return <section className="rsm">
    <div className="rs-h"><h2>Resumen</h2><span>{cap(new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" }))}</span></div>
    <div className="rs-card rs-ring">
      <b className="rs-t">Anillo de actividad</b>
      <div className="rs-rb"><svg viewBox="0 0 160 160" width="150" height="150"><circle cx="80" cy="80" r={r} fill="none" stroke="rgba(232,163,61,.22)" strokeWidth="26" /><circle cx="80" cy="80" r={r} fill="none" stroke="#e8a33d" strokeWidth="26" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 80 80)" style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)" }} /><path d="M72 80h16m-6-6 6 6-6 6" stroke="#171208" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -62)" /></svg>
        <div><small>Mover</small><div className="rs-big"><span>{burned}</span>/{kgoal}<em>KCAL</em></div></div></div>
    </div>
    <div className="rs-two">
      <div className="rs-card"><b className="rs-t">Pasos</b><small>Hoy</small><div className="rs-n" style={{ color: "#dec28f" }}>{steps.toLocaleString()}</div>
        {edit ? <input className="rs-in" inputMode="numeric" autoFocus placeholder="Pasos de hoy" defaultValue={steps || ""} onBlur={e => { save(Math.max(0, parseInt(e.target.value) || 0)); setEdit(false); }} onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()} /> : <button className="rs-ed" onClick={() => setEdit(true)}>Anotar pasos</button>}</div>
      <div className="rs-card"><b className="rs-t">Distancia</b><small>Hoy</small><div className="rs-n" style={{ color: "#f5efe5" }}>{km.toFixed(2)}<em>KM</em></div><small className="rs-sm">Calculada con tus pasos</small></div>
    </div>
    <div className="rs-two">
      <div className="rs-card"><b className="rs-t">Sesiones</b>{last ? <><div className="rs-sn">{last.name}</div><div className="rs-n" style={{ color: "#e8a33d" }}>{hm(last.minutes)}</div><small>{new Date(last.date).toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "2-digit" })} · {wk} esta semana</small></> : <small>Aún sin sesiones</small>}</div>
      <button className="rs-card rs-aw" onClick={onAch}><b className="rs-t">Fase lunar</b><div className="rs-med" style={{ width: 64, height: 64, borderRadius: "50%", background: "#090909", border: "1px solid rgba(232,163,61,.4)", display: "grid", placeItems: "center", margin: "8px auto" }}><Moon size={30} color="#e8a33d" fill="#e8a33d" /></div><b style={{ fontSize: 15, color: "#e8a33d" }}>{luna.phase.n}</b><small>{luna.points} pts · {luna.visits} visitas</small></button>
    </div>
    <label className="rs-goal">Meta de movimiento <input inputMode="numeric" value={kgoal} onChange={e => { const v = Math.max(50, parseInt(e.target.value) || 0); setKgoal(v); localStorage.setItem("moon-move-goal", String(v)); }} /> kcal</label>
  </section>;
}

/** Resumen de nutrición con el mismo diseño: anillo de calorías y tarjetas de macros con color. */
export function NutriSummary({ tot, diet }: { tot: { kcal: number; p: number; c: number; f: number }; diet: Nutrition }) {
  const r = 62, c = 2 * Math.PI * r, pct = Math.min(1, tot.kcal / Math.max(1, diet.kcal));
  const macros: [string, number, number, string][] = [["Proteína", tot.p, diet.prot, "#e8a33d"], ["Carbs", tot.c, diet.carbs, "#dec28f"], ["Grasas", tot.f, diet.fat, "#f5efe5"]];
  return <section className="rsm" style={{ margin: "0 0 12px" }}>
    <div className="rs-card rs-ring"><b className="rs-t">Objetivo calórico</b>
      <div className="rs-rb"><svg viewBox="0 0 160 160" width="150" height="150"><circle cx="80" cy="80" r={r} fill="none" stroke="rgba(232,163,61,.22)" strokeWidth="26" /><circle cx="80" cy="80" r={r} fill="none" stroke="#e8a33d" strokeWidth="26" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 80 80)" style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)" }} /></svg>
        <div><small>Comido</small><div className="rs-big" style={{ color: "#e8a33d" }}><span>{Math.round(tot.kcal)}</span>/{diet.kcal.toLocaleString()}<em>KCAL</em></div></div></div></div>
    <div className="rs-three">{macros.map(([n, v, g, col]) => <div key={n} className="rs-card"><b className="rs-t">{n}</b><div className="rs-n" style={{ color: col }}>{Math.round(v)}<em>g</em></div><small>de {g} g</small><div className="rs-bar"><i style={{ width: Math.min(100, (v / Math.max(1, g)) * 100) + "%", background: col }} /></div></div>)}</div>
  </section>;
}
