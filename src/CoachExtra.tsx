import { useState } from "react";
import { useStore, set, uid, money, MUSCLES, BODY, EQUIP, syncNutrition, type Nutrition } from "./store";
import { volume } from "./util";

const PRESETS: Record<string, [number, number, number]> = { Personalizada: [30, 45, 25], "Definición": [35, 40, 25], "Mantenimiento": [30, 45, 25], "Volumen": [25, 55, 20], "Alta en proteína": [40, 35, 25] };
const KCAL_KG: Record<string, number> = { Personalizada: 33, "Definición": 28, "Mantenimiento": 33, "Volumen": 40, "Alta en proteína": 33 };

/** Distribución de macronutrientes con asignación a un cliente (como en el portal de Feast Fit). */
export function Planner() {
  const s = useStore();
  const [peso, setPeso] = useState(80); const [pre, setPre] = useState("Personalizada");
  const [kcal, setKcal] = useState(2800);
  const [pc, setPc] = useState<[number, number, number]>([30, 45, 25]);
  const [cid, setCid] = useState(s.clients[0]?.id || ""); const [from, setFrom] = useState(new Date().toISOString().slice(0, 10));
  const [to, setTo] = useState(new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)); const [msg, setMsg] = useState("");
  const g = [Math.round((kcal * pc[0]) / 100 / 4), Math.round((kcal * pc[1]) / 100 / 4), Math.round((kcal * pc[2]) / 100 / 9)];
  const setPct = (i: number, v: number) => { const n = [...pc] as [number, number, number]; n[i] = v; const rest = 100 - v; const o = [0, 1, 2].filter(x => x !== i); const sum = pc[o[0]] + pc[o[1]] || 1; n[o[0]] = Math.round((pc[o[0]] / sum) * rest); n[o[1]] = rest - n[o[0]]; setPc(n); setPre("Personalizada"); };
  const apply = (p: string) => { setPre(p); setPc(PRESETS[p]); };
  const suggest = () => { setKcal(Math.round((peso * KCAL_KG[pre]) / 10) * 10); };
  const save = () => {
    const base = s.diets[cid] || s.nutrition;
    const d: Nutrition = { ...base, kcal, prot: g[0], carbs: g[1], fat: g[2] };
    const validity = { from: new Date(from).toISOString(), to: new Date(to).toISOString() };
    set(st => ({ diets: { ...st.diets, [cid]: d }, plan: { ...st.plan, [cid]: validity } }));
    syncNutrition(cid, d, validity);
    setMsg("Plan guardado y asignado a " + (s.clients.find(c => c.id === cid)?.name || ""));
  };
  const deg = [pc[0] * 3.6, (pc[0] + pc[1]) * 3.6];
  const cols = ["#ef4b6c", "#4b8bef", "#f2b632"];
  return <div className="card" style={{ marginBottom: 18 }}>
    <h2 style={{ marginBottom: 4 }}>Distribución de macronutrientes</h2><p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>Calcula la sugerencia y asigna el plan a un cliente.</p>
    <div className="row" style={{ flexWrap: "wrap", alignItems: "flex-start", gap: 24 }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <div className="row" style={{ marginBottom: 12 }}><label className="sp">Peso del cliente<div className="row"><input className="input" type="number" value={peso} onChange={e => setPeso(+e.target.value)} /> kg</div></label>
          <label className="sp">Pre-ajustes<select className="input" value={pre} onChange={e => apply(e.target.value)}>{Object.keys(PRESETS).map(p => <option key={p}>{p}</option>)}</select></label></div>
        <button className="btn sm ghost" onClick={suggest}>Calcular sugerencia</button>
        <label style={{ display: "block", marginTop: 12 }}>Calorías<input className="input" type="number" value={kcal} onChange={e => setKcal(+e.target.value)} /></label>
        {["Proteínas", "Carbohidratos", "Lípidos"].map((n, i) => <div key={n} style={{ marginTop: 12 }}><div className="row"><span style={{ color: cols[i], fontWeight: 700 }}>{n}</span><span className="sp" /><b>{pc[i]}%</b><span className="muted">· {g[i]} g</span></div><input type="range" min={5} max={80} value={pc[i]} onChange={e => setPct(i, +e.target.value)} style={{ width: "100%", accentColor: cols[i] }} /></div>)}
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 170, height: 170, borderRadius: "50%", background: `conic-gradient(${cols[0]} 0 ${deg[0]}deg, ${cols[1]} ${deg[0]}deg ${deg[1]}deg, ${cols[2]} ${deg[1]}deg 360deg)`, display: "grid", placeItems: "center", margin: "0 auto" }}><div style={{ width: 118, height: 118, borderRadius: "50%", background: "var(--card)", display: "grid", placeItems: "center" }}><div><b style={{ fontSize: 24 }}>{kcal.toLocaleString()}</b><div className="muted" style={{ fontSize: 12 }}>kcal</div></div></div></div>
        <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>P {g[0]} g · C {g[1]} g · G {g[2]} g</div></div>
    </div>
    <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "16px 0" }} />
    <b>Guardar y asignar</b>
    <div className="row" style={{ flexWrap: "wrap", marginTop: 8 }}>
      <select className="input" style={{ maxWidth: 220 }} value={cid} onChange={e => setCid(e.target.value)}>{s.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <label className="muted" style={{ fontSize: 12 }}>Vigencia del plan</label>
      <input className="input" style={{ maxWidth: 150 }} type="date" value={from} onChange={e => setFrom(e.target.value)} /><input className="input" style={{ maxWidth: 150 }} type="date" value={to} onChange={e => setTo(e.target.value)} />
      <button className="btn sm" onClick={save}>Guardar y asignar</button></div>
    {msg && <div style={{ color: "var(--lime-d)", fontSize: 13, marginTop: 8 }}>{msg}</div>}
  </div>;
}

