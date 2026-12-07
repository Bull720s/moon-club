import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logoFull from "../img/logo-full.png";

type Prompt = Event & { prompt: () => Promise<void> };

const STEPS = [
  ["1", "Crea tu cuenta", "Entra a Iniciar sesión y toca Crear cuenta. Elige Soy cliente si vas a entrenar, o Soy coach si eres parte del equipo Moon."],
  ["2", "Instala la app en tu celular", "iPhone: abre el sitio en Safari, toca Compartir y luego Agregar a pantalla de inicio. Android: abre en Chrome y toca Instalar app. Queda como una app más y funciona sin internet."],
  ["3", "Abre tu rutina del día", "En Hoy ves qué te toca. Toca Empezar para abrir el entrenamiento."],
  ["4", "Anota tus pesos", "Cada serie tiene botones grandes para el peso y las repeticiones. A la izquierda ves lo que hiciste la sesión pasada. Toca la palomita al terminar la serie y empieza el descanso."],
  ["5", "Termina y mira tu progreso", "Al terminar ves tu volumen y tus récords. En Progreso están tus pesos máximos, tu racha semanal y tus fotos. En Logros están tu fase lunar y tus puntos."],
  ["6", "Tu dieta y tus recursos", "En Hoy abre Plan alimenticio para ver tus comidas y recetas, y Biblioteca para las guías del equipo Moon."],
];

export default function Guide() {
  const [ev, setEv] = useState<Prompt | null>(null);
  useEffect(() => { const h = (e: Event) => { e.preventDefault(); setEv(e as Prompt); }; window.addEventListener("beforeinstallprompt", h); return () => window.removeEventListener("beforeinstallprompt", h); }, []);
  return (
    <div className="shell" style={{ alignItems: "start" }}><div style={{ width: 620, maxWidth: "100%", padding: "20px 4px 60px" }}>
      <Link to="/" className="logo" style={{ marginBottom: 20 }}><img src={logoFull} alt="Moon Wellness Club" style={{ height: 28, display: "block" }} /></Link>
      <h1 className="h1" style={{ fontSize: "clamp(30px,6vw,46px)" }}>Empieza hoy mismo</h1>
      <p className="muted" style={{ margin: "10px 0 22px", lineHeight: 1.6 }}>Así funciona la app de Moon. En 5 minutos tienes tu rutina, tu dieta y tu registro de pesos en el celular.</p>
      <div className="row" style={{ flexWrap: "wrap", marginBottom: 26 }}>
        <Link to="/login" className="btn">Crear mi cuenta</Link>
        <Link to="/app" className="btn ghost">Abrir la app</Link>
        {ev && <button className="btn dark" onClick={() => ev.prompt()}>Instalar en este dispositivo</button>}
      </div>
      {STEPS.map(([n, t, d]) => <div key={n} className="card" style={{ marginBottom: 12, borderRadius: 24, display: "flex", gap: 16 }}>
        <div className="ico" style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--lime)", color: "#171208", fontWeight: 800, fontSize: 18 }}>{n}</div>
        <div><b style={{ fontSize: 18 }}>{t}</b><p className="muted" style={{ marginTop: 4, lineHeight: 1.6, fontSize: 15 }}>{d}</p></div></div>)}
      <div className="card" style={{ borderRadius: 24, marginTop: 18 }}><b>Para probar ya</b><p className="muted" style={{ margin: "6px 0 12px", fontSize: 14, lineHeight: 1.6 }}>En Iniciar sesión hay una cuenta de ejemplo: Mariana G., con rutina de 5 días y dieta de 2800 kcal. O crea la tuya y empieza desde cero.</p><Link to="/login" className="btn sm">Ir a iniciar sesión</Link></div>
    </div></div>
  );
}

export function Footer() {
  const col = (t: string, items: [string, string][]) => <div><b style={{ display: "block", marginBottom: 12 }}>{t}</b>{items.map(([l, h]) => (h.startsWith("/") || h.startsWith("#") ? <Link key={l} to={h} className="muted" style={{ display: "block", padding: "6px 0" }}>{l}</Link> : <a key={l} href={h} className="muted" style={{ display: "block", padding: "6px 0" }}>{l}</a>))}</div>;
  return (
    <footer style={{ borderTop: "1px solid var(--line)", padding: "50px 20px 30px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div className="logo" style={{ marginBottom: 12 }}><img src={logoFull} alt="Moon Wellness Club" style={{ height: 32, display: "block" }} /></div>
        <div className="muted" style={{ fontSize: 14, marginBottom: 30 }}>No es solo entrenar. Es pertenecer a algo diferente.</div>
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 28 }}>
          {col("Plataforma", [["Precios", "/#precios"], ["Para quién es", "/#paraquien"], ["Nosotros", "/#nosotros"]])}
          {col("Funcionalidades", [["Ver todas", "/funcionalidades"], ["Nutrición", "/#nutricion"], ["Librería de ejercicios animados", "/#funciones"], ["Fotos de progreso", "/#funciones"], ["¿Quieres entrenar en Moon?", "/form"]])}
          {col("Contacto", [["Instagram @moonwellnessclub.ags", "https://www.instagram.com/moonwellnessclub.ags/"], ["designmediamwc@gmail.com", "mailto:designmediamwc@gmail.com"], ["Ver en el mapa", "https://maps.app.goo.gl/43zRnn5AQNuavpQa7"]])}
        </div>
        <div className="muted" style={{ fontSize: 12, marginTop: 36 }}>© 2026 Moon Wellness Club · San Telmo Town Center, Aguascalientes</div>
      </div>
    </footer>
  );
}
