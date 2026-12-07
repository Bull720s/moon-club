import { useRef, useState } from "react";
import { Camera, Droplets, Minus, Plus, Sparkles } from "lucide-react";
import type { FoodDay, Nutrition, State } from "./store";
import { dayKey } from "./util";

type Tot = { kcal: number; p: number; c: number; f: number };

function Ring({ pct, color, label, val, goal, unit }: { pct: number; color: string; label: string; val: number; goal: number; unit: string }) {
  const r = 26, c = 2 * Math.PI * r, p = Math.min(1, Math.max(0, pct));
  return <div className="ringbox">
    <svg viewBox="0 0 64 64" width="72" height="72"><circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" /><circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 32 32)" style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)", filter: `drop-shadow(0 0 4px ${color})` }} /><text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">{Math.round(p * 100)}%</text></svg>
    <b>{label}</b><span>{Math.round(val)}/{goal} {unit}</span>
  </div>;
}

/** Anillos de calorías y macros del día. */
export function MacroRings({ tot, diet }: { tot: Tot; diet: Nutrition }) {
  return <div className="rings">
    <Ring pct={tot.kcal / diet.kcal} color="#e8a33d" label="Calorías" val={tot.kcal} goal={diet.kcal} unit="kcal" />
    <Ring pct={tot.p / diet.prot} color="#f5efe5" label="Proteína" val={tot.p} goal={diet.prot} unit="g" />
    <Ring pct={tot.c / diet.carbs} color="#dec28f" label="Carbs" val={tot.c} goal={diet.carbs} unit="g" />
    <Ring pct={tot.f / diet.fat} color="#b97f22" label="Grasas" val={tot.f} goal={diet.fat} unit="g" />
  </div>;
}

/** Contador de agua: vasos de 250 ml, meta de 8. */
export function WaterCard({ fd, setFd, note }: { fd: FoodDay; setFd: (n: FoodDay) => void; note?: string }) {
  const lit = parseFloat((note || "").replace(",", ".").match(/([\d.]+)\s*l/i)?.[1] || "2"); const goal = Math.max(4, Math.round(lit * 4)), n = fd.water || 0;
  return <div className="card" style={{ margin: "12px 0", borderRadius: 24 }}>
    <div className="row"><Droplets size={20} color="#dec28f" /><b className="sp" style={{ marginLeft: 8 }}>Hidratación</b><b>{(n * 0.25).toFixed(2).replace(/\.?0+$/, "")} / {goal * 0.25} L</b></div>
    <div className="glasses">{Array.from({ length: goal }, (_, k) => <button key={k} className={k < n ? "on" : ""} onClick={() => setFd({ ...fd, water: k + 1 === n ? k : k + 1 })} aria-label={`vaso ${k + 1}`}><i /></button>)}</div>
    <div className="row" style={{ gap: 8, marginTop: 8 }}><button className="chip" onClick={() => setFd({ ...fd, water: Math.max(0, n - 1) })}><Minus size={14} /></button><button className="chip on" onClick={() => setFd({ ...fd, water: n + 1 })}><Plus size={14} /> Vaso (250 ml)</button><span className="muted sp" style={{ textAlign: "right", fontSize: 12 }}>Meta: {goal} vasos</span></div>
  </div>;
}

/** Historial de los últimos 7 días. */
export function HistoryCard({ s, userId, diet }: { s: State; userId: string; diet: Nutrition }) {
  const log = s.foodLog[userId] || {};
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return d; });
  const kcalOf = (fd?: FoodDay) => { if (!fd) return 0; let t = 0; diet.meals.forEach(m => (m.recipes || []).forEach(r => { if (fd.eaten.includes(m.name + "|" + r.name)) t += r.kcal; })); fd.extras.forEach(e => (t += e.kcal)); return t; };
  const vals = days.map(d => kcalOf(log[dayKey(d)]));
  const max = Math.max(diet.kcal, ...vals);
  return <div className="card" style={{ margin: "12px 0", borderRadius: 24 }}>
    <b>Últimos 7 días</b>
    <div className="hist7">{days.map((d, i) => <div key={i}><div className="col"><i style={{ height: Math.max(3, (vals[i] / max) * 100) + "%", background: vals[i] >= diet.kcal * .9 ? "#e8a33d" : vals[i] > 0 ? "rgba(222,194,143,.45)" : "rgba(255,255,255,.12)" }} /></div><span>{["D", "L", "M", "M", "J", "V", "S"][d.getDay()]}</span><small>{vals[i] ? Math.round(vals[i]) : "-"}</small></div>)}</div>
    <div className="muted" style={{ fontSize: 12 }}>Dorado: llegaste a tu meta de {diet.kcal} kcal. Crema tenue: por debajo.</div>
  </div>;
}