/** Actividad: lo que hacen los clientes, como la pestaña "Actividad" del portal. */
export function Activity() {
  const s = useStore();
  const [tab, setTab] = useState<"pasada" | "comunidad" | "prospectos">("pasada");
  const sess = Object.entries(s.history).flatMap(([uidd, list]) => list.map(h => ({ h, user: s.users.find(u => u.id === uidd) }))).sort((a, b) => +new Date(b.h.date) - +new Date(a.h.date)).slice(0, 15);
  const day = (iso: string) => { const d = Math.floor((Date.now() - +new Date(iso)) / 864e5); return d <= 0 ? "Hoy" : d === 1 ? "Ayer" : new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "long" }); };
  return <div><h1>Actividad</h1>
    <div className="chips" style={{ margin: "12px 0" }}>{([["pasada", "Entrenos"], ["comunidad", "Comunidad"], ["prospectos", "Prospectos"]] as const).map(([k, l]) => <button key={k} className={"chip" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}</button>)}</div>
    <div className="card">
      {tab === "pasada" && sess.map(({ h, user }) => <div key={h.id} className="item"><span className="ico">{(user?.name || "?")[0]}</span><div className="sp"><b>{user?.name}</b> terminó <b>{h.name}</b><div className="muted" style={{ fontSize: 12 }}>{day(h.date)} · {h.minutes} min · {Math.round(volume(h)).toLocaleString()} kg</div></div></div>)}
      {tab === "comunidad" && s.posts.map(p => <div key={p.id} className="item"><span className="ico">{p.who[0]}</span><div className="sp"><b>{p.who}</b> publicó: {p.text.slice(0, 80)}<div className="muted" style={{ fontSize: 12 }}>{day(p.ts)} · {p.likes} me gusta · {(p.comments || []).length} comentarios</div></div></div>)}
      {tab === "prospectos" && s.leads.map(l => <div key={l.id} className="item"><span className="ico">{l.name[0]}</span><div className="sp"><b>{l.name}</b> dejó sus datos<div className="muted" style={{ fontSize: 12 }}>{day(l.ts)} · {l.goal}</div></div></div>)}
    </div></div>;
}

