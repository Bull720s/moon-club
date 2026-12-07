import { useEffect, useRef, useState } from "react";
import { Moon } from "lucide-react";

/** Luna: asistente de Moon Wellness Club. Misma conducta que el asistente del demo
 *  original (preguntas rápidas + respuesta con pausa). Su identidad es solo una
 *  luna creciente dorada sencilla, sin personaje. */
const QA: [string, string][] = [
  ["¿Cuál es el horario de Moon?", "Lunes a viernes de 5:00 a.m. a 11:00 p.m., sábados de 8:00 a.m. a 5:00 p.m. y domingos de 9:00 a.m. a 2:00 p.m."],
  ["¿Cuánto cuesta la membresía?", "Mensual $850 al mes, Anual Estándar $9,500 al año y Anual Plus $10,000 al año. Inscripción $500. Los precios se confirman en recepción."],
  ["¿Dónde está Moon?", "En Plaza San Telmo (San Telmo Town Center), Prol. Gral. Ignacio Zaragoza 4200, Trojes de Alonso, Aguascalientes, CP 20115."],
  ["¿Cómo gano puntos?", "Ganas 10 puntos por cada visita. Con tus puntos subes de fase lunar y canjeas premios en recepción."],
  ["¿Qué son las fases de Luna?", "Tu constancia se mide en fases: Luna nueva, Creciente, Cuarto, Gibosa y Luna llena. Cada fase se alcanza con más visitas."],
  ["¿Cómo contacto con Moon?", "Por Instagram @moonwellnessclub.ags o al correo designmediamwc@gmail.com."],
];

const QA_APP: [string, string][] = [
  ["¿Cómo registro una serie?", "Entra a Entreno, toca Empezar, escribe el peso y las reps y presiona Registrar serie. Se guarda y arranca tu descanso."],
  ["¿Puedo anotar en libras?", "Sí. En la pantalla de registro cambia el interruptor de kg a lb. Escribes en libras y la app lo guarda en kilos."],
  ["¿Dónde veo mi progreso?", "En Medidas: récords, volumen por músculo y el recuento anual. Toca el recuento para abrir el calendario."],
  ["¿Y si me equivoco de ejercicio?", "Arriba a la derecha tienes las flechas ‹ › para ir al ejercicio anterior o al siguiente."],
  ["¿Cómo gano puntos?", "Ganas 10 puntos por cada visita que registras. Tus puntos y tu fase lunar están en Logros."],
  ["¿Qué son las fases de Luna?", "Luna nueva (0 visitas), Creciente (6), Cuarto (20), Gibosa (45) y Luna llena (90). Cada fase es un nivel de constancia."],
];

export default function Luna({ app = false, lift = false }: { app?: boolean; lift?: boolean }) {
  const [open, setOpen] = useState(false);
  const [ans, setAns] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const ask = (a: string) => {
    window.clearTimeout(timer.current);
    setThinking(true);
    setAns(null);
    timer.current = window.setTimeout(() => { setAns(a); setThinking(false); }, 900);
  };
  const list = app ? QA_APP : QA;
  const greet = app ? "Soy Luna, tu asistente en Moon. ¿En qué te ayudo?" : "¿Tienes dudas sobre Moon? Soy Luna y puedo ayudarte.";
  return (
    <div style={app ? { position: "absolute", right: 16, bottom: lift ? 172 : 96, zIndex: 60, transition: "bottom .2s" } : { position: "fixed", right: 16, bottom: 16, zIndex: 60 }}>
      {open && <div className="card" style={{ width: app ? 270 : 300, marginBottom: 10, borderRadius: 22, boxShadow: "0 20px 50px rgba(0,0,0,.15)" }}>
        <div className="row"><span style={{ width: 36, height: 36, borderRadius: "50%", background: "#000", display: "grid", placeItems: "center", flex: "none" }}><Moon size={20} color="#e8a33d" fill="#e8a33d" /></span><b className="sp">Luna <span style={{ color: "#b97f22", fontSize: 12 }}>● en línea</span></b><button onClick={() => setOpen(false)} aria-label="cerrar">X</button></div>
        <p style={{ margin: "10px 0", fontSize: 14 }}>{thinking ? "Luna está pensando…" : (ans || greet)}</p>
        <div className="grid" style={{ gap: 6 }}>{list.map(([q, a]) => <button key={q} className="chip" style={{ textAlign: "left" }} onClick={() => ask(a)}>{q}</button>)}</div>
      </div>}
      <button onClick={() => setOpen(o => !o)} aria-label="Luna" style={{ marginLeft: "auto", display: "grid", placeItems: "center", width: 56, height: 56, borderRadius: "50%", background: "#000", boxShadow: "0 8px 24px rgba(0,0,0,.45)", padding: 0 }}>
        <Moon size={28} color="#e8a33d" fill="#e8a33d" />
      </button>
    </div>
  );
}
