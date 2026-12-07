import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Menu, ChevronDown, WifiOff, X } from "lucide-react";
import { PHOTOS, IMG } from "./store";
import { Footer } from "./Guide";
import Luna from "./Luna";
import logoFull from "../img/logo-full.png";

type F = { k: string; t: string; d: string; cat: string };
const CATS = ["Todas", "Entrenamiento", "Nutrición", "Progreso", "Comunidad"];
const ALL: F[] = [
  { k: "ejercicios", t: "Librería de ejercicios animados", d: "Accede a +800 ejercicios animados, o crea los tuyos de forma ilimitada.", cat: "Entrenamiento" },
  { k: "programacion", t: "Programación y estadísticas avanzadas", d: "Tu rutina con superseries, dropsets, RIR, RPE, descansos y aproximación.", cat: "Entrenamiento" },
  { k: "temporizador", t: "Temporizador de descanso", d: "El descanso es clave. La app te muestra un temporizador de descanso entre series.", cat: "Entrenamiento" },
  { k: "estadisticas", t: "Estadísticas de entrenamiento", d: "Visualiza tu carga a través del tiempo para una correcta sobrecarga progresiva.", cat: "Entrenamiento" },
  { k: "plantillas", t: "Plantillas de entrenamiento", d: "Tu rutina de 5 días, lista: Fuerza para empezar, Empuje, Jalón, Pierna y Glúteo.", cat: "Entrenamiento" },
  { k: "nutricion", t: "Plan alimenticio", d: "Tu plan por SMAE o macros, con alimentos, recetas y suplementos.", cat: "Nutrición" },
  { k: "metricas", t: "Métricas corporales", d: "Lleva el control completo de tus medidas: peso, composición corporal y pliegues cutáneos, con reportes automáticos.", cat: "Progreso" },
  { k: "fotos", t: "Fotos de progreso", d: "Mira y compara tu progreso con fotos de progreso desde la app.", cat: "Progreso" },
  { k: "recuento", t: "Recuento anual", d: "Los hábitos se forman a diario. Verás un calendario anual con los días que entrenas.", cat: "Progreso" },
  { k: "rachas", t: "Rachas semanales", d: "Mantén tu motivación con un objetivo semanal y construye rachas. Como Duolingo.", cat: "Progreso" },
  { k: "comunidad", t: "Comunidad Moon", d: "Un espacio privado para conectar con la comunidad Moon desde un solo lugar.", cat: "Comunidad" },
  { k: "redes", t: "Fotos para redes sociales", d: "Comparte tus logros en redes sociales.", cat: "Comunidad" },
  { k: "prospectos", t: "¿Quieres entrenar en Moon?", d: "Déjanos tus datos y el equipo Moon se pondrá en contacto contigo.", cat: "Comunidad" },
  { k: "recursos", t: "Biblioteca de recursos", d: "Guías, videos y documentos de tu equipo Moon en la app.", cat: "Comunidad" },
  { k: "offline", t: "Modo offline", d: "Accede a la app móvil sin internet.", cat: "Comunidad" },
];

const Phone = ({ children }: { children: React.ReactNode }) => <div className="mk-phone"><i />{children}</div>;

