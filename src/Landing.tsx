import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, Menu, Calendar, Bell, FileText, Dumbbell, Camera, ClipboardList, BarChart3, MessageCircle, Share2, Check } from "lucide-react";
import { PHOTOS, money } from "./store";
import { mondayOf } from "./util";
import Luna from "./Luna";
import { Footer } from "./Guide";
import logoFull from "../img/logo-full.png";
import logoFases from "../img/logo-fases.png";
import gymReal from "../img/gym-1.jpg";
import lunaReal from "../img/luna-real.jpg";

const FEATS = [
  [Dumbbell, "Librería de ejercicios animados", "Más de 800 ejercicios animados, o crea los tuyos de forma ilimitada."],
  [Camera, "Fotos de progreso", "Mira y compara tu progreso con fotos de progreso desde la app."],
  [BarChart3, "Programación y estadísticas avanzadas", "Superseries, dropsets, RIR, RPE, descansos, aproximación, entre otras herramientas."],
  [MessageCircle, "Comunidad Moon", "Un espacio privado para conectar con la comunidad Moon desde un solo lugar."],
  [Share2, "Fotos para redes sociales", "Comparte tus logros en redes sociales."],
  [ClipboardList, "Plan alimenticio", "Tu plan por SMAE o macros, con alimentos, recetas y suplementos."],
  [Star, "Rachas y metas", "Mantén tu motivación con un objetivo semanal y construye rachas."],
  [Bell, "Recordatorios y motivación", "La app te recuerda entrenar y te motiva a seguir."],
] as const;
const PLANS = [
  { n: "Mensual", p: 850, per: "al mes", eq: "", note: "Sin plazos forzosos", incl: ["Acceso completo a instalaciones", "Atención personalizada", "Comunidad, activaciones y eventos", "Merch Moon"] },
  { n: "Anual Estándar", p: 9500, per: "al año", eq: "$792 al mes", note: "Ahorra $700 vs. pagar mes a mes", incl: ["Acceso completo a instalaciones", "Atención personalizada", "Comunidad, activaciones y eventos", "Mejor valor anual", "Merch Moon"] },
  { n: "Anual Plus", p: 10000, per: "al año", eq: "$833 al mes", note: "Ahorra $200 vs. pagar mes a mes", incl: ["Acceso completo a instalaciones", "Atención personalizada", "Comunidad, activaciones y eventos · Preferente", "Mejor valor anual", "24 invitados al año", "Aliados Moon · Preferente", "Merch Moon · Preferente"] },
];
const FAQ = [
  ["¿Dónde está Moon?", "En San Telmo Town Center, Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, Aguascalientes, CP 20115."],
  ["¿Cuánto cuesta la membresía?", "Mensual $850 al mes, Anual Estándar $9,500 al año y Anual Plus $10,000 al año. Precio de inscripción $500. No contamos con daypass. Las membresías reales se confirman en recepción."],
  ["¿Cómo empiezo?", "Crea tu cuenta y empieza con tu rutina de 5 días y tu plan alimenticio. O entra con la cuenta demo de Mariana G. para ver la app."],
  ["¿La app funciona sin internet?", "Sí, se agrega a tu pantalla de inicio y funciona sin internet."],
  ["¿Qué es Luna?", "Luna es la asistente de Moon dentro de la app: responde dudas sobre membresías, rutinas y el club."],
  ["¿Cómo contacto con Moon?", "Por Instagram @moonwellnessclub.ags o al correo designmediamwc@gmail.com."],
];

