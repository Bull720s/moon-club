import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, X, Lock } from "lucide-react";
import { isFirebaseMode, registerVisit, type Ex, type Sess, type State } from "./store";
import { DEFAULT_MOON_REWARDS, getLunaPhase, MOON_PHASES, POINTS_PER_VISIT, type MoonReward } from "./services/moonSchema";
import { dayKey, mondayOf, num, volume, weekStreak } from "./util";
import logoFases from "../img/logo-fases.png";

/** Medallas de logros de Moon Wellness Club. 5 niveles: Bronce, Plata, Oro, Platino, Diamante. */

export const TIERS = [
  { n: "Bronce", a: "#c48a54", b: "#6e4520", glow: "rgba(196,138,84,.45)" },
  { n: "Plata", a: "#e7e2d8", b: "#857d71", glow: "rgba(231,226,216,.4)" },
  { n: "Oro", a: "#f5cf7a", b: "#b97f22", glow: "rgba(232,163,61,.55)" },
  { n: "Platino", a: "#f5efe5", b: "#a6957c", glow: "rgba(245,239,229,.5)" },
  { n: "Diamante", a: "#fff3d6", b: "#e8a33d", glow: "rgba(232,163,61,.65)" },
] as const;

type Ctx = { hist: Sess[]; s: State; userId: string; exs: Ex[]; goal: number };
type Ach = { id: string; god: string; name: string; desc: string; unit: string; th: [number, number, number, number, number]; val: (c: Ctx) => number; icon: React.ReactElement };

