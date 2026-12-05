import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Ex, Sess } from "./store";
import { MUSCLES } from "./store";
import { nameEs } from "./entrenoData";
import { mondayOf, num, volume } from "./util";
import Heat from "./Heat";

const done = (s: Sess) => Object.values(s.sets).flat().filter(r => r.done);
const mus = (id: string, exs: Ex[]) => exs.find(e => e.id === id)?.tg || "";
// Solo la primera letra en mayúscula: "Diciembre de 2026", no "Diciembre De 2026"
// (text-transform: capitalize ponía en mayúscula también el "de").
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Gráfica semanal de duración, volumen o repeticiones (8 semanas). */
export function WeeklyChart({ hist }: { hist: Sess[] }) {
  const [k, setK] = useState<"min" | "vol" | "reps">("min");
  const mon = mondayOf(new Date());
  const weeks = Array.from({ length: 8 }, (_, i) => { const a = new Date(mon); a.setDate(a.getDate() - (7 - i) * 7 + 7); const b = new Date(a); b.setDate(b.getDate() + 7); const ss = hist.filter(h => new Date(h.date) >= a && new Date(h.date) < b);
    return { a, v: k === "min" ? ss.reduce((x, h) => x + h.minutes, 0) : k === "vol" ? Math.round(ss.reduce((x, h) => x + volume(h), 0)) : ss.reduce((x, h) => x + done(h).reduce((y, r) => y + num(r.r), 0), 0) }; });
  const mx = Math.max(1, ...weeks.map(w => w.v)); const unit = k === "min" ? "min" : k === "vol" ? "kg" : "reps";
  return <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}>
    <div className="chips" style={{ marginBottom: 8 }}>{([["min", "Duración"], ["vol", "Volumen"], ["reps", "Reps"]] as const).map(([a, l]) => <button key={a} className={"chip" + (k === a ? " on" : "")} onClick={() => setK(a)}>{l}</button>)}</div>
    <div className="wbars">{weeks.map((w, i) => <div key={i}><small>{w.v ? w.v.toLocaleString() : ""}</small><i style={{ height: Math.max(3, (w.v / mx) * 100) + "%" }} /><span>{w.a.getDate()}/{w.a.getMonth() + 1}</span></div>)}</div>
    <p className="muted" style={{ fontSize: 12 }}>Total por semana en {unit}.</p>
  </div>;
}

/** Calendario del mes con los días entrenados. */
export function MonthCal({ hist }: { hist: Sess[] }) {
  const [off, setOff] = useState(0);
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off);
  const y = base.getFullYear(), m = base.getMonth(); const first = (new Date(y, m, 1).getDay() + 6) % 7; const n = new Date(y, m + 1, 0).getDate();
  const days = new Set(hist.filter(h => { const d = new Date(h.date); return d.getFullYear() === y && d.getMonth() === m; }).map(h => new Date(h.date).getDate()));
  const today = new Date();
  return <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}>
    <div className="row"><button className="gbtn" onClick={() => setOff(off - 1)} aria-label="Mes anterior"><ChevronLeft size={20} /></button><b className="sp" style={{ textAlign: "center" }}>{cap(base.toLocaleDateString("es-MX", { month: "long", year: "numeric" }))}</b><button className="gbtn" onClick={() => setOff(off + 1)} disabled={off >= 0} aria-label="Mes siguiente"><ChevronRight size={20} /></button></div>
    <div className="mcal">{["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <small key={i}>{d}</small>)}{Array.from({ length: first }, (_, i) => <span key={"e" + i} />)}{Array.from({ length: n }, (_, i) => { const d = i + 1; const t = off === 0 && d === today.getDate(); return <span key={d} className={(days.has(d) ? "on " : "") + (t ? "today" : "")}>{d}</span>; })}</div>
    <p className="muted" style={{ fontSize: 12 }}>{`${days.size} días entrenados este mes.`}</p>
  </div>;
}

/** Estadísticas: mapa corporal de los últimos 7 días, distribución muscular, ejercicios principales e informe mensual. */
export function Insights({ hist, exs }: { hist: Sess[]; exs: Ex[] }) {
  const dist = useMemo(() => { const c: Record<string, number> = {}; const since = Date.now() - 30 * 864e5; hist.filter(h => +new Date(h.date) >= since).forEach(h => Object.entries(h.sets).forEach(([id, rows]) => { const m = mus(id, exs); if (m) c[m] = (c[m] || 0) + rows.filter(r => r.done).length; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); }, [hist, exs]);
  const top = useMemo(() => { const c: Record<string, number> = {}; hist.forEach(h => Object.entries(h.sets).forEach(([id, rows]) => { const n = rows.filter(r => r.done).length; if (n) c[id] = (c[id] || 0) + n; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6); }, [hist]);
  const now = new Date(); const ms = hist.filter(h => { const d = new Date(h.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  const mvol = Math.round(ms.reduce((a, h) => a + volume(h), 0)), mmin = ms.reduce((a, h) => a + h.minutes, 0), msets = ms.reduce((a, h) => a + done(h).length, 0);
  const dmax = Math.max(1, ...dist.map(d => d[1]));
  return <div>
    <Heat hist={hist} exs={exs} />
    <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}><b>Distribución muscular · 30 días</b>
      {dist.length === 0 && <p className="muted">Aún no hay series registradas.</p>}
      {dist.map(([m, n]) => <div key={m} className="dist"><span>{MUSCLES[m] || m}</span><div><i style={{ width: (n / dmax) * 100 + "%" }} /></div><b>{n}</b></div>)}</div>
    <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}><b>Ejercicios principales</b>
      {top.map(([id, n], i) => <div key={id} className="row" style={{ padding: "7px 0" }}><span className="muted" style={{ width: 22 }}>{i + 1}</span><span className="sp">{nameEs(id, exs.find(e => e.id === id)?.n || id)}</span><b>{n} series</b></div>)}
      {top.length === 0 && <p className="muted">Entrena para ver tu lista.</p>}</div>
    <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}><b>Informe de {cap(now.toLocaleDateString("es-MX", { month: "long" }))}</b>
      <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginTop: 10 }}>{[[ms.length, "entrenos"], [msets, "series"], [mvol.toLocaleString(), "kg"], [Math.round(mmin / 60 * 10) / 10, "horas"]].map(([a, b]) => <div key={String(b)} className="stat"><b style={{ fontSize: 17 }}>{a}</b><span>{b}</span></div>)}</div></div>
  </div>;
}
