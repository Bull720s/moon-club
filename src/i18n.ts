import { useStore, me } from "./store";

const EN: Record<string, string> = {
  "Hoy": "Home", "Comunidad": "Community", "Progreso": "Progress", "Chat": "Chat", "Tú": "You",
  "Hola,": "Hi,", "Hoy te toca": "Today is", "Empezar": "Start", "Continuar": "Continue", "Entrenamiento en curso": "Workout in progress",
  "Tu rutina de 5 días": "Your 5-day routine", "Plan alimenticio": "Meal plan", "Biblioteca": "Library", "Métricas corporales": "Body metrics",
  "Atrás": "Back", "Empezar entrenamiento": "Start workout", "Terminar entrenamiento": "Finish workout", "Descartar": "Discard",
  "Ver ejercicios en video": "Watch exercises as video", "Serie": "Set", "Anterior": "Previous", "Peso": "Weight", "Reps": "Reps",
  "Instrucciones": "Instructions", "¡Entrenamiento terminado!": "Workout complete!", "Listo": "Done", "Compartir imagen": "Share image",
  "Racha semanal": "Weekly streak", "Recuento anual": "Yearly count", "Peso máximo por ejercicio": "Max weight per exercise",
  "Fotos de progreso": "Progress photos", "Volumen por grupo muscular": "Volume by muscle group", "Unidad": "Unit",
  "Cerrar sesión": "Log out", "Configuración": "Settings", "Modo oscuro": "Dark mode", "Idioma": "Language", "Ver planes": "See plans",
  "Tu equipo Moon": "Your Moon team", "Tu plan": "Your plan", "Objetivo calórico": "Calorie goal", "Hidratación": "Hydration",
  "Guardar medidas": "Save measures", "Historial": "History", "Descanso": "Rest", "Saltar": "Skip", "Todo": "All", "Entrenador": "Coach",
  "Anuncios": "Announcements", "Publicar": "Post", "Comentar": "Comment", "Escribe un mensaje": "Write a message", "Opciones posibles": "possible options",
  "Ingredientes": "Ingredients", "Sesiones": "Sessions", "Sin registro previo": "No previous record", "Último": "Last",
};

export function useT() {
  const s = useStore();
  const u = me(s);
  const lang = (u && s.prefs[u.id]?.lang) || "es";
  return (k: string) => (lang === "en" ? EN[k] || k : k);
}
export function usePrefs() {
  const s = useStore();
  const u = me(s);
  return { dark: u ? (s.prefs[u.id]?.dark ?? true) : true, lang: ((u && s.prefs[u.id]?.lang) || "es") as "es" | "en" };
}
