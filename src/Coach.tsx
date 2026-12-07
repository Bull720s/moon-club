import { useMemo, useRef, useState } from "react";
import { nameEs } from "./entrenoData";
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, ClipboardList, Dumbbell, Apple, CreditCard, MessageCircle, UserPlus, Palette, Plus, Trash2, Search, Copy, BookOpen, Upload, Bell, Activity as ActIcon, HelpCircle } from "lucide-react";
import { useStore, useAuthReady, set, useEx, MUSCLES, BODY, uid, money, resetDemo, isFirebaseMode, me, setCheckinCode, syncRoutine, syncClientProfile, syncNutrition, type Day, type Routine } from "./store";
import ExImg from "./ExImg";
import { ExPlayer } from "./Stats";
import { putBlob, delBlob, clearBlobs } from "./blobs";
import { volume } from "./util";
import { Planner, Activity, Ideas, NewExercise, planInfo } from "./CoachExtra";
import { login, getState } from "./store";
import logoFull from "../img/logo-full.png";

const NAV = [["", LayoutDashboard, "Inicio"], ["clientes", Users, "Clientes"], ["actividad", ActIcon, "Actividad"], ["rutinas", ClipboardList, "Rutinas"], ["ejercicios", Dumbbell, "Ejercicios"], ["nutricion", Apple, "Nutrición"], ["recursos", BookOpen, "Recursos"], ["pagos", CreditCard, "Mis pagos"], ["comunidad", MessageCircle, "Comunidad"], ["prospectos", UserPlus, "Prospectos"], ["app", Palette, "Personalizar app"], ["ayuda", HelpCircle, "Ayuda e ideas"]] as const;

export default function Coach() {
  const s = useStore();
  const authReady = useAuthReady();
  const nav = useNavigate();
  const currentUser = me(s);
  // "Ver app del cliente" entra como la socia demo: si solo se navega a /app,
  // la app ve una sesión de equipo y rebota a la landing.
  const openClientApp = () => {
    if (!isFirebaseMode) login("mariana@demo.com", "demo1234");
    nav("/app");
  };
  const [resetArm, setResetArm] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  if (!authReady) return <div className="shell"><div className="muted">Cargando...</div></div>;
  if (isFirebaseMode && (!currentUser || currentUser.role !== "coach")) return <Navigate to="/login" replace />;
  // "Restaurar demo": antes pedía confirm() nativo del navegador. En
  // navegadores automatizados/headless ese diálogo se auto-descarta
  // (devuelve false) y el reset nunca corría: ni aviso, ni limpieza.
  // Ahora la confirmación es en la propia página: primer toque arma el
  // botón, segundo toque ejecuta el reset y muestra el aviso.
  const doReset = async () => {
    try {
      resetDemo();
      // clearBlobs (IndexedDB) puede quedarse colgado; no bloquear el reload.
      await Promise.race([clearBlobs(), new Promise(r => setTimeout(r, 1500))]);
    } catch { /* el reset local ya se hizo; el reload lo deja todo limpio */ }
    setResetMsg("Datos de demostración restaurados.");
    setTimeout(() => location.reload(), 900);
  };
  return (
    <div className="cp">
      <aside className="side">
        <Link to="/" className="logo" style={{ padding: "4px 10px 18px" }}><img src={logoFull} alt={s.brand.name} style={{ height: 28, display: "block" }} /></Link>
        {NAV.map(([p, I, l]) => <NavLink key={p} to={"/coach/" + p} end={p === ""} className={({ isActive }) => (isActive ? "on" : "")}><I size={18} />{l}</NavLink>)}
        <div className="sp" />
        <button className="btn sm dark" onClick={openClientApp}>Ver app del cliente</button>
        {!isFirebaseMode && <button className="muted" style={{ fontSize: 12, marginTop: 8, ...(resetArm ? { color: "#e8a33d", fontWeight: 700 } : {}) }} onClick={() => { if (!resetArm) { setResetArm(true); return; } setResetArm(false); void doReset(); }}>{resetArm ? "Toca de nuevo para confirmar" : "Restaurar demo"}</button>}
        {resetMsg && <div style={{ fontSize: 12, marginTop: 6, color: "#e8a33d" }}>{resetMsg}</div>}
      </aside>
      <main className="main">
        <Routes>
          <Route index element={<Home />} /><Route path="clientes" element={<Clients />} /><Route path="rutinas" element={<Routines />} />
          <Route path="ejercicios" element={<Library />} /><Route path="nutricion" element={<><Planner /><Nutrition /></>} /><Route path="actividad" element={<Activity />} /><Route path="ayuda" element={<Ideas />} /><Route path="pagos" element={<Pay />} /><Route path="recursos" element={<Recursos />} />
          <Route path="comunidad" element={<Comm />} /><Route path="prospectos" element={<Leads />} /><Route path="app" element={<Brand />} />
        </Routes>
      </main>
    </div>
  );
}