export function PhoneHome() {
  // Semana real (lunes a domingo de la semana actual), no fechas fijas:
  // la maqueta anterior decía Lun 13 … Dom 19 aunque el 13 de diciembre
  // de 2026 cae domingo.
  const mon = mondayOf(new Date());
  const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
  return (
    <div className="phone"><div className="notch" /><div style={{ padding: "40px 16px 16px" }}>
      <div className="row"><img src={logoFases} alt="Moon" style={{ height: 13, display: "block" }} /><div className="sp" /><Calendar size={16} /><Bell size={16} /></div>
      <div className="days">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d, i) => { const dt = new Date(mon); dt.setDate(dt.getDate() + i); const isToday = +dt === +todayMid; const past = +dt < +todayMid; return <div key={d} className={"day" + (past ? " done" : "") + (isToday ? " today" : "")}>{d}<span>{past ? "✓" : dt.getDate()}</span></div>; })}</div>
      <b>Entrenamiento</b>
      <div className="card" style={{ padding: 6, marginTop: 8 }}>
        <div className="muted" style={{ fontSize: 10, padding: "6px 10px" }}>Aumento de masa muscular</div>
        {["Fuerza para empezar", "Empuje", "Jalón", "Pierna", "Glúteo"].map(n => <div key={n} className="item" style={{ padding: "11px 8px" }}><span className="ico"><Dumbbell size={16} /></span><b style={{ fontSize: 13 }}>{n}</b><span className="sp" />›</div>)}
      </div>
      <b style={{ display: "block", marginTop: 14 }}>Otros recursos</b>
      <div className="item" style={{ padding: "11px 8px" }}><span className="ico"><FileText size={16} /></span>Plan alimenticio<span className="sp" />›</div>
      <div className="prog" style={{ position: "static", width: "auto", marginTop: 6 }}><div><b style={{ fontSize: 12 }}>Tu rutina de hoy</b><div style={{ fontSize: 10 }}>Fuerza para empezar · 6 ejercicios</div></div><span className="sp" /><b style={{ fontSize: 15 }}>Empezar</b></div>
    </div></div>
  );
}
function PhoneNutri() {
  return (
    <div className="phone"><div className="notch" /><div style={{ padding: "40px 16px 16px" }}>
      <b>Objetivo calórico</b>
      <div className="card row" style={{ marginTop: 8, gap: 8, padding: 12 }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", border: "7px solid #dec28f", borderTopColor: "#e8a33d", borderLeftColor: "#8a6435", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800, textAlign: "center" }}>2,800<br />kcal</div>
        {[["200g", "Prot"], ["300g", "Carbs"], ["89g", "Gras"]].map(([a, b]) => <div key={b} style={{ fontSize: 11, textAlign: "center", flex: 1 }}><b>{a}</b><br /><span className="muted">{b}</span></div>)}
      </div>
      <b style={{ display: "block", marginTop: 14 }}>Comida del día</b>
      {[["Desayuno", "8:00 AM", 462], ["Colación", "10:30 AM", 141], ["Comida", "2:00 PM", 561]].map(([n, t, k]) => <div key={n as string} className="card" style={{ padding: 12, marginTop: 8, fontSize: 12 }}><div className="row"><b>{n}</b><span className="muted">{t}</span><span className="sp" /><span className="muted">~{k} kcal</span></div></div>)}
      <div className="card" style={{ padding: 12, marginTop: 8, fontSize: 12 }}><div className="row"><b>Cena</b><span className="muted">8:00 PM</span><span className="sp" /><span className="muted">~358 kcal</span></div><div className="muted" style={{ margin: "6px 0" }}>2 opciones posibles</div><img src={PHOTOS.food1} style={{ width: 70, height: 70, borderRadius: "50%", objectFit: "cover", float: "right" }} /></div>
    </div></div>
  );
}
function PhonePay() {
  return (
    <div className="phone" style={{ background: "var(--card)" }}><div className="notch" /><div style={{ padding: "60px 18px 24px", textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "center" }}><span style={{ background: "#090909", borderRadius: 14, padding: "10px 14px", display: "inline-block" }}><img src={logoFull} alt="Moon Wellness Club" style={{ height: 34, display: "block" }} /></span></div>
      <p style={{ margin: "16px 0", fontSize: 13 }}>Moon te invita a suscribirte para comenzar</p>
      <div className="muted" style={{ fontSize: 13 }}>Mensual</div><b style={{ fontSize: 26 }}>$850 al mes</b>
      <p className="muted" style={{ fontSize: 11, lineHeight: 1.5 }}>Incluye tu rutina de 5 días, tu plan alimenticio y el seguimiento de tu progreso.</p>
      <div style={{ height: 70 }} /><Link to="/pay" className="btn dark block">Comenzar ahora</Link>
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
  const [plan, setPlan] = useState(0);
  const p = PLANS[plan];
  return (
    <div>
      <Luna />
      <nav className="nav"><Link to="/" className="logo" aria-label="Moon Wellness Club"><img src={logoFull} alt="Moon Wellness Club" style={{ height: 28, display: "block" }} /></Link><div className="sp" /><Link to="/login" className="btn ghost sm">Iniciar sesión</Link><button onClick={() => setMenu(m => !m)} aria-label="menú"><Menu size={22} /></button>
        {menu && <div className="card" style={{ position: "absolute", top: 64, left: 0, right: 0, borderRadius: 24, padding: 22, textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,.12)" }}>{[["Cómo empezar hoy", "/empezar"], ["Funcionalidades", "/funcionalidades"], ["Nutrición", "#nutricion"], ["Para quién es", "#paraquien"], ["Cómo empezar", "/empezar"], ["Precios", "#precios"], ["Nosotros", "#nosotros"], ["Recursos", "#recursos"]].map(([t, h]) => <a key={t} href={h} onClick={() => setMenu(false)} style={{ display: "block", padding: "12px 0", fontWeight: 500 }}>{t}</a>)}<Link to="/login" className="btn block" style={{ marginTop: 10 }}>Crear mi cuenta</Link></div>}</nav>
      <section className="sec hero moon-hero-bg">
        <span className="pill"><Star size={15} fill="#e8a33d" color="#e8a33d" /> Music, Gym &amp; Design | Solo en Moon!</span>
        <h1 className="h1">No es solo entrenar. Es pertenecer a algo diferente.</h1>
        <p className="sub">Tu rutina de 5 días, tu plan alimenticio y tu comunidad, en una sola app. Moon Wellness Club, en San Telmo Town Center, Aguascalientes.</p>
        <div style={{ marginTop: 34 }}><Link to="/login" className="btn">Crear mi cuenta</Link></div>
        <div className="moon-club-photo"><img src={gymReal} alt="Interior de Moon Wellness Club en San Telmo Town Center, Aguascalientes" /><div className="cap"><img src={logoFases} alt="Fases de Moon" /><span>San Telmo Town Center · Ags.</span></div></div>
        <div style={{ marginTop: 48 }} className="float"><PhoneHome /></div>
      </section>
      <section className="sec" id="como" style={{ paddingTop: 20, paddingBottom: 20 }}><h2>Cómo funciona</h2><p className="sub">De cero a tu primer entrenamiento registrado en 5 minutos.</p>
        <div className="feat">{[["1", "Crea tu cuenta", "Como socia o socio de Moon, o como parte del equipo."], ["2", "Instálala en tu celular", "Se agrega a tu pantalla de inicio y funciona sin internet."], ["3", "Anota tus pesos", "Botones grandes por serie, con lo que hiciste la sesión pasada."], ["4", "Mira tu progreso", "Récords, racha semanal, dieta y fotos en un solo lugar."]].map(([n, t, d]) => <div className="card" key={n} style={{ minHeight: 160 }}><div className="ico" style={{ background: "var(--lime)", color: "#171208", fontWeight: 800, borderRadius: "50%" }}>{n}</div><h3 style={{ marginTop: 14 }}>{t}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p></div>)}</div>
        <div className="row" style={{ justifyContent: "center", marginTop: 26, flexWrap: "wrap" }}><Link to="/login" className="btn">Empezar hoy</Link><Link to="/empezar" className="btn ghost">Ver la guía completa</Link></div></section>
      <section className="sec"><h2>Tu app de entrenamiento en Moon</h2><p className="sub">Tu rutina con cientos de ejercicios animados, en tu app con el logo y los colores de Moon.</p><div style={{ marginTop: 40 }}><PhoneHome /></div></section>
      <section className="sec" id="nutricion"><h2>Crea planes nutricionales en minutos</h2><p className="sub">Tu plan alimenticio por SMAE o macros, con tus comidas, recetas y suplementos.</p><div style={{ marginTop: 40 }}><PhoneNutri /></div></section>
      <section className="sec"><h2>Tu membresía, sin fricción</h2><p className="sub">Tu membresía y tu progreso en la app, sin vueltas.</p><div style={{ marginTop: 40 }}><PhonePay /></div></section>
      <section className="sec" id="funciones">
        <div style={{ color: "var(--lime-d)", fontWeight: 600 }}>Funcionalidades</div><h2 style={{ marginTop: 8 }}>Herramientas pensadas para tu día a día</h2>
        <div className="feat">{FEATS.map(([I, t, d]) => <div className="card" key={t}><I size={28} /><h3 style={{ marginTop: 16 }}>{t}</h3><p className="muted" style={{ lineHeight: 1.55 }}>{d}</p></div>)}</div>
        <div style={{ marginTop: 50 }}><PhoneProg /></div>
        <p style={{ marginTop: 40, fontWeight: 600 }}>La app mejora cada mes, con ideas de la comunidad Moon</p>
        <Link to="/funcionalidades" className="btn ghost" style={{ marginTop: 16 }}>Explorar todas las funcionalidades</Link>
      </section>
      <section className="sec" id="paraquien">
        <h2>Hecha para entrenar a tu ritmo</h2>
        <div className="chips" style={{ justifyContent: "center", marginTop: 20 }}>{["Fuerza", "Nutrición", "Comunidad", "Progreso", "Music, Gym & Design"].map(x => <span key={x} className="chip">{x}</span>)}</div>
        <div className="feat" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }}>
          <div className="card"><h3>Tu rutina de 5 días</h3><p className="muted">Rutinas con ejercicios animados, pesos y descansos guiados: Fuerza para empezar, Empuje, Jalón, Pierna y Glúteo.</p></div>
          <div className="card"><h3>Tu progreso, visible</h3><p className="muted">Récords, racha semanal, dieta y fotos en un solo lugar. Y las fases de Luna por tus visitas.</p></div>
        </div>
      </section>
      <section className="sec" id="nosotros"><h2>¿Quieres entrenar en Moon?</h2><p className="sub">Déjanos tus datos y el equipo Moon se pondrá en contacto contigo.</p><div style={{ marginTop: 22 }}><Link to="/form" className="btn ghost">Quiero entrenar en Moon</Link></div></section>
      <section className="sec" id="precios">
        <h2>¿Cuánto cuesta?</h2>
        <div className="chips" style={{ justifyContent: "center", marginTop: 20 }}>{PLANS.map((pl, i) => <button key={pl.n} className={"chip" + (i === plan ? " on" : "")} onClick={() => setPlan(i)}>{pl.n}</button>)}</div>
        <div className="price">
          <div className="muted">{p.n}</div>
          <div><b style={{ fontSize: 44 }}>${p.p.toLocaleString("es-MX")}</b> <span className="muted">MXN {p.per}</span>{p.eq ? <span className="muted" style={{ fontSize: 13 }}> · {p.eq}</span> : null}</div>
          <Link to="/login" className="btn block" style={{ margin: "18px 0 8px" }}>Crear mi cuenta</Link>
          <div className="muted" style={{ fontSize: 13, textAlign: "center" }}>{p.note}</div>
          <b style={{ display: "block", margin: "22px 0 10px" }}>Todo incluido</b>
          {p.incl.map(x => <div key={x} className="row" style={{ padding: "5px 0", fontSize: 14 }}><Check size={16} color="#e8a33d" />{x}</div>)}
          <div className="muted" style={{ fontSize: 12, marginTop: 16 }}>Precio de inscripción $500. No contamos con daypass. Beneficios sujetos a políticas y disponibilidad.</div>
        </div>
      </section>
      <section className="sec"><img src={lunaReal} alt="Luna Moon Wellness Club" style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover", margin: "0 auto 18px", display: "block", border: "1px solid var(--line)" }} /><h2 className="h1" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Moon se adapta a cómo entrenas hoy y crece contigo</h2><p className="sub">Aquí cada detalle importa. Aquí The Fit Matters.</p></section>
      <section className="sec" style={{ paddingTop: 20 }}><h2>Preguntas frecuentes</h2><div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>
      <section className="sec"><h2 className="h1" style={{ fontSize: "clamp(26px,4vw,40px)" }}>Empieza a entrenar en Moon</h2><div style={{ marginTop: 30 }}><Link to="/login" className="btn">Crear mi cuenta</Link></div>
        <p className="muted" style={{ marginTop: 40, fontSize: 13 }}>Ver la demo: <Link to="/app" style={{ textDecoration: "underline" }}>abrir la app</Link> · {money(850)} Membresía Mensual de ejemplo</p></section>
      <Footer />
    </div>
  );
}
