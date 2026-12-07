import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Resources } from "./Stats";
import { Check } from "lucide-react";
import { useStore, set, uid, money } from "./store";
import logoFull from "../img/logo-full.png";

export function PayPage() {
  const s = useStore();
  const [sel, setSel] = useState(s.plans[1]?.id || s.plans[0]?.id);
  const [step, setStep] = useState(0);
  const p = s.plans.find(x => x.id === sel);
  if (step === 2) return <Wrap><div style={{ textAlign: "center" }}><div className="ico" style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--lime)", margin: "0 auto 16px" }}><Check /></div><h2>¡Suscripción activa!</h2><p className="muted" style={{ margin: "8px 0 20px" }}>{p?.name} · modo demostración</p><Link to="/app" className="btn block">Ir a mi app</Link></div></Wrap>;
  return <Wrap>
    <div className="logo" style={{ justifyContent: "center" }}><span style={{ background: "#090909", borderRadius: 14, padding: "10px 14px", display: "inline-block" }}><img src={logoFull} alt={s.brand.name} style={{ height: 32, display: "block" }} /></span></div>
    <p style={{ textAlign: "center", margin: "14px 0", fontSize: 14 }}>Tu membresía en {s.brand.name}</p>
    {step === 0 ? <>{s.plans.map(x => <button key={x.id} onClick={() => setSel(x.id)} className="card" style={{ width: "100%", textAlign: "left", marginBottom: 10, borderColor: x.id === sel ? "var(--ink)" : undefined, borderWidth: x.id === sel ? 2 : 1 }}><div className="row"><b>{x.name}</b><span className="sp" /><b>{money(x.price)}</b></div><div className="muted" style={{ fontSize: 12, marginTop: 4 }}>{x.desc}</div></button>)}
      <button className="btn dark block" onClick={() => setStep(1)}>Comenzar ahora</button></>
      : <><div className="card" style={{ marginBottom: 12 }}><b>{p?.name}</b> · {p && money(p.price)}</div>
        <div className="pend">Modo demostración: aún no hay procesador de pagos conectado (falta Stripe). No se cobra nada ni se guardan tarjetas.</div>
        <button className="btn dark block" onClick={() => { set(() => ({ sub: p?.name || null })); setStep(2); }}>Confirmar suscripción de prueba</button></>}
    <p className="muted" style={{ fontSize: 11, textAlign: "center", marginTop: 14 }}>Modo demostración: no se cobra nada ni se guardan tarjetas. Las membresías reales se confirman en recepción.</p>
  </Wrap>;
}
function Wrap({ children }: { children: React.ReactNode }) { return <div className="shell"><div className="card" style={{ width: 400, maxWidth: "100%", padding: 26 }}>{children}</div></div>; }

export function FormPage() {
  const [f, setF] = useState({ name: "", email: "", phone: "", goal: "" }); const [ok, setOk] = useState(false);
  if (ok) return <Wrap><div style={{ textAlign: "center" }}><h2>¡Gracias!</h2><p className="muted" style={{ marginTop: 8 }}>El equipo Moon se pondrá en contacto contigo.</p></div></Wrap>;
  return <Wrap><h2 style={{ marginBottom: 4 }}>¿Quieres entrenar en Moon?</h2><p className="muted" style={{ marginBottom: 14, fontSize: 14 }}>Déjanos tus datos y el equipo Moon te contacta.</p>
    <div className="grid">{([["name", "Nombre"], ["email", "Correo"], ["phone", "Teléfono"], ["goal", "¿Cuál es tu objetivo?"]] as const).map(([k, l]) => <input key={k} className="input" placeholder={l} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />)}
      <button className="btn" onClick={() => { if (!f.name || !f.email) return; set(st => ({ leads: [{ id: uid(), ...f, ts: new Date().toISOString() }, ...st.leads] })); setOk(true); }}>Enviar</button></div></Wrap>;
}

export function PublicLib() {
  const s = useStore(); const { slug } = useParams();
  if (!s.lib.enabled || slug !== s.lib.slug) return <Wrap><div style={{ textAlign: "center" }}><h2>Biblioteca no disponible</h2></div></Wrap>;
  return <div className="shell"><div className="card" style={{ width: 480, maxWidth: "100%", padding: 22, borderRadius: 28 }}><Resources /></div></div>;
}