/** Portal de ayuda e ideas: proponer, votar y reportar errores. */
export function Ideas() {
  const s = useStore(); const [txt, setTxt] = useState(""); const [kind, setKind] = useState<"idea" | "error">("idea");
  return <div><h1>Ayuda e ideas</h1><p className="muted" style={{ marginBottom: 14 }}>Propón ideas, vota las que más te importan y reporta errores.</p>
    <div className="card row" style={{ flexWrap: "wrap", maxWidth: 640 }}><select className="input" style={{ maxWidth: 130 }} value={kind} onChange={e => setKind(e.target.value as "idea" | "error")}><option value="idea">Idea</option><option value="error">Error</option></select>
      <input className="input sp" placeholder="Cuéntanos" value={txt} onChange={e => setTxt(e.target.value)} /><button className="btn sm" onClick={() => { if (!txt.trim()) return; set(st => ({ ideas: [{ id: uid(), text: txt, votes: 1, kind, status: "abierta" }, ...st.ideas] })); setTxt(""); }}>Enviar</button></div>
    <div className="card" style={{ marginTop: 14, maxWidth: 640 }}>{[...s.ideas].sort((a, b) => b.votes - a.votes).map(i => <div key={i.id} className="item"><button className="chip" onClick={() => set(st => ({ ideas: st.ideas.map(x => (x.id === i.id ? { ...x, votes: x.votes + 1 } : x)) }))}>▲ {i.votes}</button><div className="sp"><b>{i.text}</b><div className="muted" style={{ fontSize: 12 }}>{i.kind === "idea" ? "Idea" : "Error"}</div></div><span className={"tag" + (i.status === "abierta" ? "" : " r")} style={i.status === "resuelta" ? { background: "var(--lime-soft)", color: "inherit" } : {}}>{i.status}</span></div>)}</div></div>;
}

/** Formulario de ejercicio propio: zona, músculo, equipo e instrucciones numeradas. */
export function NewExercise({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ n: "", bp: "upper legs", tg: "quadriceps", sec: [] as string[], eq: "body only", steps: "" });
  const save = () => {
    if (!f.n.trim()) return;
    set(st => ({ customEx: [{ id: "c-" + uid(), n: f.n.trim(), bp: f.bp, tg: f.tg, sec: f.sec, eq: f.eq, es: f.steps.split("\n").map(x => x.trim()).filter(Boolean), en: [], imgs: [] }, ...st.customEx] }));
    onClose();
  };
  return <div className="modal" onClick={onClose}><div className="card grid" onClick={e => e.stopPropagation()}>
    <h2>Crear ejercicio</h2>
    <input className="input" placeholder="Nombre del ejercicio" value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
    <label>Zona del cuerpo<select className="input" value={f.bp} onChange={e => setF({ ...f, bp: e.target.value })}>{Object.entries(BODY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    <label>Músculo principal<select className="input" value={f.tg} onChange={e => setF({ ...f, tg: e.target.value })}>{Object.entries(MUSCLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    <label>Músculos que asisten<select className="input" multiple size={4} value={f.sec} onChange={e => setF({ ...f, sec: [...e.target.selectedOptions].map(o => o.value) })}>{Object.entries(MUSCLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    <label>Equipo requerido<select className="input" value={f.eq} onChange={e => setF({ ...f, eq: e.target.value })}>{Object.entries(EQUIP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
    <label>Instrucciones (una por línea, se numeran solas)<textarea className="input" rows={4} value={f.steps} onChange={e => setF({ ...f, steps: e.target.value })} /></label>
    <button className="btn" onClick={save}>Guardar ejercicio</button>
    <p className="muted" style={{ fontSize: 12 }}>Después de guardarlo, ábrelo en la librería y sube tu video.</p>
  </div></div>;
}

export const planInfo = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short" }) : "—");
export { money };