function Mock({ k }: { k: string }) {
  switch (k) {
    case "ejercicios": return <div className="mk-pair"><Phone>{["Barbell_Full_Squat/0.jpg", "Pullups/0.jpg", "Barbell_Curl/0.jpg", "Romanian_Deadlift/0.jpg"].map(s => <div key={s} className="mk-li"><img src={IMG + s} alt="" loading="lazy" /><span>{s.split("/")[0].replace(/_/g, " ")}<small>4 series · 8-10 reps</small></span></div>)}</Phone><Phone><img className="mk-hero" src={IMG + "Barbell_Full_Squat/1.jpg"} alt="" loading="lazy" /><b className="mk-h">Barbell Full Squat</b><div className="mk-kv"><span>Grupo muscular</span><b>Piernas</b></div><div className="mk-kv"><span>Equipo</span><b>Barra</b></div></Phone></div>;
    case "fotos": return <Phone><b className="mk-c">Foto de progreso</b><div className="mk-chips">{["Frontal", "Izquierda", "Derecha", "Trasera"].map((x, i) => <u key={x} className={i === 0 ? "on" : ""}>{x}</u>)}</div><div className="mk-photos"><img src={PHOTOS.gym12} alt="" /><img src={PHOTOS.gym5} alt="" /></div><div className="mk-chips"><u>Vista única</u><u className="on">Comparar</u></div></Phone>;
    case "prospectos": return <div className="mk-card" style={{ padding: 16, textAlign: "center" }}><div className="mk-av" /><b>¿Entrenamos juntos?</b><small>Déjame tus datos y te contacto</small>{["Nombre", "Apellidos", "Correo electrónico", "Teléfono"].map(x => <div key={x} className="mk-in">{x}</div>)}<div className="mk-btn">Enviar solicitud</div></div>;
    case "programacion": return <div className="mk-card" style={{ padding: 14 }}><b>Día 1 · Piernas</b>{[["Superserie", "Marcha de puente de glúteos"], ["", "Puente bajo de glúteos en el suelo"], ["3", "Sentadilla con banda"]].map(([a, b], i) => <div key={i} className="mk-kv"><span>{a || "↳"}</span><b>{b}</b></div>)}<div className="mk-kv"><span>Series</span><b>3 × 12 · RIR 2 · RPE 8</b></div><div className="mk-kv"><span>Tipo</span><b>Dropset</b></div></div>;
    case "nutricion": return <div className="mk-card" style={{ padding: 14 }}><b>Plan alimenticio · 2,800 kcal</b>{[["Desayuno", "462 kcal"], ["Colación", "141 kcal"], ["Comida", "561 kcal"], ["Cena", "358 kcal"]].map(([a, b]) => <div key={a} className="mk-kv"><span>{a}</span><b>{b}</b></div>)}<div className="mk-kv"><span>Proteína</span><b>200 g</b></div></div>;
    case "comunidad": return <Phone><b className="mk-c">Publicación</b><div className="mk-li"><span>Equipo Moon<small>hace 2 d</small></span></div><div className="mk-photos"><img src={PHOTOS.gym3} alt="" /><img src={PHOTOS.gym4} alt="" /></div><small>12 me gusta · 3 comentarios</small></Phone>;
    case "redes": return <div className="mk-pair"><div className="mk-story"><img src={PHOTOS.gym9} alt="" /></div><div className="mk-story"><img src={PHOTOS.gym2} alt="" /></div></div>;
    case "metricas": return <Phone><b className="mk-c">Registrar métricas</b><div className="mk-card" style={{ margin: 8, padding: 10, textAlign: "center" }}><b>Brazo contraído</b><small>Mide la circunferencia en el punto más alto</small><div className="mk-in">37 cm</div><div className="mk-btn">Listo</div></div></Phone>;
    case "recursos": return <div className="mk-card" style={{ padding: 14 }}><b>Agregar recurso adicional</b><div className="mk-in">Plan alimenticio inicial</div><div className="mk-drop">Suelta tu archivo aquí<br /><small>PDF o imágenes</small></div></div>;
    case "recuento": return <div className="mk-card" style={{ padding: 14 }}><b>Tu recuento anual</b><div className="mk-heat">{Array.from({ length: 140 }, (_, i) => <i key={i} className={(i * 7 + (i % 5)) % 3 === 0 ? "on" : ""} />)}</div></div>;
    case "temporizador": return <Phone><b className="mk-c">Press de pecho</b><div className="mk-li"><span>Serie 1 · 80 kg × 8</span></div><div className="mk-rest"><span>Descanso</span><b>00:13 / 00:30</b></div></Phone>;
    case "rachas": return <div className="mk-card" style={{ padding: 14, textAlign: "center" }}><div className="mk-row"><div className="mk-stat"><small>Tu racha actual</small><b>0</b><small>semanas</small></div><div className="mk-stat on"><small>Tu racha más larga</small><b>1</b><small>semana</small></div></div><small>Entrena 3 días a la semana para seguir tu racha.</small><div className="mk-chips">{["L", "M", "X", "J", "V", "S", "D"].map((x, i) => <u key={x} className={i < 2 ? "on" : ""}>{x}</u>)}</div></div>;
    case "offline": return <div style={{ textAlign: "center" }}><WifiOff size={44} /><Phone><b className="mk-c">Press inclinado</b><div className="mk-li"><span>Serie 1<small>Sin conexión</small></span></div></Phone></div>;
    case "estadisticas": return <Phone><b className="mk-c">Press de pecho</b><div className="mk-card" style={{ margin: 8, padding: 10 }}><small>Peso máximo</small><b style={{ fontSize: 22 }}>35 kg</b><svg viewBox="0 0 100 30" width="100%" height="40"><polyline fill="none" stroke="var(--lime)" strokeWidth="2.5" points="2,26 25,22 50,16 75,12 98,4" /></svg></div><div className="mk-kv"><span>Volumen total</span><b>690 kg</b></div></Phone>;
    case "plantillas": return <div className="mk-grid4">{["Fuerza para empezar", "Empuje", "Jalón", "Pierna", "Glúteo"].map(x => <div key={x} className="mk-card" style={{ padding: 10, minHeight: 74 }}><small>{x}</small></div>)}</div>;
    default: return null;
  }
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [["Funcionalidades", "/funcionalidades"], ["Nutrición", "/#nutricion"], ["Para quién es", "/#paraquien"], ["Precios", "/#precios"], ["Nosotros", "/#nosotros"], ["Recursos", "/empezar"]];
  return (
    <nav className="nav" style={{ maxWidth: 1100 }}>
      <Link to="/" className="logo" aria-label="Moon Wellness Club"><img src={logoFull} alt="Moon Wellness Club" style={{ height: 28, display: "block" }} /></Link><div className="sp" />
      <div className="nav-links">{links.map(([t, h], i) => <a key={t} href={h}>{t}{(i === 0 || i === 5) && <ChevronDown size={14} />}</a>)}</div>
      <Link to="/login" className="btn ghost sm">Iniciar sesión</Link><Link to="/login" className="btn sm nav-cta">Comenzar</Link>
      <button className="nav-burger" onClick={() => setOpen(o => !o)} aria-label="menú">{open ? <X size={22} /> : <Menu size={22} />}</button>
      {open && <div className="card nav-drop">{links.map(([t, h]) => <a key={t} href={h} onClick={() => setOpen(false)} style={{ display: "block", padding: "12px 0" }}>{t}</a>)}<Link to="/login" className="btn block" style={{ marginTop: 10 }}>Crear mi cuenta</Link></div>}
    </nav>
  );
}

