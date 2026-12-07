import { useState } from "react";
import { Moon, ArrowUpRight } from "lucide-react";
import type { Ex, State, Nutrition } from "./store";
import { getLunaPhase } from "./services/moonSchema";
import { mondayOf } from "./util";
import lunaReal from "../img/luna-real.jpg";

const ymd = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const rd = (k: string, d: number) => { const v = parseFloat(localStorage.getItem(k) || ""); return Number.isFinite(v) ? v : d; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Resumen editorial Moon: telemetría en retícula hairline + tarjeta de Fase Lunar con luna real. */
export default function Resumen({ s, userId, exs: _exs, goal: _goal, onAch }: { s: State; userId: string; exs: Ex[]; goal: number; onAch: () => void }) {
  const hist = s.history[userId] || [];
  const today = new Date().toDateString();
  const todays = hist.filter(h => new Date(h.date).toDateString() === today);
  const stepKey = "moon-steps-" + ymd();
  const [steps, setSteps] = useState(() => rd(stepKey, 0));
  const [kgoal, setKgoal] = useState(() => rd("moon-move-goal", 320));
  const [edit, setEdit] = useState(false);
  const burned = Math.round(todays.reduce((a, h) => a + h.minutes * 6, 0) + steps * 0.04);
  const pct = Math.min(100, Math.round((burned / Math.max(1, kgoal)) * 100));
  const km = Math.round(steps * 0.00075 * 100) / 100;
  const last = hist[0];
  const luna = getLunaPhase((s.visits[userId] || []).length);
  const save = (v: number) => { setSteps(v); localStorage.setItem(stepKey, String(v)); };
  const wk = hist.filter(h => new Date(h.date) >= mondayOf(new Date())).length;

  return (
    <section aria-label="Resumen de actividad y fase lunar">
      <div className="mn-telemetry">
        <div className="mn-tel-head">
          <span className="mn-mono mn-tag-mono">01 / Telemetría</span>
          <span className="mn-mono" style={{ fontSize: 10, color: "rgba(242,237,228,.55)" }}>
            {cap(new Date().toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" }))}
          </span>
        </div>
        <div className="mn-tel-grid">
          <div className="mn-tel-cell">
            <small className="mn-mono">Mover</small>
            <div className="mn-tel-val gold">{burned}</div>
            <div className="mn-tel-sub">de {kgoal} kcal</div>
            <div className="mn-tel-bar"><i style={{ width: `${pct}%` }} /></div>
          </div>
          <div className="mn-tel-cell">
            <small className="mn-mono">Pasos</small>
            <div className="mn-tel-val champ">{steps.toLocaleString()}</div>
            <div className="mn-tel-sub">{km.toFixed(2)} km hoy</div>
          </div>
          <div className="mn-tel-cell">
            <small className="mn-mono">Sesiones</small>
            <div className="mn-tel-val">{hist.length}</div>
            <div className="mn-tel-sub">{wk} esta sem · {last ? `${last.minutes}m` : "—"}</div>
          </div>
        </div>
        <div className="mn-tel-foot">
          {edit ? (
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              Pasos hoy
              <input
                inputMode="numeric"
                autoFocus
                defaultValue={steps || ""}
                onBlur={e => { save(Math.max(0, parseInt(e.target.value) || 0)); setEdit(false); }}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              />
            </label>
          ) : (
            <button onClick={() => setEdit(true)}>+ Anotar pasos</button>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            Meta
            <input
              inputMode="numeric"
              value={kgoal}
              onChange={e => { const v = Math.max(50, parseInt(e.target.value) || 0); setKgoal(v); localStorage.setItem("moon-move-goal", String(v)); }}
            />
            kcal
          </label>
        </div>
      </div>

      <button className="mn-luna-card" onClick={onAch}>
        <img className="mn-luna-bg" src={lunaReal} alt="" aria-hidden="true" />
        <div className="mn-luna-body">
          <div className="mn-mono mn-tag-mono" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Moon size={12} color="#e8a33d" fill="#e8a33d" />
            <span>Fase lunar · 0{luna.index + 1}/05</span>
          </div>
          <div className="mn-luna-title mn-serif">
            <em>{luna.phase.n}</em>
          </div>
          <div className="mn-luna-meta">
            <span className="mn-luna-pts">{luna.points} pts</span>
            <span>· {luna.visits} visitas</span>
          </div>
        </div>
        <span className="mn-luna-cta mn-mono">
          Check-in <ArrowUpRight size={13} />
        </span>
      </button>
    </section>
  );
}

/** Resumen de nutrición con la paleta arquitectónica de Moon. */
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
