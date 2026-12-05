/** Nombres en español de los ejercicios de la rutina y tips de ejecución (texto propio). */
import { NAMES_ES } from "./namesEs";
export const NAME_ES: Record<string, string> = {
  ...NAMES_ES,
  "Barbell_Bench_Press_-_Medium_Grip": "Press de banca con barra", Seated_Dumbbell_Press: "Press de hombro sentado con mancuernas",
  Incline_Dumbbell_Press: "Press inclinado con mancuernas", Side_Lateral_Raise: "Elevaciones laterales", Triceps_Pushdown: "Extensión de tríceps en polea",
  Pullups: "Dominadas", Bent_Over_Barbell_Row: "Remo con barra", "Wide-Grip_Lat_Pulldown": "Jalón al pecho agarre ancho", Hammer_Curls: "Curl martillo",
  Barbell_Curl: "Curl con barra", Barbell_Full_Squat: "Sentadilla con barra", Romanian_Deadlift: "Peso muerto rumano", Leg_Press: "Prensa de piernas",
  Leg_Extensions: "Extensión de piernas", Standing_Calf_Raises: "Elevación de talones de pie", Dumbbell_Bench_Press: "Press de banca con mancuernas",
  Standing_Military_Press: "Press militar de pie", Cable_Crossover: "Cruce de poleas", Standing_Dumbbell_Triceps_Extension: "Extensión de tríceps con mancuerna",
  "Triceps_Pushdown_-_Rope_Attachment": "Extensión de tríceps con cuerda", "T-Bar_Row_with_Handle": "Remo en barra T", Seated_Cable_Rows: "Remo sentado en polea",
  Reverse_Flyes: "Aperturas posteriores", Dumbbell_Shrug: "Encogimientos con mancuernas", Incline_Dumbbell_Curl: "Curl inclinado con mancuernas",
  Barbell_Deadlift: "Peso muerto con barra", Front_Barbell_Squat: "Sentadilla frontal", Dumbbell_Lunges: "Zancadas con mancuernas",
  Seated_Leg_Curl: "Curl femoral sentado", Barbell_Glute_Bridge: "Puente de glúteos con barra", "Close-Grip_Barbell_Bench_Press": "Press cerrado con barra",
};
export const nameEs = (id: string, fallback: string) => NAME_ES[id] || fallback;

export function cueFor(name: string): string {
  const n = name.toLowerCase();
  const has = (...k: string[]) => k.some(x => n.includes(x));
  if (has("incline") && has("press")) return "Inclinación de 30°, siente la parte alta del pecho y evita arquear la zona lumbar.";
  if (has("bench press")) return "Escápulas firmes contra el banco, empuje constante con los antebrazos verticales.";
  if (has("military", "shoulder press")) return "Core firme, empuja en línea recta sobre la cabeza sin arquear la espalda.";
  if (has("lateral raise")) return "Lleva los codos hacia los lados a la altura del hombro, sin balanceo.";
  if (has("reverse fly", "reverse flye")) return "Abre los brazos hacia atrás apretando la parte posterior del hombro.";
  if (has("fly", "crossover")) return "Codos ligeramente flexionados, junta las manos al centro apretando el pecho.";
  if (has("triceps", "pushdown")) return "Codos fijos a los costados, extensión completa y control al regresar.";
  if (has("pull-up", "pullup", "pulldown")) return "Pecho hacia la barra, lleva los codos abajo y atrás sin balancear.";
  if (has("row")) return "Espalda neutra, lleva los codos pegados al cuerpo apretando los dorsales.";
  if (has("curl") && has("leg")) return "Cadera pegada al soporte, flexiona con control y siente el femoral.";
  if (has("curl")) return "Codos estables junto al torso, contrae un segundo arriba sin balanceo.";
  if (has("romanian", "deadlift")) return "Cadera atrás con la espalda recta, siente la tensión en femorales y glúteos.";
  if (has("leg press")) return "Pies al ancho de hombros, empuja con los talones y mantén la pelvis en el respaldo.";
  if (has("leg extension")) return "Pausa de un segundo arriba con el cuádriceps contraído y baja en 2 a 3 segundos.";
  if (has("squat")) return "Rodillas alineadas con las puntas de los pies, profundidad cómoda con el tronco firme.";
  if (has("lunge")) return "Paso largo y rodilla estable, baja controlado y empuja con el talón.";
  if (has("calf")) return "Sube lo más alto posible, pausa arriba y baja hasta estirar por completo.";
  if (has("glute bridge", "hip thrust")) return "Mentón hacia el pecho, bloquea la cadera arriba apretando los glúteos.";
  if (has("shrug")) return "Sube los hombros hacia las orejas, pausa arriba y baja controlado.";
  return "Movimiento controlado en todo el rango articular, con foco en la contracción muscular.";
}

export const ytUrl = (name: string) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " ejercicio técnica");

/** Músculo (clave de la base de ejercicios) -> zonas del mapa corporal. */
export const REGION: Record<string, string[]> = {
  chest: ["chest"], shoulders: ["shoulders"], biceps: ["biceps"], triceps: ["triceps"], lats: ["lats"], "middle back": ["traps", "lats"], traps: ["traps"],
  "lower back": ["lowback"], abdominals: ["abs"], quadriceps: ["quads"], hamstrings: ["hams"], glutes: ["glutes"], calves: ["calves"], adductors: ["quads"], abductors: ["glutes"],
};