export default function Features() {
  const [cat, setCat] = useState("Todas");
  const [q, setQ] = useState("");
  const list = useMemo(() => ALL.filter(f => (cat === "Todas" || f.cat === cat) && (f.t + " " + f.d).toLowerCase().includes(q.toLowerCase())), [cat, q]);
  return (
    <div>
      <SiteNav /><Luna />
      <section className="sec" style={{ paddingTop: 130, paddingBottom: 30 }}>
        <div className="muted">Funcionalidades</div>
        <h1 className="h1" style={{ fontSize: "clamp(30px,5vw,52px)", marginTop: 12, maxWidth: 800, marginInline: "auto" }}>Todo lo que necesitas, en una sola plataforma</h1>
      </section>
      <section className="ffwrap">
        <aside className="ffside">
          <label className="ffsearch"><Search size={16} /><input placeholder="Buscar..." aria-label="Buscar funcionalidades" value={q} onChange={e => setQ(e.target.value)} /></label>
          <b className="ffcat">Categorías</b>
          <div className="ffchips">{CATS.map(c => <button key={c} className={"fchip" + (c === cat ? " on" : "")} onClick={() => setCat(c)}>{c}</button>)}</div>
        </aside>
        <div className="ffgrid">
          {list.map(f => <Link key={f.k} to="/login" className="ffcard"><b>{f.t}</b><p>{f.d}</p><div className="ffmock"><Mock k={f.k} /></div></Link>)}
          {list.length === 0 && <div className="muted" style={{ padding: 30 }}>No encontramos funcionalidades con ese nombre.</div>}
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 40 }}><h2 style={{ fontSize: "clamp(22px,3.5vw,32px)" }}>¿Necesitas algo más?</h2><p className="sub">La app de Moon mejora cada mes, con ideas de sus propias socias y socios.</p><div style={{ marginTop: 22 }}><Link to="/login" className="btn">Crear mi cuenta</Link></div></section>
      <Footer />
    </div>
  );
}
