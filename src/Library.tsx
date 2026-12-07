import { useMemo, useState } from "react";
import { Search, Plus, ChevronRight, Check } from "lucide-react";
import { set, uid, IMG, MUSCLES, EQUIP, type Ex } from "./store";
import { nameEs } from "./entrenoData";

/** Biblioteca de ejercicios: buscador, filtros por equipo y músculo, crear propios. Con `onPick` sirve para añadir al entreno. */
export default function ExLibrary({ exs, onPick, onOpen, picked }: { exs: Ex[]; onPick?: (e: Ex) => void; onOpen?: (e: Ex) => void; picked?: string[] }) {
  const [q, setQ] = useState(""); const [eq, setEq] = useState(""); const [mu, setMu] = useState(""); const [create, setCreate] = useState(false);
  const [f, setF] = useState({ n: "", tg: "chest", eq: "dumbbell" });
  const [lim, setLim] = useState(60);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return exs.filter(e => (!eq || e.eq === eq) && (!mu || e.tg === mu) && (!t || e.n.toLowerCase().includes(t) || nameEs(e.id, "").toLowerCase().includes(t)));
  }, [exs, q, eq, mu]);
  const save = () => {
    if (!f.n.trim()) return;
    const ex: Ex = { id: "c-" + uid(), n: f.n.trim(), bp: "", tg: f.tg, eq: f.eq, sec: [], es: [], en: [], imgs: [] };
    set(st => ({ customEx: [ex, ...st.customEx] })); setCreate(false); setF({ n: "", tg: "chest", eq: "dumbbell" });
    if (onPick) onPick(ex);
  };
  return <div className="xlib">
    <div className="xsearch"><Search size={18} /><input placeholder="Buscar ejercicio" value={q} onChange={e => { setQ(e.target.value); setLim(60); }} /></div>
    <div className="xfil"><select value={eq} onChange={e => { setEq(e.target.value); setLim(60); }}><option value="">Todo el equipo</option>{Object.entries(EQUIP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select value={mu} onChange={e => { setMu(e.target.value); setLim(60); }}><option value="">Todos los músculos</option>{Object.entries(MUSCLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    <button className="xcreate" onClick={() => setCreate(!create)}><Plus size={16} />Crear ejercicio propio</button>
    {create && <div className="card xform"><input className="input" placeholder="Nombre del ejercicio" value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
      <div className="xfil"><select value={f.tg} onChange={e => setF({ ...f, tg: e.target.value })}>{Object.entries(MUSCLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={f.eq} onChange={e => setF({ ...f, eq: e.target.value })}>{Object.entries(EQUIP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <button className="btn lg block" onClick={save}>Guardar ejercicio</button></div>}
    <p className="muted" style={{ fontSize: 12, margin: "6px 2px" }}>{list.length} ejercicios</p>
    <ul className="xlist">{list.slice(0, lim).map(e => { const on = picked?.includes(e.id); return <li key={e.id}><button onClick={() => (onPick ? onPick(e) : onOpen?.(e))}>
      <span className="xth">{e.imgs[0] ? <img src={IMG + e.imgs[0]} alt="" loading="lazy" /> : <b>{e.n[0]}</b>}</span>
      <span className="xnm"><b>{nameEs(e.id, e.n)}</b><small>{MUSCLES[e.tg] || e.tg}{e.eq ? " · " + (EQUIP[e.eq] || e.eq) : ""}</small></span>
      {onPick ? (on ? <Check size={18} color="#e8a33d" /> : <Plus size={18} />) : <ChevronRight size={18} />}</button></li>; })}</ul>
    {list.length > lim && <button className="btn ghost lg block" onClick={() => setLim(lim + 80)}>Ver más</button>}
  </div>;
}