const doneRows = (h: Sess) => Object.values(h.sets).flat().filter(r => r.done);
const sumHist = (c: Ctx, f: (h: Sess) => number) => c.hist.reduce((a, h) => a + f(h), 0);
const foodDays = (c: Ctx) => Object.values(c.s.foodLog[c.userId] || {});
function maxConsecutive(c: Ctx) {
  const keys = [...new Set(c.hist.map(h => { const d = new Date(h.date); d.setHours(0, 0, 0, 0); return +d; }))].sort((a, b) => a - b);
  let best = 0, run = 0, prev = 0;
  keys.forEach(k => { run = prev && Math.round((k - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; });
  return best;
}
function prCount(c: Ctx) {
  const best = new Map<string, number>(); let n = 0;
  [...c.hist].sort((a, b) => +new Date(a.date) - +new Date(b.date)).forEach(h => {
    const here = new Map<string, number>();
    Object.entries(h.sets).forEach(([id, rows]) => { const w = Math.max(0, ...rows.filter(r => r.done).map(r => num(r.w))); if (w) here.set(id, w); });
    here.forEach((w, id) => { const p = best.get(id); if (p !== undefined && w > p) n++; if (p === undefined || w > p) best.set(id, w); });
  });
  return n;
}
const weeksDone = (c: Ctx) => { const by = new Map<number, number>(); c.hist.forEach(h => { const k = +mondayOf(new Date(h.date)); by.set(k, (by.get(k) || 0) + 1); }); return [...by.values()].filter(v => v >= c.goal).length; };

const P = (d: string, extra?: object) => <path d={d} fill="#fff" {...extra} />;
const CUT = "rgba(30,20,50,.55)";

export const ACHS: Ach[] = [
  { id: "zeus", god: "Fase I · Inicio", name: "Primer impulso", desc: "Entrenamientos completados", unit: "entrenos", th: [1, 10, 30, 75, 150], val: c => c.hist.length, icon: P("M28 3 12 27h10l-3 18L37 20H26z") },
  { id: "heracles", god: "Fuerza", name: "Volumen total", desc: "Kilos levantados en total", unit: "kg", th: [1000, 10000, 50000, 150000, 500000], val: c => Math.round(sumHist(c, volume)), icon: <><circle cx="24" cy="24" r="9" fill="#fff" /><circle cx="24" cy="24" r="16" fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="4 3.2" /><circle cx="20.5" cy="22" r="1.7" fill={CUT} /><circle cx="27.5" cy="22" r="1.7" fill={CUT} /><path d="M21 28q3 2 6 0" stroke={CUT} strokeWidth="1.6" fill="none" /></> },
  { id: "atlas", god: "Carga máxima", name: "Peso más alto", desc: "Peso más alto en una serie", unit: "kg", th: [30, 60, 100, 140, 200], val: c => Math.max(0, ...c.hist.flatMap(h => doneRows(h).map(r => num(r.w)))), icon: <><circle cx="24" cy="24" r="16" fill="#fff" /><ellipse cx="24" cy="24" rx="7" ry="16" fill="none" stroke={CUT} strokeWidth="2" /><path d="M8 24h32M11 15h26M11 33h26" stroke={CUT} strokeWidth="2" /></> },
  { id: "hefesto", god: "Disciplina", name: "Series completas", desc: "Series completadas", unit: "series", th: [20, 200, 800, 2000, 5000], val: c => sumHist(c, h => doneRows(h).length), icon: P("M5 12h26c9 0 11 3 12 5-4 1-6 4-6 7H33v5h6v6H13v-6h6v-5c-7 0-11-4-14-12z") },
  { id: "hestia", god: "Constancia", name: "Ritmo constante", desc: "Semanas seguidas cumpliendo tu meta", unit: "semanas", th: [1, 2, 4, 8, 16], val: c => weekStreak(c.hist, c.goal), icon: <><path d="M24 3c3 9 14 12 14 26a14 14 0 0 1-28 0c0-7 4-10 6-14 1 5 3 6 5 6-2-7 0-13 3-18z" fill="#fff" /><path d="M24 27c2 3 5 5 5 9a5 5 0 0 1-10 0c0-3 3-5 5-9z" fill={CUT} /></> },
  { id: "prometeo", god: "Presencia", name: "Días en el club", desc: "Días distintos que entrenaste", unit: "días", th: [3, 15, 40, 90, 180], val: c => new Set(c.hist.map(h => dayKey(h.date))).size, icon: <><path d="M24 4c2 6 8 7 8 14a8 8 0 0 1-16 0c0-4 2-6 3-8 1 3 2 4 3 4-1-4-1-7 2-10z" fill="#fff" /><path d="M19 28h10l-2 15h-6z" fill="#fff" /><path d="M16 27h16" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></> },
  { id: "atenea", god: "Técnica", name: "Repertorio Moon", desc: "Ejercicios distintos que probaste", unit: "ejercicios", th: [3, 10, 25, 50, 100], val: c => new Set(c.hist.flatMap(h => Object.entries(h.sets).filter(([, r]) => r.some(x => x.done)).map(([id]) => id))).size, icon: <><path d="M10 12l6 5q8-4 16 0l6-5v18q0 14-14 15Q10 44 10 30z" fill="#fff" /><circle cx="18" cy="24" r="5" fill={CUT} /><circle cx="30" cy="24" r="5" fill={CUT} /><circle cx="18" cy="24" r="2" fill="#fff" /><circle cx="30" cy="24" r="2" fill="#fff" /><path d="M22 29l2 5 2-5z" fill={CUT} /></> },
  { id: "apolo", god: "Progreso", name: "Registro visual", desc: "Fotos de progreso", unit: "fotos", th: [1, 3, 8, 15, 30], val: c => c.s.photos.length, icon: <><path d="M12 8q-5 18 4 30h16q9-12 4-30" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M18 14v24M24 12v26M30 14v24" stroke="#fff" strokeWidth="2.2" /><rect x="10" y="38" width="28" height="5" rx="2" fill="#fff" /></> },
  { id: "hermes", god: "Medidas", name: "Seguimiento corporal", desc: "Mediciones corporales guardadas", unit: "registros", th: [1, 3, 8, 15, 30], val: c => (c.s.metrics[c.userId] || []).length, icon: <><path d="M24 6v38" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M24 12c-12-2-16 3-18 6 8 0 12 1 18 0zM24 12c12-2 16 3 18 6-8 0-12 1-18 0z" fill="#fff" /><path d="M24 20c-9 3 9 6 0 10s9 5 0 9" fill="none" stroke="#fff" strokeWidth="2.6" /></> },
  { id: "nike", god: "Superación", name: "Récords personales", desc: "Récords personales superados", unit: "récords", th: [1, 5, 15, 40, 100], val: prCount, icon: <><path d="M24 42C10 38 6 24 10 10c4 10 10 14 14 14s10-4 14-14c4 14 0 28-14 32z" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /><g fill="#fff"><ellipse cx="12" cy="20" rx="2.6" ry="5" transform="rotate(-25 12 20)" /><ellipse cx="14" cy="30" rx="2.6" ry="5" transform="rotate(-10 14 30)" /><ellipse cx="36" cy="20" rx="2.6" ry="5" transform="rotate(25 36 20)" /><ellipse cx="34" cy="30" rx="2.6" ry="5" transform="rotate(10 34 30)" /></g><path d="M24 10l3 8h-6z" fill="#fff" /></> },
  { id: "poseidon", god: "Tiempo", name: "Minutos activos", desc: "Minutos entrenando", unit: "min", th: [60, 600, 2000, 5000, 12000], val: c => sumHist(c, h => h.minutes || 0), icon: <><path d="M24 4v40M12 12v10q0 8 12 8t12-8V12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /><path d="M12 4l-4 9h8zM36 4l-4 9h8zM24 2l-4 9h8z" fill="#fff" /></> },
  { id: "ares", god: "Resistencia", name: "Sesiones completas", desc: "Entrenos de 60 min o más", unit: "entrenos", th: [1, 5, 15, 40, 100], val: c => c.hist.filter(h => (h.minutes || 0) >= 60).length, icon: <><path d="M8 28C8 14 15 7 25 7s17 7 17 21v6h-9v-7h-6v14h-6V27h-6v7H8z" fill="#fff" /><path d="M22 5q2-3 4 0l1 6h-6z" fill="#fff" /><path d="M14 24h20" stroke={CUT} strokeWidth="2.2" /></> },
  { id: "helios", god: "Mañana", name: "Turno matutino", desc: "Entrenos antes de las 9 a. m.", unit: "entrenos", th: [1, 5, 15, 40, 100], val: c => c.hist.filter(h => new Date(h.date).getHours() < 9).length, icon: <><circle cx="24" cy="24" r="9" fill="#fff" />{[...Array(12)].map((_, i) => <rect key={i} x="22.7" y="3" width="2.6" height="8" rx="1.3" fill="#fff" transform={`rotate(${i * 30} 24 24)`} />)}</> },
  { id: "selene", god: "Noche Moon", name: "Turno nocturno", desc: "Entrenos después de las 8 p. m.", unit: "entrenos", th: [1, 5, 15, 40, 100], val: c => c.hist.filter(h => new Date(h.date).getHours() >= 20).length, icon: <><path d="M32 5a19 19 0 1 0 11 27A16 16 0 0 1 32 5z" fill="#fff" /><circle cx="37" cy="11" r="2.2" fill="#fff" /><circle cx="41" cy="19" r="1.4" fill="#fff" /></> },
  { id: "demeter", god: "Nutrición", name: "Plan en orden", desc: "Comidas marcadas como hechas", unit: "comidas", th: [3, 20, 80, 200, 500], val: c => foodDays(c).reduce((a, d) => a + d.eaten.length, 0), icon: <><path d="M24 44V12" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><g fill="#fff"><ellipse cx="17" cy="16" rx="3" ry="6" transform="rotate(-30 17 16)" /><ellipse cx="31" cy="16" rx="3" ry="6" transform="rotate(30 31 16)" /><ellipse cx="16" cy="26" rx="3" ry="6" transform="rotate(-30 16 26)" /><ellipse cx="32" cy="26" rx="3" ry="6" transform="rotate(30 32 26)" /><ellipse cx="17" cy="36" rx="3" ry="6" transform="rotate(-30 17 36)" /><ellipse cx="31" cy="36" rx="3" ry="6" transform="rotate(30 31 36)" /><ellipse cx="24" cy="8" rx="3" ry="6" /></g></> },
  { id: "dioniso", god: "Hábito", name: "Días con registro", desc: "Días con comida registrada", unit: "días", th: [1, 7, 21, 60, 150], val: c => foodDays(c).filter(d => d.eaten.length > 0 || d.extras.length > 0).length, icon: <><g fill="#fff"><circle cx="16" cy="18" r="5" /><circle cx="26" cy="18" r="5" /><circle cx="35" cy="18" r="5" /><circle cx="21" cy="27" r="5" /><circle cx="31" cy="27" r="5" /><circle cx="26" cy="36" r="5" /></g><path d="M26 12q1-6 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /></> },
  { id: "artemisa", god: "Racha", name: "Días seguidos", desc: "Mayor racha de días seguidos", unit: "días", th: [2, 3, 5, 7, 14], val: maxConsecutive, icon: <><path d="M14 6Q38 24 14 42" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" /><path d="M14 6v36" stroke="#fff" strokeWidth="1.6" /><path d="M8 24h34" stroke="#fff" strokeWidth="2.6" /><path d="M42 24l-8-5v10z" fill="#fff" /><path d="M10 20l4 4-4 4" fill="none" stroke="#fff" strokeWidth="2" /></> },
  { id: "iris", god: "Balance", name: "Cuerpo completo", desc: "Grupos musculares distintos trabajados", unit: "grupos", th: [3, 6, 10, 14, 17], val: c => new Set(c.hist.flatMap(h => Object.entries(h.sets).filter(([, r]) => r.some(x => x.done)).map(([id]) => c.exs.find(e => e.id === id)?.tg || ""))).size, icon: <><path d="M4 38a20 20 0 0 1 40 0" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" /><path d="M11 38a13 13 0 0 1 26 0" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" opacity=".75" /><path d="M18 38a6 6 0 0 1 12 0" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" opacity=".5" /></> },
  { id: "hades", god: "Fin de semana", name: "Domingos en Moon", desc: "Entrenos en domingo", unit: "entrenos", th: [1, 4, 12, 30, 60], val: c => c.hist.filter(h => new Date(h.date).getDay() === 0).length, icon: <><path d="M10 22C10 11 16 5 24 5s14 6 14 17c0 5-2 7-5 9v8H15v-8c-3-2-5-4-5-9z" fill="#fff" /><circle cx="18" cy="22" r="4.4" fill={CUT} /><circle cx="30" cy="22" r="4.4" fill={CUT} /><path d="M22 30l2-4 2 4zM19 35v4M24 35v4M29 35v4" stroke={CUT} strokeWidth="2" /></> },
  { id: "hera", god: "Meta semanal", name: "Semanas completas", desc: "Semanas con tu meta completa", unit: "semanas", th: [1, 4, 12, 26, 52], val: weeksDone, icon: <><circle cx="24" cy="21" r="14" fill="#fff" /><path d="M24 21m-9 0a9 9 0 0 1 18 0a5 5 0 0 1-10 0a2 2 0 0 1 4 0" fill="none" stroke={CUT} strokeWidth="2.2" strokeLinecap="round" /><path d="M24 35v10M24 40q-8-2-10-8M24 41q7-2 10-8" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" /></> },
  { id: "eros", god: "Comunidad", name: "Contacto con Moon", desc: "Mensajes que enviaste al equipo", unit: "mensajes", th: [1, 10, 30, 80, 200], val: c => c.s.msgs.filter(m => m.from === "me").length, icon: P("M24 43C8 31 4 22 4 15 4 9 9 5 14 5c4 0 8 2 10 6 2-4 6-6 10-6 5 0 10 4 10 10 0 7-4 16-20 28z") },
  { id: "pan", god: "Ciclo Moon", name: "Meses entrenando", desc: "Meses desde tu primer entreno", unit: "meses", th: [1, 3, 6, 9, 12], val: c => c.hist.length ? Math.floor((Date.now() - Math.min(...c.hist.map(h => +new Date(h.date)))) / (30 * 864e5)) : 0, icon: <circle cx="24" cy="24" r="10" fill="#fff" /> },
  { id: "persefone", god: "Energía", name: "Días completos", desc: "Días con 3 comidas o más hechas", unit: "días", th: [1, 7, 21, 60, 150], val: c => foodDays(c).filter(d => d.eaten.length >= 3).length, icon: <><circle cx="24" cy="27" r="16" fill="#fff" /><path d="M16 11l3 6 5-5 5 5 3-6-4-3-4 3-4-3z" fill="#fff" /><g fill={CUT}><circle cx="18" cy="26" r="2" /><circle cx="25" cy="22" r="2" /><circle cx="30" cy="29" r="2" /><circle cx="22" cy="33" r="2" /></g></> },
  { id: "aquiles", god: "Potencia", name: "Sesión más fuerte", desc: "Más kilos movidos en un solo entreno", unit: "kg", th: [1000, 3000, 6000, 10000, 20000], val: c => Math.round(Math.max(0, ...c.hist.map(volume))), icon: <><circle cx="24" cy="24" r="19" fill="#fff" /><circle cx="24" cy="24" r="13" fill="none" stroke={CUT} strokeWidth="2.4" /><circle cx="24" cy="24" r="6" fill={CUT} /><path d="M24 5v8M24 35v8M5 24h8M35 24h8" stroke={CUT} strokeWidth="2.4" /></> },
];



/** Lealtad de Moon: fases de Luna por visitas (10 puntos por visita), check-in con código de recepción y premios del club.
 *  Las medallas de abajo usan sus iconos vectoriales; no dependen de imágenes externas. */
export { MOON_PHASES };
export const MOON_REWARDS = DEFAULT_MOON_REWARDS;

export function MoonLoyalty({
  userId,
  visits,
  rewards = DEFAULT_MOON_REWARDS,
  checkinCode,
  checkedInToday = false,
}: {
  userId: string;
  visits: number;
  rewards?: MoonReward[];
  checkinCode?: string;
  checkedInToday?: boolean;
}) {
  const { index: cur, phase, next, progressPct: prog, points } = getLunaPhase(visits);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  const submitCheckIn = async () => {
    if (busy) return;
    setErr(null);
    setOkMsg(null);
    setBusy(true);
    try {
      const res = await registerVisit(userId, code);
      if (!res.ok) {
        setErr(res.error || "No se pudo registrar tu visita.");
        return;
      }
      setCode("");
      setOkMsg(`Visita registrada (+${POINTS_PER_VISIT} puntos). Fase actual: ${res.lunaPhase}.`);
    } finally {
      setBusy(false);
    }
  };

  return <div className="card" style={{ borderRadius: 24, marginTop: 14 }}>
    <div style={{ marginBottom: 10 }}><span style={{ display: "inline-block", background: "#090909", borderRadius: 10, padding: "6px 10px" }}><img src={logoFases} alt="Fases de Luna" style={{ height: 14, display: "block" }} /></span></div>
    <div className="row"><b style={{ fontSize: 18 }}>Tu fase lunar</b><span className="sp" /><span className="tag">{points} puntos</span></div>
    <p className="muted" style={{ marginTop: 6, fontSize: 14 }}>{POINTS_PER_VISIT} puntos por visita. {phase.say}</p>
    <div style={{ fontSize: 15, marginTop: 10 }}>Fase actual: <b>{phase.n}</b> · {visits} visitas</div>
    <div className="achbar" style={{ marginTop: 8 }}><i style={{ width: prog + "%" }} /></div>
    <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{next ? `Te faltan ${next.min - visits} visitas para ${next.n}.` : "Fase máxima: Luna llena."}</div>
    <div className="row" style={{ gap: 6, marginTop: 12, flexWrap: "wrap" }}>{MOON_PHASES.map((p, i) => <span key={p.n} className={"chip" + (i === cur ? " on" : "")} style={{ fontSize: 12 }}>{p.n} · {p.min}</span>)}</div>
    <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
      <b style={{ display: "block", fontSize: 15, marginBottom: 8 }}>Check-in en recepción</b>
      {checkedInToday ? (
        <div style={{ fontSize: 13, color: "var(--lime)" }}>{okMsg || `Visita de hoy registrada (+${POINTS_PER_VISIT} puntos).`}</div>
      ) : (
        <>
          <div className="row" style={{ gap: 8 }}>
            <input
              className="input"
              style={{ flex: 1, padding: "10px 12px" }}
              placeholder="Código de recepción"
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={e => e.key === "Enter" && void submitCheckIn()}
            />
            <button className="btn sm" disabled={busy} onClick={() => void submitCheckIn()}>
              {busy ? "Validando..." : "Registrar visita"}
            </button>
          </div>
          {err && <div style={{ color: "var(--red)", fontSize: 12, marginTop: 6 }}>{err}</div>}
          {okMsg && <div style={{ color: "var(--lime)", fontSize: 12, marginTop: 6 }}>{okMsg}</div>}
          {!isFirebaseMode && (
            <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
              Modo demo: usa el código de prueba <b>{checkinCode || "MOON"}</b> (el código real lo define Moon).
            </div>
          )}
        </>
      )}
    </div>
    <b style={{ display: "block", marginTop: 18, fontSize: 16 }}>Premios Moon</b>
    {rewards.map(r => <div key={r.id || r.name} className="row" style={{ padding: "8px 0", fontSize: 14 }}><span className="sp">{r.name}</span><b style={{ color: points >= r.cost ? "var(--lime)" : "var(--mut)" }}>{r.cost} puntos</b></div>)}
    <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>Canje en recepción. Los beneficios con aliados se confirman con Moon.</p>
  </div>;
}

const tierOf = (a: Ach, v: number) => a.th.filter(t => v >= t).length;
// Unidad en singular cuando el valor es 1: "1 día", no "1 días".
const unitFor = (u: string, v: number) => (v === 1 ? (u === "meses" ? "mes" : u.endsWith("s") ? u.slice(0, -1) : u) : u);
export function Medal({ a, tier, size = 76 }: { a: Ach; i?: number; tier: number; size?: number }) {
  const t = tier > 0 ? TIERS[tier - 1] : null;
  const bg = t ? `radial-gradient(circle at 30% 22%, ${t.a}, ${t.b} 78%)` : "radial-gradient(circle at 30% 22%, #24201a, #0e0d0b 80%)";
  return <div className={"medal" + (t ? " on t" + tier : " off")} style={{ width: size, height: size, background: bg, boxShadow: t ? `0 6px 22px ${t.glow}, inset 0 2px 0 rgba(255,255,255,.55), inset 0 -4px 8px rgba(0,0,0,.25)` : "inset 0 0 0 1.5px rgba(222,194,143,.32), 0 4px 14px rgba(0,0,0,.35)" }}>
    <svg viewBox="0 0 48 48" width={size * .64} height={size * .64} style={{ opacity: t ? 1 : .45, filter: t ? "drop-shadow(0 2px 2px rgba(0,0,0,.35))" : "none", color: "#fff" }}>{a.icon}</svg>
    {t && <i className="shine" />}
    {tier === 5 && <i className="spark" />}
    {!t && <span className="lock"><Lock size={size * .17} /></span>}
  </div>;
}

export function AchievementsCard({ onOpen, total, max }: { onOpen: () => void; total: number; max: number }) {
  return <button className="achcard" onClick={onOpen}>
    <div className="row" style={{ gap: 6, justifyContent: "center", width: 112 }}>{[0, 6, 2].map((k, j) => <div key={k} style={{ marginTop: j === 1 ? 0 : 10 }}><Medal a={ACHS[k]} i={k} tier={[5, 3, 1][j]} size={j === 1 ? 52 : 40} /></div>)}</div>
    <div style={{ textAlign: "left" }}><b style={{ fontSize: 18 }}>Logros</b><div className="muted" style={{ fontSize: 13 }}>{total} de {max} niveles desbloqueados</div></div>
  </button>;
}

export default function Achievements({ s, userId, exs, goal, onBack }: { s: State; userId: string; exs: Ex[]; goal: number; onBack: () => void }) {
  const hist = s.history[userId] || [];
  const ctx: Ctx = { hist, s, userId, exs, goal };
  const rows = useMemo(() => ACHS.map((a, i) => { const v = a.val(ctx); const tier = tierOf(a, v); return { a, i, v, tier }; }), [hist.length, s.photos.length, s.foodLog, s.msgs.length, s.metrics]);
  const [open, setOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "on" | "off">("all");
  const total = rows.reduce((x, r) => x + r.tier, 0);
  const max = ACHS.length * 5;
  const lvl = Math.floor(total / 6) + 1;
  const list = rows.filter(r => filter === "all" || (filter === "on" ? r.tier > 0 : r.tier === 0));
  const cur = open !== null ? rows[open] : null;
  const next = cur && cur.tier < 5 ? cur.a.th[cur.tier] : null;
  const prev = cur && cur.tier > 0 ? cur.a.th[cur.tier - 1] : 0;
  return <div className="ach">
    <button className="backb" onClick={onBack}><ChevronLeft size={22} />Atrás</button>
    <h2 className="big">Logros</h2>
    <div className="achhero">
      <div className="lvl"><span>Nivel</span><b>{lvl}</b></div>
      <div style={{ flex: 1 }}><b style={{ fontSize: 18 }}>{total} / {max} niveles</b><div className="achbar"><i style={{ width: (total / max * 100) + "%" }} /></div><div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{rows.filter(r => r.tier > 0).length} de {ACHS.length} medallas desbloqueadas</div></div>
    </div>
    <MoonLoyalty
      userId={userId}
      visits={(s.visits[userId] || []).length}
      rewards={s.rewards}
      checkinCode={s.checkinCode}
      checkedInToday={(s.visits[userId] || []).some(v => v.dateKey === dayKey(new Date()))}
    />
    <div className="row" style={{ gap: 8, margin: "14px 0" }}>{([["all", "Todas"], ["on", "Ganadas"], ["off", "Por ganar"]] as const).map(([k, l]) => <button key={k} className={"chip" + (filter === k ? " on" : "")} onClick={() => setFilter(k)}>{l}</button>)}</div>
    <div className="achgrid">{list.map(r => <button key={r.a.id} className="achitem" onClick={() => setOpen(r.i)}>
      <Medal a={r.a} i={r.i} tier={r.tier} />
      <b>{r.a.name}</b>
      <span className="tn" style={{ color: r.tier ? TIERS[r.tier - 1].a : "var(--mut)" }}>{r.tier ? TIERS[r.tier - 1].n : "Bloqueado"}</span>
      <div className="mini"><i style={{ width: Math.min(100, ((r.v - (r.tier ? r.a.th[r.tier - 1] : 0)) / ((r.tier < 5 ? r.a.th[r.tier] : r.a.th[4]) - (r.tier ? r.a.th[r.tier - 1] : 0)) || 0) * 100) + "%", background: r.tier ? TIERS[r.tier - 1].a : "rgba(222,194,143,.5)" }} /></div>
    </button>)}</div>
    {cur && <div className="modal" onClick={() => setOpen(null)}><div className="card achmodal" onClick={e => e.stopPropagation()}>
      <button className="x" onClick={() => setOpen(null)} aria-label="cerrar"><X size={20} /></button>
      <div style={{ display: "grid", placeItems: "center", margin: "6px 0 14px" }}><div className="big-medal"><Medal a={cur.a} i={cur.i} tier={cur.tier} size={132} /></div></div>
      <div className="muted" style={{ textAlign: "center", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase" }}>{cur.a.god}</div>
      <h2 style={{ textAlign: "center", margin: "2px 0 4px" }}>{cur.a.name}</h2>
      <p className="muted" style={{ textAlign: "center", fontSize: 14 }}>{cur.a.desc}</p>
      <div className="steps">{cur.a.th.map((t, k) => <div key={k} className={k < cur.tier ? "done" : ""}><i style={k < cur.tier ? { background: `linear-gradient(${TIERS[k].a},${TIERS[k].b})`, boxShadow: `0 0 10px ${TIERS[k].glow}` } : undefined} /><b>{TIERS[k].n}</b><span>{t.toLocaleString("es-MX")}</span></div>)}</div>
      <div className="achbar" style={{ marginTop: 12 }}><i style={{ width: (next ? Math.min(100, (cur.v - prev) / (next - prev) * 100) : 100) + "%" }} /></div>
      <div style={{ textAlign: "center", marginTop: 8, fontSize: 14 }}>{next ? <>Llevas <b>{cur.v.toLocaleString("es-MX")}</b> {unitFor(cur.a.unit, cur.v)}. Te faltan <b>{(next - cur.v).toLocaleString("es-MX")}</b> para {TIERS[cur.tier].n}.</> : <>Nivel máximo: <b>{cur.v.toLocaleString("es-MX")}</b> {unitFor(cur.a.unit, cur.v)}. Eres Diamante.</>}</div>
    </div></div>}
  </div>;
}

/** Celebración rara: solo cuando subes de nivel en una medalla (hito grande). Nunca en el primer arranque. */
export function useAchCelebration(s: State, userId: string, exs: Ex[], goal: number) {
  const key = "moon-ach-seen-" + userId;
  const ctx: Ctx = { hist: s.history[userId] || [], s, userId, exs, goal };
  const now: Record<string, number> = {}; ACHS.forEach(a => { now[a.id] = tierOf(a, a.val(ctx)); });
  const sig = JSON.stringify(now);
  const [show, setShow] = useState<{ i: number; tier: number } | null>(null);
  useEffect(() => {
    if (!exs.length) return;
    const raw = localStorage.getItem(key);
    if (!raw) { localStorage.setItem(key, sig); return; }
    const seen = JSON.parse(raw) as Record<string, number>;
    let best: { i: number; tier: number } | null = null;
    ACHS.forEach((a, i) => { if ((now[a.id] || 0) > (seen[a.id] || 0) && (!best || now[a.id] > best.tier)) best = { i, tier: now[a.id] }; });
    if (best) setShow(best); else if (sig !== raw) localStorage.setItem(key, sig);
  }, [sig, exs.length]);
  const close = () => { localStorage.setItem(key, sig); setShow(null); };
  if (!show) return null;
  const a = ACHS[show.i]; const t = TIERS[show.tier - 1];
  return <div className="modal" onClick={close}><div className="card achmodal" style={{ textAlign: "center" }} onClick={e => e.stopPropagation()}>
    <div className="muted" style={{ fontSize: 12, letterSpacing: ".14em", textTransform: "uppercase" }}>Nuevo nivel</div>
    <div style={{ display: "grid", placeItems: "center", margin: "12px 0" }}><div className="big-medal"><Medal a={a} i={show.i} tier={show.tier} size={140} /></div></div>
    <h2 style={{ margin: "0 0 4px" }}>{a.name}</h2>
    <p style={{ color: t.a, fontWeight: 700, margin: "0 0 6px" }}>{t.n}</p>
    <p className="muted" style={{ fontSize: 14 }}>{a.desc}: {a.val(ctx).toLocaleString("es-MX")} {unitFor(a.unit, a.val(ctx))}</p>
    <button className="btn lg block" style={{ marginTop: 14 }} onClick={close}>Genial</button>
  </div></div>;
}

export function achTotals(s: State, userId: string, exs: Ex[], goal: number) {
  const ctx: Ctx = { hist: s.history[userId] || [], s, userId, exs, goal };
  return { total: ACHS.reduce((x, a) => x + tierOf(a, a.val(ctx)), 0), max: ACHS.length * 5 };
}
