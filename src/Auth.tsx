import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, loginAsync, registerAsync, isFirebaseMode } from "./store";
import logoFull from "../img/logo-full.png";

export default function Auth() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [role, setRole] = useState<"client" | "coach">("client");
  const [f, setF] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const go = (r: "client" | "coach") => nav(r === "coach" ? "/coach" : "/app");
  const submit = async () => {
    if (busy) return;
    if (!f.email.trim() || !f.pw) return setErr("Escribe tu correo y tu contraseña.");
    if (mode === "up" && !f.name.trim()) return setErr("Escribe tu nombre.");
    setErr(null);
    setBusy(true);
    try {
      const res = mode === "in"
        ? await loginAsync(f.email, f.pw)
        : await registerAsync(f.name, f.email, f.pw, role);
      if (res.error) return setErr(res.error);
      go(res.role);
    } finally {
      setBusy(false);
    }
  };
  const demo = (email: string, r: "client" | "coach") => { const e = login(email, "demo1234"); if (e) return setErr(e); go(r); };
  return (
    <div className="shell"><div className="card" style={{ width: 420, maxWidth: "100%", padding: 28, borderRadius: 30 }}>
      <Link to="/" className="logo" style={{ justifyContent: "center", marginBottom: 18 }}><span style={{ background: "#000", borderRadius: 12, padding: "8px 12px", display: "grid", placeItems: "center" }}><img src={logoFull} alt="Moon Wellness Club" style={{ height: 26, display: "block" }} /></span></Link>
      <div className="row" style={{ background: "transparent", border: "1px solid var(--line)", borderRadius: 16, padding: 4, marginBottom: 18 }}>
        {(["in", "up"] as const).map(m => <button key={m} className="sp" onClick={() => { setMode(m); setErr(null); }} style={{ padding: 12, borderRadius: 12, fontWeight: 700, background: mode === m ? "var(--lime)" : "transparent", color: mode === m ? "#171208" : "var(--mut)" }}>{m === "in" ? "Entrar" : "Crear cuenta"}</button>)}
      </div>
      <div className="grid">
        {mode === "up" && <>
          <div className="row">{(["client", "coach"] as const).map(r => <button key={r} className={"chip sp" + (role === r ? " on" : "")} onClick={() => setRole(r)} style={{ padding: 14, textAlign: "center", fontSize: 15 }}>{r === "client" ? "Soy cliente" : "Soy coach"}</button>)}</div>
          <input className="input lg" placeholder="Nombre" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></>}
        <input className="input lg" placeholder="Correo" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
        <input className="input lg" placeholder="Contraseña" type="password" value={f.pw} onChange={e => setF({ ...f, pw: e.target.value })} onKeyDown={e => e.key === "Enter" && void submit()} />
        {err && <div style={{ color: "var(--red)", fontSize: 14 }}>{err}</div>}
        <button className="btn lg" disabled={busy} onClick={() => void submit()}>{busy ? (mode === "in" ? "Entrando..." : "Creando cuenta...") : (mode === "in" ? "Entrar" : "Crear mi cuenta")}</button>
      </div>
      {!isFirebaseMode && <>
        <div className="muted" style={{ fontSize: 13, margin: "22px 0 10px", textAlign: "center" }}>Cuentas de ejemplo para probar</div>
        <div className="grid">
          <button className="btn ghost" onClick={() => demo("mariana@demo.com", "client")}>Socia: Mariana G. (5 días, 2800 kcal)</button>
          <button className="btn ghost" onClick={() => demo("equipo@moon.demo", "coach")}>Coach: Equipo Moon</button>
          <button className="btn ghost" onClick={() => demo("alex@moon.demo", "coach")}>Admin: Alex R. (Recepcionista)</button>
        </div>
      </>}
      <p className="muted" style={{ fontSize: 11, marginTop: 16, textAlign: "center", lineHeight: 1.5 }}>{isFirebaseMode ? "Tu cuenta y tu progreso se guardan de forma segura con Firebase." : "Modo demo: las cuentas se guardan solo en este dispositivo hasta conectar Firebase. No uses una contraseña que ya uses en otro lado."}</p>
    </div></div>
  );
}