function Home() {
  const s = useStore();
  const act = s.clients.filter(c => c.status === "activo").length;
  // Ingreso mensual equivalente: los planes anuales se dividen entre 12.
  // Antes se sumaba el precio anual completo como si fuera mensual ($10,350).
  const rev = s.clients.filter(c => c.status === "activo").reduce((a, c) => { const p = s.plans.find(x => x.name === c.plan); if (!p) return a; return a + (p.interval === "año" ? p.price / 12 : p.price); }, 0);
  return <div><h1>Hola, {s.brand.coach}</h1><p className="muted" style={{ marginBottom: 20 }}>Resumen de tu negocio</p>
    <div className="grid g3">{[["Clientes activos", act], ["Ingresos mensuales", money(rev)], ["Prospectos", s.leads.length], ["Rutinas", s.routines.length]].map(([a, b]) => <div key={a as string} className="card"><div className="muted" style={{ fontSize: 13 }}>{a}</div><b style={{ fontSize: 26 }}>{b}</b></div>)}</div>
    <div className="card" style={{ marginTop: 18 }}><b>Actividad reciente</b>{s.clients.slice(0, 4).map(c => <div key={c.id} className="item"><span className="ico">{c.name[0]}</span><div className="sp"><b>{c.name}</b><div className="muted" style={{ fontSize: 12 }}>{c.goal}</div></div><span className={"tag" + (c.status === "vencido" ? " r" : "")}>{c.status}</span></div>)}</div></div>;
}

