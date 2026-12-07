import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, Calendar, Bell, FileText, Dumbbell, Camera, ClipboardList, BarChart3, MessageCircle, Share2, Check, ArrowRight, ArrowUpRight, Moon, X, Star, MapPin, Clock } from "lucide-react";
import { mondayOf } from "./util";
import Luna from "./Luna";
import { Footer } from "./Guide";
import { MOON_PHASES } from "./services/moonSchema";
import logoFull from "../img/logo-full.png";
import logoFases from "../img/logo-fases.png";
import gymReal from "../img/gym-1.jpg";
import lunaReal from "../img/luna-real.jpg";

const FEATS = [
  ["01", Dumbbell, "Rutina de 5 días", "Fuerza para empezar, Empuje, Jalón, Pierna y Glúteo con más de 800 ejercicios animados."],
  ["02", BarChart3, "Cargas, RIR y récords", "Anota peso y reps viendo tu sesión anterior, descansos guiados, superseries y dropsets."],
  ["03", ClipboardList, "Plan alimenticio", "Seguimiento por macros o SMAE con tus comidas del día, hidratación y registro rápido."],
  ["04", Camera, "Progreso visual", "Fotos por vista, medidas corporales, mapa muscular y calendario anual de constancia."],
  ["05", MessageCircle, "Comunidad Moon", "Espacio privado del club, anuncios del equipo y chat directo desde un solo lugar."],
  ["06", Share2, "Tarjetas para redes", "Comparte el resumen de tu sesión con volumen, series y récords con la estética Moon."],
] as const;

const PLANS = [
  {
    n: "Mensual",
    p: 850,
    per: "al mes",
    eq: "Sin plazos forzosos",
    hot: false,
    incl: ["Acceso completo a instalaciones", "App Moon (rutina + nutrición + progreso)", "Comunidad, activaciones y eventos", "Fases de Luna y puntos por visita"],
  },
  {
    n: "Anual Estándar",
    p: 9500,
    per: "al año",
    eq: "$792 MXN / mes · ahorras $700",
    hot: true,
    incl: ["Acceso completo a instalaciones por 1 año", "App Moon y seguimiento completo", "Comunidad, activaciones y eventos", "Mejor tarifa mensual", "Merch Moon"],
  },
  {
    n: "Anual Plus",
    p: 10000,
    per: "al año",
    eq: "$833 MXN / mes · beneficios preferentes",
    hot: false,
    incl: ["Todo lo del Anual Estándar", "24 invitados al año", "Activaciones y eventos · Preferente", "Aliados Moon · Preferente", "Merch Moon · Preferente"],
  },
];

const MAPS_URL = "https://maps.app.goo.gl/43zRnn5AQNuavpQa7";

const HOURS = [
  ["Lunes a Viernes", "5:00 a.m. – 11:00 p.m."],
  ["Sábado", "8:00 a.m. – 5:00 p.m."],
  ["Domingo", "9:00 a.m. – 2:00 p.m."],
] as const;

const REVIEWS = [
  {
    who: "Marian S.",
    meta: "Google Maps · 5★",
    text: "Las instalaciones son de muchísima calidad, están limpias y bien cuidadas, y el equipo es muy completo. Lo que realmente hace la diferencia es el staff.",
  },
  {
    who: "Rafael C.",
    meta: "Google Maps · 5★",
    text: "No es solamente que todo esté nuevo, es que además todo está bien pensado, no es el típico lugar sombrío, es una experiencia diferente entrenar ahí.",
  },
  {
    who: "Areli S.",
    meta: "Google Maps · 5★",
    text: "Muy buen gym, el ambiente está súper bien y el lugar tiene todo lo necesario para entrenar a gusto. El personal es amable y las instalaciones están muy bien.",
  },
] as const;

const FAQ = [
  ["¿Dónde está Moon?", "En Plaza San Telmo (San Telmo Town Center), Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, 20115 Aguascalientes, Ags."],
  ["¿Cuáles son los horarios?", "Lunes a viernes de 5:00 a.m. a 11:00 p.m., sábados de 8:00 a.m. a 5:00 p.m. y domingos de 9:00 a.m. a 2:00 p.m. (verificados en Google Maps)."],
  ["¿Cuánto cuesta la membresía?", "Mensual $850 al mes, Anual Estándar $9,500 al año y Anual Plus $10,000 al año. Precio de inscripción $500. No contamos con daypass. Las membresías reales se confirman en recepción."],
  ["¿Cómo empiezo?", "Crea tu cuenta en /login y empieza con tu rutina de 5 días, o entra con la cuenta demo de Mariana G. para recorrer la app."],
  ["¿La app funciona sin internet?", "Sí, se agrega a tu pantalla de inicio en iPhone o Android y funciona sin conexión."],
  ["¿Qué es Luna?", "Luna es la asistente de Moon dentro de la app y el programa de constancia: 10 puntos por visita validada en recepción."],
  ["¿Cómo contacto con Moon?", "Por Instagram @moonwellnessclub.ags o al correo designmediamwc@gmail.com."],
];