type Est = { name: string; kcal: number; p: number; c: number; f: number; demo?: boolean };
const KEY = "moon-gemini-key";

async function estimate(file: File): Promise<Est> {
  const key = localStorage.getItem(KEY);
  if (!key) { await new Promise(r => setTimeout(r, 900)); return { name: "Plato de ejemplo (sin llave de IA)", kcal: 520, p: 32, c: 55, f: 18, demo: true }; }
  const b64: string = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(file); });
  const body = { contents: [{ parts: [{ text: 'Eres nutriólogo. Mira la foto de comida y estima el plato completo. Responde SOLO JSON: {"name":"nombre corto en español","kcal":numero,"p":gramos_proteina,"c":gramos_carbos,"f":gramos_grasa}' }, { inline_data: { mime_type: file.type || "image/jpeg", data: b64 } }] }], generationConfig: { responseMimeType: "application/json" } };
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(key), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("La IA respondió " + r.status);
  const j = await r.json(); const t = j.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const o = JSON.parse(t); return { name: String(o.name || "Plato"), kcal: +o.kcal || 0, p: +o.p || 0, c: +o.c || 0, f: +o.f || 0 };
}

/** Foto del plato con estimación por IA (Gemini). Sin llave guardada, muestra una estimación de ejemplo claramente marcada. */
export function PhotoAI({ onAdd }: { onAdd: (e: Est) => void }) {
  const inp = useRef<HTMLInputElement>(null);
  const [img, setImg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [est, setEst] = useState<Est | null>(null);
  const [err, setErr] = useState("");
  const [cfg, setCfg] = useState(false);
  const [key, setKey] = useState(localStorage.getItem(KEY) || "");
  const pick = async (f?: File) => {
    if (!f) return; setErr(""); setEst(null); setImg(URL.createObjectURL(f)); setBusy(true);
    try { setEst(await estimate(f)); } catch (e) { setErr(String((e as Error).message || e)); }
    setBusy(false);
  };
  return <div className="card photoai" style={{ margin: "12px 0", borderRadius: 24 }}>
    <div className="row"><Sparkles size={20} color="#e8a33d" /><b className="sp" style={{ marginLeft: 8 }}>Foto del plato</b><button className="muted" onClick={() => setCfg(!cfg)} style={{ fontSize: 12 }}>{localStorage.getItem(KEY) ? "IA activa" : "Activar IA"}</button></div>
    <p className="muted" style={{ fontSize: 13, margin: "4px 0 10px" }}>Toma una foto y la IA estima calorías y macros. Tú decides si lo agregas.</p>
    {cfg && <div style={{ marginBottom: 10 }}><input className="input" placeholder="Llave de Gemini (se guarda solo en este celular)" value={key} onChange={e => setKey(e.target.value)} /><button className="btn lg block" style={{ marginTop: 6 }} onClick={() => { key.trim() ? localStorage.setItem(KEY, key.trim()) : localStorage.removeItem(KEY); setCfg(false); }}>Guardar llave</button></div>}
    <input ref={inp} type="file" accept="image/*" capture="environment" hidden onChange={e => pick(e.target.files?.[0])} />
    {!img && <button className="btn lg block" onClick={() => inp.current?.click()}><Camera size={18} /> Tomar o elegir foto</button>}
    {img && <img src={img} style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 18 }} />}
    {busy && <div className="muted" style={{ marginTop: 10 }}>Analizando tu plato...</div>}
    {err && <div style={{ marginTop: 10, color: "#ef4b6c", fontSize: 13 }}>{err}. Revisa tu llave o intenta de nuevo.</div>}
    {est && <div style={{ marginTop: 10 }}>
      <b style={{ fontSize: 17 }}>{est.name}</b>
      <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 6, margin: "8px 0" }}>{[[est.kcal, "kcal"], [est.p, "Prot g"], [est.c, "Carbs g"], [est.f, "Gras g"]].map(([a, b]) => <div key={b} className="stat"><b style={{ fontSize: 16 }}>{a}</b><span>{b}</span></div>)}</div>
      {est.demo && <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Es una estimación de ejemplo. Activa la IA con tu llave para que analice tu foto de verdad.</div>}
      <div className="row" style={{ gap: 8 }}><button className="btn lg" style={{ flex: 1 }} onClick={() => { onAdd(est); setImg(null); setEst(null); }}>Agregar a mi día</button><button className="chip" onClick={() => { setImg(null); setEst(null); }}>Descartar</button></div>
    </div>}
  </div>;
}