function Clients() {
  const s = useStore();
  const [m, setM] = useState(false); const [vw, setVw] = useState<string | null>(null); const [f, setF] = useState({ name: "", email: "", goal: "", plan: s.plans[0]?.name || "" });
  return <div><div className="row"><h1 className="sp">Clientes</h1><button className="btn sm" onClick={() => setM(true)}><Plus size={16} />Nuevo cliente</button></div>
    <div className="card" style={{ marginTop: 14, overflow: "auto" }}><table className="tbl"><thead><tr><th>Nombre</th><th>Objetivo</th><th>Plan</th><th>Rutina</th><th>Estado</th><th /></tr></thead><tbody>
      {s.clients.map(c => <tr key={c.id}><td><b>{c.name}</b><div className="muted" style={{ fontSize: 12 }}>{c.email}</div></td><td>{c.goal}</td><td>{c.plan}</td>
        <td><select className="input" style={{ padding: 6 }} value={c.routineId} onChange={e => { const updated = { ...c, routineId: e.target.value }; set(st => ({ clients: st.clients.map(x => x.id === c.id ? updated : x) })); syncClientProfile(updated); }}>{s.routines.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></td>
        <td><span className={"tag" + (c.status === "vencido" ? " r" : "")}>{c.status}</span></td><td style={{ whiteSpace: "nowrap" }}><button className="tag" onClick={() => setVw(c.id)}>Entrenos</button> {c.status !== "activo" && <a className="tag r" target="_blank" rel="noreferrer" href={"https://wa.me/?text=" + encodeURIComponent("Hola " + c.name.split(" ")[0] + ", te recuerdo que tu suscripción (" + c.plan + ") está pendiente de pago. Aquí puedes pagarla: " + location.origin + "/pay")}><Bell size={12} /> Recordar pago</a>} <button onClick={() => set(st => ({ clients: st.clients.filter(x => x.id !== c.id) }))}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div>
    {vw && <ClientLog clientId={vw} onClose={() => setVw(null)} />}
    {m && <div className="modal" onClick={() => setM(false)}><div className="card" onClick={e => e.stopPropagation()}><h2 style={{ marginBottom: 12 }}>Nuevo cliente</h2><div className="grid">
      <input className="input" placeholder="Nombre" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /><input className="input" placeholder="Correo" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /><input className="input" placeholder="Objetivo" value={f.goal} onChange={e => setF({ ...f, goal: e.target.value })} />
      <select className="input" value={f.plan} onChange={e => setF({ ...f, plan: e.target.value })}>{s.plans.map(p => <option key={p.id}>{p.name}</option>)}</select>
      <button className="btn" onClick={() => { if (!f.name) return; set(st => ({ clients: [...st.clients, { id: uid(), name: f.name, email: f.email, plan: f.plan, status: "pendiente", goal: f.goal, joined: new Date().toISOString(), routineId: st.routines[0]?.id || "" }] })); setM(false); setF({ ...f, name: "", email: "", goal: "" }); }}>Guardar</button></div></div></div>}
  </div>;
}

function Routines() {
  const s = useStore(); const exs = useEx();
  const [ri, setRi] = useState(0); const [di, setDi] = useState(0); const [pick, setPick] = useState(false); const [q, setQ] = useState("");
  const r = s.routines[ri]; const day = r?.days[di];
  const upd = (fn: (r: Routine) => Routine) => set(st => {
    const routines = st.routines.map((x, i) => (i === ri ? fn(x) : x));
    if (routines[ri]) syncRoutine(routines[ri]);
    return { routines };
  });
  const updDay = (fn: (d: Day) => Day) => upd(r => ({ ...r, days: r.days.map((d, i) => (i === di ? fn(d) : d)) }));
  const found = useMemo(() => exs.filter(e => (e.n + " " + nameEs(e.id, "")).toLowerCase().includes(q.toLowerCase())).slice(0, 30), [exs, q]);
  return <div><div className="row"><h1 className="sp">Rutinas</h1>
    <select className="input" style={{ width: 220 }} value={ri} onChange={e => { setRi(+e.target.value); setDi(0); }}>{s.routines.map((x, i) => <option key={x.id} value={i}>{x.name}</option>)}</select>
    <button className="btn sm" onClick={() => { const nr: Routine = { id: uid(), name: "Nueva rutina", goal: "", days: [{ name: "Día 1", exercises: [] }] }; set(st => ({ routines: [...st.routines, nr] })); syncRoutine(nr); setRi(s.routines.length); setDi(0); }}><Plus size={16} />Nueva</button>
    <button className="btn sm ghost" onClick={() => { const cp = JSON.parse(JSON.stringify(r)) as Routine; cp.id = uid(); cp.name += " (copia)"; set(st => ({ routines: [...st.routines, cp] })); syncRoutine(cp); setRi(s.routines.length); }}>Duplicar</button>
    <button className="btn sm ghost" onClick={() => { const cp = JSON.parse(JSON.stringify(r)); cp.id = uid(); set(st => ({ templates: [...st.templates, cp] })); }}>Guardar plantilla</button>
    {s.templates.length > 0 && <select className="input" style={{ width: 190 }} value="" onChange={e => { const tp = s.templates.find(x => x.id === e.target.value); if (!tp) return; const cp = JSON.parse(JSON.stringify(tp)); cp.id = uid(); set(st => ({ routines: [...st.routines, cp] })); setRi(s.routines.length); }}><option value="">Usar plantilla...</option>{s.templates.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</div>
    {r && <>
      <input className="input" style={{ margin: "14px 0", maxWidth: 380 }} value={r.name} onChange={e => upd(x => ({ ...x, name: e.target.value }))} />
      <div className="chips">{r.days.map((d, i) => <button key={i} className={"chip" + (i === di ? " on" : "")} onClick={() => setDi(i)}>{d.name}</button>)}<button className="chip" onClick={() => { upd(x => ({ ...x, days: [...x.days, { name: "Día " + (x.days.length + 1), exercises: [] }] })); setDi(r.days.length); }}>+ Día</button></div>
      {day && <div className="card" style={{ marginTop: 14 }}>
        <input className="input" style={{ maxWidth: 260, marginBottom: 10 }} value={day.name} onChange={e => updDay(d => ({ ...d, name: e.target.value }))} />
        <table className="tbl"><thead><tr><th>Ejercicio</th><th>Series</th><th>Reps</th><th>RIR</th><th>RPE</th><th>Tipo</th><th>Descanso (s)</th><th /></tr></thead><tbody>
          {day.exercises.map((x, k) => { const ex = exs.find(e => e.id === x.exId); const ch = (p: Partial<typeof x>) => updDay(d => ({ ...d, exercises: d.exercises.map((y, j) => (j === k ? { ...y, ...p } : y)) }));
            return <tr key={k}><td><div className="row"><div style={{ width: 56 }}><ExImg ex={ex} /></div><b style={{ fontSize: 13 }}>{ex?.n || x.exId}</b></div></td>
              <td><input className="input" style={{ width: 60 }} type="number" value={x.sets} onChange={e => ch({ sets: +e.target.value })} /></td><td><input className="input" style={{ width: 80 }} value={x.reps} onChange={e => ch({ reps: e.target.value })} /></td>
              <td><input className="input" style={{ width: 60 }} value={x.rir} onChange={e => ch({ rir: e.target.value })} /></td><td><input className="input" style={{ width: 60 }} value={x.rpe || ""} onChange={e => ch({ rpe: e.target.value })} /></td><td><select className="input" style={{ width: 120 }} value={x.kind || "normal"} onChange={e => ch({ kind: e.target.value as "normal" | "superserie" | "dropset" })}><option value="normal">Normal</option><option value="superserie">Superserie</option><option value="dropset">Dropset</option></select></td><td><input className="input" style={{ width: 80 }} type="number" value={x.rest} onChange={e => ch({ rest: +e.target.value })} /></td>
              <td><button onClick={() => updDay(d => ({ ...d, exercises: d.exercises.filter((_, j) => j !== k) }))}><Trash2 size={16} /></button></td></tr>; })}</tbody></table>
        <button className="btn sm dark" style={{ marginTop: 12 }} onClick={() => setPick(true)}><Plus size={16} />Agregar ejercicio</button>
      </div>}</>}
    {pick && <div className="modal" onClick={() => setPick(false)}><div className="card" onClick={e => e.stopPropagation()}><div className="row" style={{ marginBottom: 10 }}><Search size={16} /><input autoFocus className="input" placeholder="Buscar en la librería (en inglés)" value={q} onChange={e => setQ(e.target.value)} /></div>
      {found.map(e => <button key={e.id} className="item" onClick={() => { updDay(d => ({ ...d, exercises: [...d.exercises, { exId: e.id, sets: 3, reps: "10-12", rir: "2", rest: 60 }] })); setPick(false); }}><div style={{ width: 60 }}><ExImg ex={e} /></div><div><b style={{ fontSize: 13 }}>{nameEs(e.id, e.n)}</b><div className="muted" style={{ fontSize: 12 }}>{MUSCLES[e.tg] || e.tg}</div></div></button>)}</div></div>}
  </div>;
}

function Library() {
  const exs = useEx(); const [nw, setNew] = useState(false); const [q, setQ] = useState(""); const [m, setM] = useState(""); const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => exs.filter(e => (!m || e.bp === m) && (e.n + " " + nameEs(e.id, "")).toLowerCase().includes(q.toLowerCase())), [exs, q, m]);
  const cur = exs.find(e => e.id === open);
  return <div><div className="row"><h1 className="sp">Librería de ejercicios animados</h1><button className="btn sm" onClick={() => setNew(true)}><Plus size={16} />Crear ejercicio</button></div>{nw && <NewExercise onClose={() => setNew(false)} />}<p className="muted">{exs.length} ejercicios con animación (2 posiciones). Toca uno para ver detalle.</p>
    <div className="row" style={{ margin: "14px 0" }}><input className="input" style={{ maxWidth: 320 }} placeholder="Buscar" value={q} onChange={e => setQ(e.target.value)} /><select className="input" style={{ maxWidth: 220 }} value={m} onChange={e => setM(e.target.value)}><option value="">Todos los músculos</option>{Object.entries(BODY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))" }}>{list.slice(0, 60).map(e => <button key={e.id} className="card" style={{ padding: 8, textAlign: "left" }} onClick={() => setOpen(e.id)}><ExImg ex={e} /><b style={{ fontSize: 13, display: "block", marginTop: 8 }}>{nameEs(e.id, e.n)}</b><span className="muted" style={{ fontSize: 12 }}>{MUSCLES[e.tg] || e.tg}</span></button>)}</div>
    {cur && <div className="modal" onClick={() => setOpen(null)}><div className="card" onClick={e => e.stopPropagation()}><h2>{nameEs(cur.id, cur.n)}</h2><div style={{ margin: "10px 0" }}><ExPlayer ex={cur} /></div><VideoUp exId={cur.id} /><ol style={{ paddingLeft: 18, fontSize: 14, lineHeight: 1.6 }}>{(cur.es.length ? cur.es : cur.en).map((i, k) => <li key={k}>{i}</li>)}</ol><p className="muted" style={{ fontSize: 11, marginTop: 10 }}>Ejercicios: free-exercise-db (dominio público)</p></div></div>}
  </div>;
}

function Nutrition() {
  const s = useStore(); const n = s.nutrition;
  const up = (p: Partial<typeof n>) => { const next = { ...n, ...p }; set(() => ({ nutrition: next })); syncNutrition("default", next); };
  return <div><h1>Plan nutricional</h1><p className="muted" style={{ marginBottom: 14 }}>Por macros. Lo que edites aparece en la app del cliente.</p>
    <div className="grid g3">{([["kcal", "Calorías"], ["prot", "Proteína (g)"], ["carbs", "Carbs (g)"], ["fat", "Grasas (g)"]] as const).map(([k, l]) => <label key={k} className="card"><span className="muted" style={{ fontSize: 13 }}>{l}</span><input className="input" type="number" value={n[k]} onChange={e => up({ [k]: +e.target.value })} /></label>)}</div>
    <div className="card" style={{ marginTop: 14 }}><b>Hidratación</b><input className="input" style={{ marginTop: 8 }} value={n.water} onChange={e => up({ water: e.target.value })} /></div>
    {n.meals.map((m, i) => <div key={i} className="card" style={{ marginTop: 12 }}><div className="row"><input className="input" style={{ maxWidth: 170 }} value={m.name} onChange={e => up({ meals: n.meals.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} /><input className="input" style={{ maxWidth: 120 }} value={m.time} onChange={e => up({ meals: n.meals.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} /><input className="input" style={{ maxWidth: 100 }} type="number" value={m.kcal} onChange={e => up({ meals: n.meals.map((x, j) => (j === i ? { ...x, kcal: +e.target.value } : x)) })} /><span className="muted">kcal</span><div className="sp" /><button onClick={() => up({ meals: n.meals.filter((_, j) => j !== i) })}><Trash2 size={16} /></button></div>
      <textarea className="input" style={{ marginTop: 8 }} rows={3} value={m.items.join("\n")} onChange={e => up({ meals: n.meals.map((x, j) => (j === i ? { ...x, items: e.target.value.split("\n") } : x)) })} /></div>)}
    <button className="btn sm dark" style={{ marginTop: 12 }} onClick={() => up({ meals: [...n.meals, { name: "Nueva comida", time: "12:00 PM", kcal: 300, items: ["Alimento"] }] })}><Plus size={16} />Agregar comida</button>
  </div>;
}

function Pay() {
  const s = useStore();
  // Ingreso mensual equivalente (los planes anuales se dividen entre 12),
  // igual que en el resumen del panel.
  const total = s.clients.filter(c => c.status === "activo").reduce((a, c) => { const p = s.plans.find(x => x.name === c.plan); if (!p) return a; return a + (p.interval === "año" ? p.price / 12 : p.price); }, 0);
  const [f, setF] = useState({ name: "", price: 500, desc: "" });
  const link = location.origin + "/pay";
  return <div><h1>Mis pagos</h1>
    <div className="pend"><b>Pendiente:</b> conectar Stripe. Hoy los cobros son simulados (modo demostración). Al conectar la cuenta de Stripe, esta pantalla cobra de verdad.</div>
    <div className="grid g3"><div className="card"><div className="muted" style={{ fontSize: 13 }}>Ingresos mensuales (equivalente)</div><b style={{ fontSize: 24 }}>{money(total)}</b></div><div className="card"><div className="muted" style={{ fontSize: 13 }}>Ganancias netas (6% comisión)</div><b style={{ fontSize: 24 }}>{money(Math.round(total * 0.94))}</b></div></div>
    <div className="card" style={{ marginTop: 14, overflow: "auto" }}><b>Suscripciones</b><table className="tbl" style={{ marginTop: 8 }}><thead><tr><th>Nombre</th><th>Precio</th><th>Recurrencia</th><th /></tr></thead><tbody>{s.plans.map(p => <tr key={p.id}><td><b>{p.name}</b><div className="muted" style={{ fontSize: 12 }}>{p.desc}</div></td><td>{money(p.price)}</td><td>cada {p.interval}</td><td><button onClick={() => set(st => ({ plans: st.plans.filter(x => x.id !== p.id) }))}><Trash2 size={16} /></button></td></tr>)}</tbody></table>
      <div className="row" style={{ marginTop: 12, flexWrap: "wrap" }}><input className="input" style={{ maxWidth: 180 }} placeholder="Nombre del plan" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /><input className="input" style={{ maxWidth: 110 }} type="number" value={f.price} onChange={e => setF({ ...f, price: +e.target.value })} /><input className="input" style={{ maxWidth: 260 }} placeholder="Descripción" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /><button className="btn sm" onClick={() => { if (!f.name) return; set(st => ({ plans: [...st.plans, { id: uid(), name: f.name, price: f.price, desc: f.desc, interval: "mes" }] })); setF({ name: "", price: 500, desc: "" }); }}><Plus size={16} />Crear plan</button></div></div>
    <div className="card row" style={{ marginTop: 14 }}><div className="sp"><b>Link de suscripción para tus clientes</b><div className="muted" style={{ fontSize: 13 }}>{link}</div></div><button className="btn sm ghost" onClick={() => navigator.clipboard?.writeText(link)}><Copy size={16} />Copiar</button></div>
  </div>;
}

function Comm() {
  const s = useStore(); const [t, setT] = useState(""); const [an, setAn] = useState(""); const [push, setPush] = useState(true);
  return <div><h1>Comunidad</h1>
    <div className="card" style={{ margin: "14px 0", maxWidth: 640 }}><b>Enviar anuncio a tus clientes</b><div className="row" style={{ marginTop: 8, flexWrap: "wrap" }}><input className="input sp" placeholder="Aviso importante" value={an} onChange={e => setAn(e.target.value)} /><label className="row" style={{ fontSize: 13 }}><input type="checkbox" checked={push} onChange={e => setPush(e.target.checked)} />Notificar al celular</label><button className="btn sm" onClick={() => { if (!an.trim()) return; set(st => ({ ann: [{ id: uid(), text: an, ts: new Date().toISOString(), push }, ...st.ann] })); setAn(""); }}>Enviar</button></div><div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{s.ann.length} anuncios enviados</div></div><div className="row" style={{ margin: "14px 0" }}><input className="input" placeholder="Publica algo para todos tus clientes" value={t} onChange={e => setT(e.target.value)} /><button className="btn sm" onClick={() => { if (!t) return; set(st => ({ posts: [{ id: uid(), who: st.brand.coach, text: t, likes: 0, ts: new Date().toISOString() }, ...st.posts] })); setT(""); }}>Publicar</button></div>
    {s.posts.map(p => <div key={p.id} className="card" style={{ marginBottom: 10 }}><b>{p.who}</b><p style={{ margin: "6px 0" }}>{p.text}</p><span className="muted" style={{ fontSize: 12 }}>{p.likes} me gusta</span> <button className="muted" style={{ fontSize: 12, marginLeft: 12 }} onClick={() => set(st => ({ posts: st.posts.filter(x => x.id !== p.id) }))}>Eliminar</button></div>)}</div>;
}

function Leads() {
  const s = useStore(); const link = location.origin + "/form";
  return <div><h1>Prospectos</h1><div className="card row" style={{ margin: "14px 0" }}><div className="sp"><b>Formulario para tus redes</b><div className="muted" style={{ fontSize: 13 }}>{link}</div></div><button className="btn sm ghost" onClick={() => navigator.clipboard?.writeText(link)}><Copy size={16} />Copiar</button><Link to="/form" className="btn sm">Abrir</Link></div>
    <div className="card" style={{ overflow: "auto" }}><table className="tbl"><thead><tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Objetivo</th><th /></tr></thead><tbody>{s.leads.map(l => <tr key={l.id}><td><b>{l.name}</b></td><td>{l.email}</td><td>{l.phone}</td><td>{l.goal}</td><td><button onClick={() => set(st => ({ leads: st.leads.filter(x => x.id !== l.id), clients: [...st.clients, { id: uid(), name: l.name, email: l.email, plan: st.plans[0]?.name || "", status: "pendiente", goal: l.goal, joined: new Date().toISOString(), routineId: st.routines[0]?.id || "" }] }))} className="tag">Pasar a cliente</button></td></tr>)}</tbody></table></div></div>;
}

function Brand() {
  const s = useStore(); const b = s.brand;
  const up = (p: Partial<typeof b>) => set(st => ({ brand: { ...st.brand, ...p } }));
  return <div><h1>Personalizar app</h1><p className="muted" style={{ marginBottom: 14 }}>Nombre, color y datos del entrenador que ven tus clientes.</p>
    <div className="card grid" style={{ maxWidth: 520 }}><label>Nombre de la app<input className="input" value={b.name} onChange={e => up({ name: e.target.value })} /></label><label>Entrenador<input className="input" value={b.coach} onChange={e => up({ coach: e.target.value })} /></label><label>Descripción<textarea className="input" rows={3} value={b.bio} onChange={e => up({ bio: e.target.value })} /></label>
      <label>Código de recepción (check-in)<input className="input" placeholder="Pendiente de confirmar con Moon" value={s.checkinCode} onChange={e => setCheckinCode(e.target.value)} /><div className="muted" style={{ fontSize: 12, marginTop: 4 }}>Los socios ingresan este código en Logros para registrar su visita (+10 puntos).</div></label>
      <label>Colores<div className="row" style={{ flexWrap: "wrap" }}>{["#e8a33d", "#dec28f", "#c98f2e", "#b97f22", "#8a6435", "#f5efe5", "#1c1c1c"].map(x => <button key={x} aria-label={x} onClick={() => { up({ color: x }); document.documentElement.style.setProperty("--lime", x); }} style={{ width: 34, height: 34, borderRadius: 10, background: x, outline: b.color === x ? "3px solid var(--ink)" : "none" }} />)}</div></label><label>Color personalizado<div className="row"><input type="color" value={b.color} onChange={e => { up({ color: e.target.value }); document.documentElement.style.setProperty("--lime", e.target.value); }} /><span className="muted">{b.color}</span></div></label></div></div>;
}

function VideoUp({ exId }: { exId: string }) {
  const s = useStore(); const f = useRef<HTMLInputElement>(null); const has = !!s.exVideos[exId];
  const up = async (file?: File) => { if (!file) return; const key = "exv:" + exId; await putBlob(key, file); set(st => ({ exVideos: { ...st.exVideos, [exId]: key } })); };
  return <div className="row" style={{ marginBottom: 10, flexWrap: "wrap" }}><input ref={f} type="file" accept="video/*" hidden onChange={e => up(e.target.files?.[0])} />
    <button className="btn sm ghost" onClick={() => f.current?.click()}><Upload size={16} />{has ? "Cambiar mi video" : "Subir mi video"}</button>
    {has && <button className="btn sm ghost" onClick={async () => { await delBlob("exv:" + exId); set(st => { const v = { ...st.exVideos }; delete v[exId]; return { exVideos: v }; }); }}>Quitar</button>}
    <span className="muted" style={{ fontSize: 12 }}>{has ? "Tus clientes ven tu video" : "Sin video propio: se usa la animación"}</span></div>;
}

function ClientLog({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const s = useStore(); const exs = useEx();
  const cl = s.clients.find(c => c.id === clientId); const u = s.users.find(x => x.clientId === clientId);
  const hist = u ? s.history[u.id] || [] : [];
  return <div className="modal" onClick={onClose}><div className="card" onClick={e => e.stopPropagation()}><h2>{cl?.name}</h2>
    <p className="muted" style={{ marginBottom: 6 }}>{u ? hist.length + " entrenamientos registrados" : "Este cliente aún no tiene cuenta en la app."}</p>{s.plan[clientId] && <p className="muted" style={{ fontSize: 13, marginBottom: 6 }}>Plan vigente: {planInfo(s.plan[clientId].from)} a {planInfo(s.plan[clientId].to)} · {(s.diets[clientId] || s.nutrition).kcal} kcal</p>}
    {u && <button className="btn sm ghost" style={{ marginBottom: 10 }} onClick={() => { login(u.email, "demo1234"); if (getState().session !== u.id) { alert("Solo se puede abrir como cliente a las cuentas demo."); return; } location.href = "/app"; }}>Abrir como cliente (sesión presencial)</button>}
    <label style={{ display: "block", marginBottom: 10 }}><b style={{ fontSize: 13 }}>Notas privadas</b><textarea className="input" rows={3} placeholder="Solo tú las ves" value={s.notes[clientId] || ""} onChange={e => set(st => ({ notes: { ...st.notes, [clientId]: e.target.value } }))} /></label>
    {hist.slice(0, 8).map(h => <details key={h.id} className="card" style={{ marginBottom: 8, padding: 12 }}><summary><b>{h.name}</b> · {new Date(h.date).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} · {Math.round(volume(h)).toLocaleString()} kg</summary>
      {Object.entries(h.sets).map(([id, rows]) => <div key={id} style={{ fontSize: 13, padding: "4px 0" }}><b>{exs.find(e => e.id === id)?.n || id}</b>: {rows.filter(r => r.done).map(r => r.w + "x" + r.r).join(", ") || "sin series"}</div>)}</details>)}
  </div></div>;
}

function Recursos() {
  const s = useStore(); const f = useRef<HTMLInputElement>(null);
  const [x, setX] = useState({ title: "", cat: "Guías", type: "link" as "link" | "video" | "pdf" | "image" | "text", url: "", desc: "" });
  const [file, setFile] = useState<File | null>(null);
  const add = async () => {
    if (!x.title.trim()) return; const id = uid(); let blobKey: string | undefined;
    if (file && ["video", "pdf", "image"].includes(x.type)) { blobKey = "res:" + id; await putBlob(blobKey, file); }
    set(st => ({ resources: [...st.resources, { id, title: x.title, cat: x.cat || "General", type: x.type, url: x.url || undefined, blobKey, desc: x.desc || undefined }] }));
    setX({ ...x, title: "", url: "", desc: "" }); setFile(null);
  };
  return <div><h1>Recursos</h1><p className="muted" style={{ marginBottom: 14 }}>Sube PDFs, videos, imágenes, enlaces o textos. Tus clientes los ven en su app, en Biblioteca.</p>
    <div className="card row" style={{ maxWidth: 560, marginBottom: 14, flexWrap: "wrap" }}><div className="sp"><b>Biblioteca pública</b><div className="muted" style={{ fontSize: 12 }}>{s.lib.enabled ? location.origin + "/b/" + s.lib.slug : "Deshabilitada"}</div></div><button className="btn sm ghost" onClick={() => navigator.clipboard?.writeText(location.origin + "/b/" + s.lib.slug)}><Copy size={14} />Compartir enlace</button><button className="btn sm ghost" onClick={() => set(st => ({ lib: { ...st.lib, enabled: !st.lib.enabled } }))}>{s.lib.enabled ? "Deshabilitar biblioteca" : "Habilitar biblioteca"}</button></div>
    <div className="card grid" style={{ maxWidth: 560 }}>
      <input className="input" placeholder="Nombre (ej. Plan alimenticio inicial)" value={x.title} onChange={e => setX({ ...x, title: e.target.value })} />
      <div className="row"><input className="input" placeholder="Categoría" value={x.cat} onChange={e => setX({ ...x, cat: e.target.value })} />
        <select className="input" value={x.type} onChange={e => setX({ ...x, type: e.target.value as typeof x.type })}><option value="link">Enlace</option><option value="video">Video</option><option value="pdf">PDF</option><option value="image">Imagen</option><option value="text">Texto</option></select></div>
      {x.type === "link" && <input className="input" placeholder="https://..." value={x.url} onChange={e => setX({ ...x, url: e.target.value })} />}
      {["video", "pdf", "image"].includes(x.type) && <><input ref={f} type="file" hidden accept={x.type === "video" ? "video/*" : x.type === "pdf" ? "application/pdf" : "image/*"} onChange={e => setFile(e.target.files?.[0] || null)} /><button className="btn ghost" onClick={() => f.current?.click()}><Upload size={16} />{file ? file.name : "Elegir archivo"}</button></>}
      <textarea className="input" rows={3} placeholder="Descripción o texto" value={x.desc} onChange={e => setX({ ...x, desc: e.target.value })} />
      <button className="btn" onClick={add}>Agregar recurso</button></div>
    <div className="card" style={{ marginTop: 14, maxWidth: 560 }}>{s.resources.map((r, ri) => <div key={r.id} className="item"><span className="sp"><b>{r.title}</b><div className="muted" style={{ fontSize: 12 }}>{r.cat} · {r.type}</div></span><button disabled={ri === 0} onClick={() => set(st => { const a = [...st.resources]; [a[ri - 1], a[ri]] = [a[ri], a[ri - 1]]; return { resources: a }; })}>↑</button><button disabled={ri === s.resources.length - 1} onClick={() => set(st => { const a = [...st.resources]; [a[ri + 1], a[ri]] = [a[ri], a[ri + 1]]; return { resources: a }; })}>↓</button><button onClick={async () => { if (r.blobKey) await delBlob(r.blobKey); set(st => ({ resources: st.resources.filter(y => y.id !== r.id) })); }}><Trash2 size={16} /></button></div>)}</div></div>;
}