const TICKER = ["GIMNASIO BOUTIQUE", "ENFOQUE EN EL DISEÑO Y EXCLUSIVIDAD", "SAN TELMO TOWN CENTER · AGS", "4.6 ★ GOOGLE MAPS", "LUN–VIE 5AM–11PM", "FASES DE LUNA · +10 PTS POR VISITA"];

export function PhoneHome() {
  const mon = mondayOf(new Date());
  const todayMid = new Date(); todayMid.setHours(0, 0, 0, 0);
  return (
    <div className="phone" style={{ borderColor: "#26221b", background: "#090908" }}><div className="notch" /><div style={{ padding: "40px 16px 16px" }}>
      <div className="row"><img src={logoFases} alt="Moon" style={{ height: 13, display: "block" }} /><div className="sp" /><Calendar size={15} color="#dec28f" /><Bell size={15} color="#dec28f" /></div>
      <div className="days">{["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d, i) => { const dt = new Date(mon); dt.setDate(dt.getDate() + i); const isToday = +dt === +todayMid; const past = +dt < +todayMid; return <div key={d} className={"day" + (past ? " done" : "") + (isToday ? " today" : "")}>{d}<span>{past ? "✓" : dt.getDate()}</span></div>; })}</div>
      <span className="mn-mono" style={{ fontSize: 10, color: "#dec28f" }}>Programa 05 días</span>
      <div style={{ border: "1px solid rgba(222,194,143,.16)", borderRadius: 10, padding: "4px 10px", marginTop: 8, background: "#0f0f0d" }}>
        {["Fuerza para empezar", "Empuje", "Jalón", "Pierna", "Glúteo"].map((n, idx) => <div key={n} className="item" style={{ padding: "10px 2px", gap: 10 }}><span className="mn-mono" style={{ fontSize: 10, color: "#e8a33d" }}>0{idx + 1}</span><b style={{ fontSize: 13 }}>{n}</b><span className="sp" /><span style={{ color: "#dec28f" }}>→</span></div>)}
      </div>
      <div className="item" style={{ padding: "11px 2px", marginTop: 8 }}><FileText size={15} color="#e8a33d" /><span style={{ fontSize: 13 }}>Plan alimenticio · macros</span><span className="sp" />›</div>
      <div style={{ marginTop: 8, padding: "12px 14px", borderRadius: 8, background: "#e8a33d", color: "#080705", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div><b style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase" }}>Tu sesión de hoy</b><div style={{ fontSize: 11 }}>Fuerza para empezar · 6 ej.</div></div>
        <b style={{ fontSize: 13 }}>EMPEZAR →</b>
      </div>
    </div></div>
  );
}

export default function Landing() {
  const [menu, setMenu] = useState(false);

  return (
    <div style={{ background: "#060606", color: "#f2ede4" }}>
      <Luna />
      <header className="ln-nav">
        <div className="ln-nav-in">
          <Link to="/" className="logo" aria-label="Moon Wellness Club">
            <img src={logoFull} alt="Moon Wellness Club" style={{ height: 28, display: "block" }} />
          </Link>
          <nav className="ln-nav-links" aria-label="Principal">
            <a href="#club" className="mn-mono">El club</a>
            <a href="#funciones" className="mn-mono">La app</a>
            <a href="#luna" className="mn-mono">Luna</a>
            <a href="#precios" className="mn-mono">Membresías</a>
            <a href="#ubicacion" className="mn-mono">Horarios</a>
            <a href="#faq" className="mn-mono">FAQ</a>
          </nav>
          <div className="sp" />
          <Link to="/login" className="ln-btn" style={{ padding: "10px 16px", fontSize: 11 }}>Entrar</Link>
          <button onClick={() => setMenu(m => !m)} aria-label="menú" style={{ width: 38, height: 38, display: "grid", placeItems: "center", border: "1px solid rgba(222,194,143,.25)", borderRadius: 6 }}>
            {menu ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {menu && (
          <div style={{ borderTop: "1px solid rgba(222,194,143,.14)", background: "#090908", padding: "16px 20px 22px" }}>
            <div style={{ maxWidth: 1240, margin: "0 auto", display: "grid", gap: 10 }}>
              {[["El club", "#club"], ["La app", "#funciones"], ["Fases de Luna", "#luna"], ["Membresías", "#precios"], ["Preguntas frecuentes", "#faq"], ["Guía de inicio", "/empezar"], ["Quiero entrenar en Moon", "/form"]].map(([t, h]) => (
                h.startsWith("/") ? <Link key={t} to={h} onClick={() => setMenu(false)} style={{ padding: "8px 0", borderBottom: "1px solid rgba(222,194,143,.1)" }}>{t}</Link>
                  : <a key={t} href={h} onClick={() => setMenu(false)} style={{ padding: "8px 0", borderBottom: "1px solid rgba(222,194,143,.1)" }}>{t}</a>
              ))}
              <Link to="/login" className="ln-btn" style={{ marginTop: 8 }}>Crear mi cuenta <ArrowRight size={15} /></Link>
            </div>
          </div>
        )}
      </header>

      <section className="ln-hero">
        <img className="ln-hero-bg" src={gymReal} alt="Interior de Moon Wellness Club en San Telmo Town Center, Aguascalientes" />
        <div className="ln-hero-veil" aria-hidden="true" />
        <div className="ln-hero-in">
          <div>
            <span className="ln-eyebrow mn-mono">Gimnasio Boutique · San Telmo Town Center · Ags</span>
            <h1 className="ln-h1">
              No es solo entrenar.
              <em className="mn-disp">Es pertenecer a algo diferente.</em>
            </h1>
            <p className="ln-sub">
              Enfoque en el diseño y exclusividad en Plaza San Telmo, Aguascalientes. Tu espacio de entrenamiento y tu app propia con rutina de 5 días, nutrición, progreso y fases de Luna.
            </p>
            <div className="ln-acts">
              <Link to="/login" className="ln-btn">Crear mi cuenta <ArrowRight size={15} /></Link>
              <Link to="/app" className="ln-btn ghost">Abrir app demo <ArrowUpRight size={15} /></Link>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="ln-btn ghost"><MapPin size={15} /> Cómo llegar</a>
            </div>
          </div>
          <div className="ln-meta-box">
            <img src={logoFases} alt="Fases de Moon" style={{ height: 16, width: "auto", display: "block" }} />
            <div className="ln-meta-row"><span className="mn-mono">Google Maps</span><a href={MAPS_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#e8a33d", fontWeight: 700 }}>4.6 ★ (24 reseñas) ↗</a></div>
            <div className="ln-meta-row"><span className="mn-mono">Lun – Vie</span><b>5:00 a.m. – 11:00 p.m.</b></div>
            <div className="ln-meta-row"><span className="mn-mono">Sáb / Dom</span><b>8–5 p.m. · 9–2 p.m.</b></div>
            <div className="ln-meta-row"><span className="mn-mono">Membresía</span><b>Desde $850 MXN / mes*</b></div>
            <div className="ln-meta-row"><span className="mn-mono">Instagram</span><b>@moonwellnessclub.ags</b></div>
          </div>
        </div>
      </section>

      <div className="ln-ticker" aria-hidden="true">
        <div className="ln-ticker-track mn-mono">
          {[...TICKER, ...TICKER].map((item, i) => <span key={i}>{item} ·</span>)}
        </div>
      </div>

      <section className="ln-sec" id="club">
        <div className="ln-sec-grid">
          <div>
            <span className="ln-eyebrow mn-mono">01 / El club &amp; la app</span>
            <h2 className="ln-h2">Aquí cada detalle importa. <em className="mn-disp">The Fit Matters.</em></h2>
            <p className="ln-p">
              Diseñado para entrenar a tu ritmo sin fricción: llegas al club, registras tu visita, anotas tus cargas viendo la sesión pasada y ves tu evolución real semana a semana.
            </p>
            <div className="ln-acts" style={{ marginTop: 24 }}>
              <Link to="/empezar" className="ln-btn ghost">Ver guía completa</Link>
              <Link to="/funcionalidades" className="ln-btn ghost">Explorar funcionalidades</Link>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <PhoneHome />
          </div>
        </div>
      </section>

      <section className="ln-sec" id="funciones">
        <span className="ln-eyebrow mn-mono">02 / Herramientas diarias</span>
        <h2 className="ln-h2">Todo tu entrenamiento en <em className="mn-disp">un solo lugar.</em></h2>
        <div className="ln-bento">
          {FEATS.map(([num, Icon, title, desc]) => (
            <div className="ln-bento-item" key={title}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="mn-mono" style={{ fontSize: 11, color: "#e8a33d" }}>{num}</span>
                <Icon size={20} color="#e8a33d" />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ln-sec" id="luna">
        <div className="ln-luna-spread">
          <img className="ln-luna-orb" src={lunaReal} alt="Luna Moon Wellness Club" />
          <div>
            <div className="mn-mono" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "#e8a33d", marginBottom: 10 }}>
              <Moon size={14} color="#e8a33d" fill="#e8a33d" />
              <span>03 / Programa de lealtad · Fases de Luna</span>
            </div>
            <h2 className="ln-h2" style={{ marginTop: 0 }}>Tu constancia sube de <em className="mn-disp">fase lunar.</em></h2>
            <p className="ln-p">
              Registra tu visita en recepción y suma <b>10 puntos por visita</b>. Con tu constancia recorres las 5 fases de Luna y desbloqueas premios en recepción (eventos Moon 250 pts, aliados 300 pts, merch Moon 800 pts).
            </p>
            <div className="ln-phases">
              {MOON_PHASES.map((ph, i) => (
                <div className="ln-phase" key={ph.n}>
                  <span className="mn-mono">0{i + 1} · {ph.min} vis.</span>
                  <b>{ph.n}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ln-sec" id="precios">
        <span className="ln-eyebrow mn-mono">04 / Membresías</span>
        <h2 className="ln-h2">Sin vueltas. <em className="mn-disp">Elige tu ciclo.</em></h2>
        <p className="ln-p">Precio de inscripción $500 MXN. No contamos con daypass. Precios y beneficios sujetos a confirmación en recepción.</p>
        <div className="ln-plans">
          {PLANS.map(pl => (
            <div className={"ln-plan" + (pl.hot ? " hot" : "")} key={pl.n}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <b style={{ fontSize: 18 }}>{pl.n}</b>
                {pl.hot && <span className="mn-mono" style={{ fontSize: 10, padding: "4px 8px", borderRadius: 4, background: "#e8a33d", color: "#080705", fontWeight: 700 }}>Mejor valor</span>}
              </div>
              <div className="ln-plan-price">
                ${pl.p.toLocaleString("es-MX")} <small>MXN {pl.per}</small>
              </div>
              <div className="mn-mono" style={{ fontSize: 11, color: "#dec28f" }}>{pl.eq}</div>
              <ul>
                {pl.incl.map(item => <li key={item}><Check size={15} color="#e8a33d" style={{ flex: "none" }} /><span>{item}</span></li>)}
              </ul>
              <Link to="/pay" className={"ln-btn" + (pl.hot ? "" : " ghost")} style={{ width: "100%", marginTop: 8 }}>
                Comenzar ahora <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="ln-sec" id="ubicacion">
        <div className="ln-sec-grid">
          <div>
            <span className="ln-eyebrow mn-mono">05 / Reseñas, ubicación &amp; horarios</span>
            <h2 className="ln-h2">Plaza San Telmo. <em className="mn-disp">4.6 ★ en Google Maps.</em></h2>
            <p className="ln-p">
              Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, 20115 Aguascalientes, Ags. · Plus Code WMMW+C5 Aguascalientes.
            </p>
            <div className="ln-acts" style={{ marginTop: 22 }}>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="ln-btn">Abrir en Google Maps <ArrowUpRight size={15} /></a>
              <a href="https://www.instagram.com/moonwellnessclub.ags/" target="_blank" rel="noopener noreferrer" className="ln-btn ghost">Instagram @moonwellnessclub.ags</a>
            </div>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
              <span className="ln-rating-pill mn-mono"><Star size={13} fill="#e8a33d" color="#e8a33d" /> 4.6 ★ · 24 reseñas verificadas</span>
              <span className="mn-mono" style={{ fontSize: 11, color: "rgba(242,237,228,.55)", display: "inline-flex", alignItems: "center", gap: 6 }}><Clock size={13} color="#dec28f" /> Horarios oficiales</span>
            </div>
            <div className="ln-hours">
              {HOURS.map(([days, time]) => (
                <div className="ln-hours-row" key={days}>
                  <span>{days}</span>
                  <b>{time}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="ln-rev-grid">
          {REVIEWS.map(r => (
            <article className="ln-rev-card" key={r.who}>
              <div style={{ display: "flex", gap: 3 }}>
                {[0, 1, 2, 3, 4].map(i => <Star key={i} size={14} fill="#e8a33d" color="#e8a33d" />)}
              </div>
              <p>“{r.text}”</p>
              <div className="ln-rev-meta">
                <b style={{ color: "#f5efe5" }}>{r.who}</b>
                <span className="mn-mono" style={{ fontSize: 10 }}>{r.meta}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ln-sec" id="faq" style={{ borderBottom: 0 }}>
        <div className="ln-sec-grid">
          <div>
            <span className="ln-eyebrow mn-mono">06 / Preguntas frecuentes</span>
            <h2 className="ln-h2">Resolvemos tus <em className="mn-disp">dudas.</em></h2>
            <p className="ln-p">Plaza San Telmo (San Telmo Town Center), Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, Aguascalientes, CP 20115.</p>
            <div className="ln-acts" style={{ marginTop: 22 }}>
              <Link to="/form" className="ln-btn">Quiero entrenar en Moon <ArrowRight size={14} /></Link>
              <Link to="/login" className="ln-btn ghost">Abrir app</Link>
            </div>
          </div>
          <div className="faq" style={{ margin: 0, maxWidth: "none" }}>
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
