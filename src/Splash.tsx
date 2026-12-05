import { useEffect, useState } from "react";
import logoFull from "../img/logo-full.png";

/** Pantalla de arranque: se muestra una vez por sesión del navegador. */
export default function Splash() {
  const [on, setOn] = useState(() => !sessionStorage.getItem("moon-splash"));
  useEffect(() => { if (!on) return; sessionStorage.setItem("moon-splash", "1"); const t = setTimeout(() => setOn(false), 1700); return () => clearTimeout(t); }, [on]);
  if (!on) return null;
  return <div className="splash" onClick={() => setOn(false)} aria-hidden="true">
    <div className="sp-orb" />
    <div style={{ position: "relative" }}><img src={logoFull} alt="Moon Wellness Club" style={{ width: 220, maxWidth: "70vw", display: "block" }} /></div>
    <div className="sp-tag">No es solo entrenar. Es pertenecer a algo diferente.</div>
  </div>;
}
