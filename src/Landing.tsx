import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Menu, Calendar, Bell, FileText, Dumbbell, Camera, BarChart3, MessageCircle, Share2, Check, Moon, MapPin, AtSign, Mail, Utensils, WifiOff } from "lucide-react";
import { PHOTOS } from "./store";
import Luna from "./Luna";
import { Footer } from "./Guide";
import gym1 from "../img/gym-1.jpg";
import fases from "../img/logo-fases.png";

/** Rutinas reales de Moon (las 5 plantillas del club). */
const ROUTINES = [
  ["Fuerza para empezar", "Cuerpo completo en máquinas, ideal si estás empezando.", "6 ejercicios"],
  ["Empuje", "Pecho, hombro y tríceps.", "6 ejercicios"],
  ["Jalón", "Espalda y bíceps.", "6 ejercicios"],
  ["Pierna", "Cuádriceps, femorales y gemelos.", "6 ejercicios"],
  ["Glúteo", "Glúteo y pierna posterior.", "6 ejercicios"],
];
const PHASES = [
  ["Luna nueva", "0 visitas", "Tu primera visita enciende la primera fase."],
  ["Creciente", "6 visitas", "Ya llevas tus primeras visitas. Sigue así."],
  ["Cuarto", "20 visitas", "Mitad luz, mitad constancia."],
  ["Gibosa", "45 visitas", "Casi completa. Se nota tu disciplina."],
  ["Luna llena", "90 visitas", "Ciclo completo. Constancia total."],
];
const PLANS = [
  { n: "Mensual", big: "$850", per: "al mes", eq: "", save: "", desc: "Acceso completo a las instalaciones y a la app de Moon." },
  { n: "Anual Estándar", big: "$9,500", per: "al año", eq: "$792 al mes", save: "Ahorra $700 al año", desc: "Todo lo del plan Mensual por un año." },
  { n: "Anual Plus", big: "$10,000", per: "al año", eq: "$833 al mes", save: "Ahorra $200 al año", desc: "Todo lo del Anual Estándar, con beneficios preferentes." },
];
const BENEFITS: [string, (string | null)[]][] = [
  ["Acceso completo a instalaciones", ["✓", "✓", "✓"]],
  ["Atención personalizada", ["✓", "✓", "✓"]],
  ["Comunidad, activaciones y eventos", ["Acceso", "Acceso", "Preferente"]],
  ["Mejor valor anual", [null, "✓", "✓"]],
  ["Invitados", [null, null, "24 al año"]],
  ["Aliados Moon", ["Selectos", "Selectos", "Preferente"]],
  ["Merch Moon", ["Acceso", "Acceso", "Preferente"]],
];
const FEATS = [
  [Dumbbell, "Rutinas Moon de 5 días", "Fuerza para empezar, Empuje, Jalón, Pierna y Glúteo, con registro de peso y reps por serie."],
  [BarChart3, "Progreso real", "Récords, volumen por músculo, racha semanal y recuento anual en un solo lugar."],
  [Utensils, "Plan alimenticio", "Comidas y recetas con macros, y registro de lo que comes cada día."],
  [Camera, "Fotos de progreso", "Compara tus fotos y mira cómo cambia tu cuerpo mes a mes."],
  [MessageCircle, "Comunidad y chat", "Comparte tus logros y habla con el equipo Moon desde la app."],
  [Moon, "Fases de Luna y premios", "10 puntos por visita. Sube de fase lunar y canjea premios en recepción."],
  [Share2, "Comparte tus logros", "Genera una imagen de tu entreno lista para redes sociales."],
  [WifiOff, "Funciona sin internet", "Tu rutina y tus pesos, disponibles aunque no tengas conexión."],
] as const;
const FAQ = [
  ["¿Dónde está Moon?", "En San Telmo Town Center, Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, Aguascalientes, CP 20115."],
  ["¿Cuánto cuesta la membresía?", "Mensual $850 al mes, Anual Estándar $9,500 al año y Anual Plus $10,000 al año. Los precios se confirman en recepción."],
  ["¿Cómo funcionan los puntos y las fases?", "Ganas 10 puntos por cada visita. Tus visitas te suben de fase lunar: Luna nueva, Creciente, Cuarto, Gibosa y Luna llena. Los puntos se canjean por premios en recepción."],
  ["¿La app funciona sin internet?", "Sí. Se instala en tu celular desde el navegador y tu rutina y tus pesos están disponibles sin conexión."],
  ["¿Necesito ser socia o socio para usar la app?", "La app es para los socios de Moon. Puedes entrar con la cuenta demo desde Iniciar sesión para ver cómo funciona, o escribirnos por Instagram @moonwellnessclub.ags."],
];

export function PhoneHome() {
  return (
    <div className="phone"><div className="notch" /><div style={{ padding: "40px 16px 16px" }}>
      <div className="row"><div className="logo"><i style={{ width: 30, height: 30 }}>M</i></div><div className="sp" /><Calendar size={16} /><Bell size={16} /></div>
      <div className="days">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d, i) => <div key={d} className={"day" + (i === 1 || i === 2 ? " done" : "") + (i === 2 ? " today" : "")}>{d}<span>{i === 1 || i === 2 ? "✓" : 12 + i + 1}</span></div>)}</div>
      <b>Entrenamiento</b>
      <div className="card" style={{ padding: 6, marginTop: 8 }}>
        <div className="muted" style={{ fontSize: 10, padding: "6px 10px" }}>Moon · 5 días</div>
        {["Fuerza para empezar", "Empuje", "Jalón", "Pierna", "Glúteo"].map(n => <div key={n} className="item" style={{ padding: "11px 8px" }}><span className="ico"><Dumbbell size={16} /></span><b style={{ fontSize: 13 }}>{n}</b><span className="sp" />›</div>)}
      </div>
      <b style={{ display: "block", marginTop: 14 }}>Otros recursos</b>
      <div className="item" style={{ padding: "11px 8px" }}><span className="ico"><FileText size={16} /></span>Plan alimenticio<span className="sp" />›</div>
      <div className="prog" style={{ position: "static", width: "auto", marginTop: 6 }}><div><b style={{ fontSize: 12 }}>Rutina en progreso</b><div style={{ fontSize: 10 }}>6 ejercicios restantes</div></div><span className="sp" /><b style={{ fontSize: 22 }}>01:06</b></div>
    </div></div>
  );
}
function PhoneNutri() {
  return (
    <div className="phone"><div className="notch" /><div style={{ padding: "40px 16px 16px" }}>
      <b>Objetivo calórico</b>
      <div className="card row" style={{ marginTop: 8, gap: 8, padding: 12 }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", border: "7px solid #4b8bef", borderTopColor: "#ef4b6c", borderLeftColor: "#f2b632", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800, textAlign: "center" }}>1,600<br />kcal</div>
        {[["120g", "Prot"], ["180g", "Carbs"], ["44g", "Gras"]].map(([a, b]) => <div key={b} style={{ fontSize: 11, textAlign: "center", flex: 1 }}><b>{a}</b><br /><span className="muted">{b}</span></div>)}
      </div>
      <b style={{ display: "block", marginTop: 14 }}>Comida del día</b>
      {[["Desayuno", "8:00 AM", 462], ["Colación", "10:30 AM", 141], ["Comida", "2:00 PM", 561]].map(([n, t, k]) => <div key={n as string} className="card" style={{ padding: 12, marginTop: 8, fontSize: 12 }}><div className="row"><b>{n}</b><span className="muted">{t}</span><span className="sp" /><span className="muted">~{k} kcal</span></div></div>)}
      <div className="card" style={{ padding: 12, marginTop: 8, fontSize: 12 }}><div className="row"><b>Cena</b><span className="muted">8:00 PM</span><span className="sp" /><span className="muted">~358 kcal</span></div><div className="muted" style={{ margin: "6px 0" }}>2 opciones posibles</div><img src={PHOTOS.food1} style={{ width: 70, height: 70, borderRadius: "50%", objectFit: "cover", float: "right" }} /></div>
    </div></div>
  );
}
function PhonePlan() {
  return (
    <div className="phone" style={{ background: "var(--card)" }}><div className="notch" /><div style={{ padding: "60px 18px 24px", textAlign: "center" }}>
      <div className="logo" style={{ justifyContent: "center" }}><i style={{ width: 70, height: 70, borderRadius: 20, fontSize: 30 }}>M</i></div>
      <p style={{ margin: "16px 0", fontSize: 13 }}>Tu membresía en Moon Wellness Club</p>
      <div className="muted" style={{ fontSize: 13 }}>Mensual</div><b style={{ fontSize: 26 }}>$850 al mes</b>
      <div style={{ color: "#b97f22", fontSize: 11, margin: "8px 0" }}>Membresía de ejemplo · modo demostración</div>
      <p className="muted" style={{ fontSize: 11, lineHeight: 1.5 }}>Acceso completo a las instalaciones y a la app de Moon. Sin cobros reales en esta demo.</p>
      <div style={{ height: 70 }} /><Link to="/login" className="btn dark block">Crear mi cuenta</Link>
    </div></div>
  );
}
function PhoneProg() {
  return (
    <div className="phone"><div className="notch" /><div style={{ padding: "44px 14px 14px" }}>
      <div className="row"><span>‹</span><b style={{ flex: 1, textAlign: "center", fontSize: 13 }}>Foto de progreso</b></div>
      <div className="chips" style={{ margin: "12px 0", fontSize: 11 }}>{["Frontal", "Izquierda", "Derecha", "Trasera"].map((x, i) => <span key={x} className={"chip" + (i === 0 ? " on" : "")} style={{ padding: "6px 9px", fontSize: 11 }}>{x}</span>)}</div>
      <div className="row" style={{ gap: 4 }}><img src={PHOTOS.gym12} style={{ width: "50%", height: 220, objectFit: "cover", borderRadius: 8 }} /><img src={PHOTOS.gym5} style={{ width: "50%", height: 220, objectFit: "cover", borderRadius: 8 }} /></div>
      <div className="row" style={{ margin: "10px 0", gap: 6 }}><span className="chip" style={{ flex: 1, textAlign: "center" }}>Vista única</span><span className="chip on" style={{ flex: 1, textAlign: "center" }}>Comparar</span></div>
    </div></div>
  );
}

export default function Landing() {
  const [menu, setMenu] = useState(false);
  return (
    <div>
      <Luna />
      <nav className="nav"><div className="logo"><i>M</i>Moon</div><div className="sp" /><Link to="/login" className="btn ghost sm">Iniciar sesión</Link><button onClick={() => setMenu(m => !m)} aria-label="menú"><Menu size={22} /></button>
        {menu && <div className="card" style={{ position: "absolute", top: 64, left: 0, right: 0, borderRadius: 24, padding: 22, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,.12)" }}>{[["Cómo empezar hoy", "/empezar"], ["Funcionalidades", "/funcionalidades"], ["Rutinas", "#rutinas"], ["Fases de Luna", "#fases"], ["Membresías", "#membresias"], ["Contacto", "#contacto"]].map(([t, h]) => <a key={t} href={h} onClick={() => setMenu(false)} style={{ display: "block", padding: "12px 0", fontWeight: 500 }}>{t}</a>)}<Link to="/login" className="btn block" style={{ marginTop: 10 }}>Crear mi cuenta</Link></div>}</nav>
      <section className="sec hero">
        <span className="pill"><Star size={15} fill="#f2b632" color="#f2b632" /> Moon Wellness Club · Aguascalientes</span>
        <h1 className="h1">No es solo entrenar. Es pertenecer a algo diferente.</h1>
        <p className="sub">Music, Gym &amp; Design | Solo en Moon! Tu rutina, tu progreso, tus puntos y tu comunidad en una sola app.</p>
        <div style={{ marginTop: 34 }}><Link to="/login" className="btn">Crear mi cuenta</Link></div>
        <div style={{ marginTop: 60 }} className="float"><PhoneHome /></div>
      </section>
      <section className="sec" id="como" style={{ paddingTop: 20, paddingBottom: 20 }}><h2>Cómo funciona</h2><p className="sub">De cero a tu primer entrenamiento registrado en 5 minutos.</p>
        <div className="feat">{[["1", "Crea tu cuenta", "Como socia o socio de Moon para entrenar con tu rutina."], ["2", "Instálala en tu celular", "Se agrega a tu pantalla de inicio y funciona sin internet."], ["3", "Anota tus pesos", "Botones grandes por serie, con lo que hiciste la sesión pasada."], ["4", "Mira tu progreso", "Récords, racha semanal, fases de Luna, dieta y fotos en un solo lugar."]].map(([n, t, d]) => <div className="card" key={n} style={{ minHeight: 160 }}><div className="ico" style={{ background: "var(--lime)", color: "#171208", fontWeight: 800, borderRadius: "50%" }}>{n}</div><h3 style={{ marginTop: 14 }}>{t}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p></div>)}</div>
        <div className="row" style={{ justifyContent: "center", marginTop: 26, flexWrap: "wrap" }}><Link to="/login" className="btn">Empezar hoy</Link><Link to="/empezar" className="btn ghost">Ver la guía completa</Link></div></section>
      <section className="sec" id="rutinas">
        <h2>Las rutinas de Moon</h2><p className="sub">Cinco días, cinco enfoques. Las mismas rutinas que entrenas en el club.</p>
        <div className="feat">{ROUTINES.map(([n, d, c]) => <div className="card" key={n}><div className="ico" style={{ background: "var(--lime)", color: "#171208", borderRadius: "50%" }}><Dumbbell size={20} /></div><h3 style={{ marginTop: 14 }}>{n}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p><p className="muted" style={{ fontSize: 12, marginTop: 8 }}>{c}</p></div>)}</div>
      </section>
      <section className="sec" id="fases">
        <h2>Tu constancia tiene fases</h2><p className="sub">10 puntos por visita. Cada fase es un nivel de constancia, y tus puntos se canjean por premios en recepción.</p>
        <img src={fases} alt="Fases de la luna" style={{ width: "min(420px, 90%)", display: "block", margin: "18px auto 4px" }} />
        <div className="feat">{PHASES.map(([n, v, d]) => <div className="card" key={n}><div className="ico" style={{ background: "var(--lime)", color: "#171208", borderRadius: "50%" }}><Moon size={20} /></div><h3 style={{ marginTop: 14 }}>{n}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p><p className="muted" style={{ fontSize: 12, marginTop: 8 }}>{v}</p></div>)}</div>
      </section>
      <section className="sec" id="nutricion"><h2>Tu plan alimenticio en minutos</h2><p className="sub">Comidas por macros, recetas y registro diario, todo dentro de la app.</p><div style={{ marginTop: 40 }}><PhoneNutri /></div></section>
      <section className="sec" id="funciones">
        <div style={{ color: "var(--lime)", fontWeight: 600 }}>Funcionalidades</div><h2 style={{ marginTop: 8 }}>Todo lo de Moon, en tu celular</h2>
        <div className="feat">{FEATS.map(([I, t, d]) => <div className="card" key={t}><I size={28} /><h3 style={{ marginTop: 16 }}>{t}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p></div>)}</div>
        <div style={{ marginTop: 50 }}><PhoneProg /></div>
        <p style={{ marginTop: 40, fontWeight: 600 }}>Aquí cada detalle importa. Aquí The Fit Matters.</p>
        <Link to="/funcionalidades" className="btn ghost" style={{ marginTop: 16 }}>Explorar todas las funcionalidades</Link>
      </section>
      <section className="sec" id="membresias">
        <h2>Membresías</h2><p className="sub">Elige cómo quieres pertenecer. Los precios se confirman en recepción.</p>
        <div className="feat">{PLANS.map(p => <div className="card" key={p.n}><h3>{p.n}</h3><div style={{ marginTop: 10 }}><b style={{ fontSize: 34 }}>{p.big}</b> <span className="muted">{p.per}</span></div>{p.eq && <div className="muted" style={{ fontSize: 13 }}>{p.eq}{p.save ? ` · ${p.save}` : ""}</div>}<p className="muted" style={{ marginTop: 10, lineHeight: 1.55 }}>{p.desc}</p></div>)}</div>
        <div className="card" style={{ marginTop: 20, padding: 6, overflowX: "auto" }}><table className="cmp" style={{ width: "100%", borderCollapse: "collapse" }}><thead><tr><th style={{ textAlign: "left", padding: 12 }}>Beneficios</th><th style={{ padding: 12 }}>Mensual</th><th style={{ padding: 12 }}>Anual Est.</th><th style={{ padding: 12 }}>Anual Plus</th></tr></thead><tbody>{BENEFITS.map(([b, vs]) => <tr key={b}><td style={{ padding: 12, fontSize: 14 }}>{b}</td>{vs.map((v, i) => <td key={i} style={{ padding: 12, textAlign: "center", fontSize: 14 }}>{v === "✓" ? <Check size={16} color="#e8a33d" style={{ display: "inline" }} /> : (v || "—")}</td>)}</tr>)}</tbody></table></div>
        <div style={{ marginTop: 40 }}><PhonePlan /></div>
      </section>
      <section className="sec" id="contacto">
        <h2>El club</h2><p className="sub">Un espacio creado para quienes buscan más: diseño, exclusividad, ambiente y comunidad, en una de las zonas más premium de Aguascalientes.</p>
        <img src={gym1} alt="Moon Wellness Club" style={{ width: "100%", height: 240, objectFit: "cover", borderRadius: 24, marginTop: 26 }} />
        <div className="card" style={{ marginTop: 20 }}>
          <div className="row" style={{ padding: "8px 0", alignItems: "flex-start" }}><MapPin size={18} style={{ flex: "none", marginTop: 2 }} /><div><small className="muted">Dirección</small><div style={{ fontSize: 14 }}>San Telmo Town Center, Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, Aguascalientes, CP 20115</div><a href="https://maps.app.goo.gl/43zRnn5AQNuavpQa7" target="_blank" rel="noopener" style={{ fontSize: 13, textDecoration: "underline" }}>Ver en el mapa</a></div></div>
          <div className="row" style={{ padding: "8px 0" }}><AtSign size={18} style={{ flex: "none" }} /><div><small className="muted">Instagram</small><div style={{ fontSize: 14 }}><a href="https://www.instagram.com/moonwellnessclub.ags/" target="_blank" rel="noopener" style={{ textDecoration: "underline" }}>@moonwellnessclub.ags</a></div></div></div>
          <div className="row" style={{ padding: "8px 0" }}><Mail size={18} style={{ flex: "none" }} /><div><small className="muted">Correo</small><div style={{ fontSize: 14 }}><a href="mailto:designmediamwc@gmail.com" style={{ textDecoration: "underline" }}>designmediamwc@gmail.com</a></div></div></div>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 20 }}><h2>Preguntas frecuentes</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="sec"><h2 className="h1" style={{ fontSize: "clamp(26px,4vw,40px)" }}>No es solo entrenar. Es pertenecer a algo diferente.</h2><div style={{ marginTop: 30 }}><Link to="/login" className="btn">Crear mi cuenta</Link></div>
        <p className="muted" style={{ marginTop: 40, fontSize: 13 }}>¿Solo quieres verla? <Link to="/login" style={{ textDecoration: "underline" }}>Entra con la cuenta demo Mariana G.</Link> desde Iniciar sesión.</p></section>
      <Footer />
    </div>
  );
}
