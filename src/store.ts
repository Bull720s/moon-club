import { useSyncExternalStore } from "react";
import { ENV_CHECKIN_CODE, isFirebaseMode } from "./lib/firebase";
import {
  DEFAULT_MOON_REWARDS,
  getLunaPhase,
  POINTS_PER_VISIT,
  type MoonMemberDoc,
  type MoonReward,
  type MoonVisitDoc,
} from "./services/moonSchema";
import {
  fetchHydratedWorkspace,
  firebaseSignIn,
  firebaseSignOut,
  firebaseSignUp,
  normalizeCode,
  registerCheckInFirestore,
  saveClubCheckinCode,
  saveDraftDoc,
  saveFoodLogDoc,
  saveMemberProfile,
  saveNutritionPlanDoc,
  saveRoutineDoc,
  saveSessionDoc,
  subscribeFirebaseAuth,
  type CheckInResult,
  type HydratedMoonData,
} from "./services/moonBackend";
import { dayKey } from "./util";

export type Ex = { id: string; n: string; bp: string; eq: string; tg: string; sec: string[]; es: string[]; en: string[]; imgs: string[] };
export const IMG = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";
let exCache: Ex[] | null = null;
let exPromise: Promise<Ex[]> | null = null;
export function loadEx() {
  if (exCache) return Promise.resolve(exCache);
  if (!exPromise) exPromise = Promise.all([...Array.from({ length: 8 }, (_, i) => fetch(`/ex-p${i + 1}.json`).then(r => r.json())), fetch("/ex-extra.json").then(r => r.json()).catch(() => [])]).then((parts: Ex[][]) => (exCache = parts.flat().map(e => ({ ...e, n: (e.n.replace(/в°/g, "°")).replace(/^./, c => c.toUpperCase()) }))));
  return exPromise;
}
const EMPTY: Ex[] = [];
const subEx = (l: () => void) => { loadEx().then(l); return () => {}; };
const snapEx = () => exCache || EMPTY;
let mergedFor: { base: Ex[]; custom: Ex[]; out: Ex[] } | null = null;
export function useEx() {
  const base = useSyncExternalStore(subEx, snapEx);
  const custom = useSyncExternalStore(subStore, () => state.customEx);
  if (!custom.length) return base;
  if (mergedFor && mergedFor.base === base && mergedFor.custom === custom) return mergedFor.out;
  mergedFor = { base, custom, out: [...custom, ...base] };
  return mergedFor.out;
}
export const MUSCLES: Record<string, string> = { abdominals: "Abdomen", hamstrings: "Isquiotibiales", adductors: "Aductores", quadriceps: "Cuádriceps", biceps: "Bíceps", shoulders: "Hombros", chest: "Pecho", "middle back": "Espalda media", calves: "Pantorrillas", glutes: "Glúteos", "lower back": "Lumbar", lats: "Dorsales", triceps: "Tríceps", traps: "Trapecio", forearms: "Antebrazos", neck: "Cuello", abductors: "Abductores" };
export const BODY: Record<string, string> = { waist: "Abdomen y cintura", "upper legs": "Piernas (superior)", back: "Espalda", "lower legs": "Piernas (inferior)", chest: "Pecho", "upper arms": "Brazos", cardio: "Cardio", shoulders: "Hombros", "lower arms": "Antebrazos", neck: "Cuello" };
export const EQUIP: Record<string, string> = { "body only": "Peso corporal", machine: "Máquina", "other": "Otro", "foam roll": "Rodillo", kettlebells: "Pesa rusa", cable: "Polea", dumbbell: "Mancuerna", barbell: "Barra", bands: "Bandas", "medicine ball": "Balón medicinal", "exercise ball": "Balón de estabilidad", "e-z curl bar": "Barra Z" };

export type RxEx = { exId: string; sets: number; reps: string; rir: string; rest: number; rpe?: string; kind?: "normal" | "superserie" | "dropset"; note?: string };
export type Day = { name: string; title?: string; exercises: RxEx[] };
export type Routine = { id: string; name: string; goal: string; days: Day[] };
export type Client = { id: string; name: string; email: string; plan: string; status: "activo" | "pendiente" | "vencido"; goal: string; joined: string; routineId: string };
export type Recipe = { name: string; kcal: number; p: number; c: number; f: number; photo?: string; ingredients: { n: string; q: string }[] };
export type Meal = { name: string; time: string; kcal: number; items: string[]; options?: number; recipes?: Recipe[] };
export type Plan = { id: string; name: string; price: number; desc: string; interval: "mes" | "año" };
export type Post = { id: string; who: string; text: string; likes: number; ts: string; img?: string; kind?: "entrenador" | "comunidad"; comments?: { who: string; text: string }[]; stats?: { time: string; vol: number; sets: number; items: string[]; prs: number }; liked?: boolean };
export type Idea = { id: string; text: string; votes: number; kind: "idea" | "error"; status: "abierta" | "resuelta" };
export type Ann = { id: string; text: string; ts: string; push: boolean };
export type FoodDay = { eaten: string[]; extras: { id: string; name: string; kcal: number; p: number; c: number; f: number }[]; water?: number };
export type Prefs = { dark: boolean; lang: "es" | "en" };
export type Lead = { id: string; name: string; email: string; phone: string; goal: string; ts: string };
export type Msg = { from: "coach" | "me"; text: string; ts: string; media?: { key: string; type: "image" | "video" } };
export type Photo = { id: string; date: string; side: string; src: string };

const U = (id: string, w = 600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70`;
export const PHOTOS = {
  gym1: U("1534438327276-14e5300c3a48"), gym2: U("1571019613454-1cb2f99b2d8b"), gym3: U("1517836357463-d25dfeac3438"),
  gym4: U("1583454110551-21f2fa2afe61"), gym5: U("1540497077202-7c8a3999166f"), gym6: U("1605296867304-46d5465a13f1"),
  gym7: U("1581009146145-b5ef050c2e1e"), gym8: U("1594381898411-846e7d193883"), gym9: U("1599058917212-d750089bc07e"),
  gym10: U("1526506118085-60ce8714f8c5"), gym11: U("1518611012118-696072aa579a"), gym12: U("1549060279-7e168fcee0c2"),
  food1: U("1504674900247-0877df9cc836", 400), salmon: U("1467003909585-2f8a72700288", 400), egg: U("1525351484163-7529414344d8", 400), yogurt: U("1493770348161-369560ae357d", 400), food2: U("1490645935967-10de6ba17061", 400), food3: U("1512621776951-a57141f2eefd", 400),
};

export type Resource = { id: string; title: string; cat: string; type: "link" | "video" | "pdf" | "image" | "text"; url?: string; blobKey?: string; desc?: string; cover?: string };
export type Metric = { id: string; date: string; vals: Record<string, string> };
export type SetRow = { w: string; r: string; done: boolean; rir?: string };
export type Sess = { id: string; date: string; dayIdx: number; name: string; sets: Record<string, SetRow[]>; minutes: number };
export type User = { id: string; name: string; email: string; hash: string; role: "client" | "coach"; clientId?: string };
export type Draft = { dayIdx: number; start: number; sets: Record<string, SetRow[]>; extra?: RxEx[]; notes?: Record<string, string> };
export type Nutrition = { kcal: number; prot: number; carbs: number; fat: number; meals: Meal[]; water: string };

export type State = {
  brand: { name: string; color: string; coach: string; bio: string };
  clients: Client[]; routines: Routine[]; plans: Plan[]; posts: Post[]; leads: Lead[]; msgs: Msg[]; photos: Photo[];
  nutrition: Nutrition; diets: Record<string, Nutrition>;
  foodLog: Record<string, Record<string, FoodDay>>;
  customEx: Ex[]; ideas: Idea[]; notes: Record<string, string>; ann: Ann[]; prefs: Record<string, Prefs>; lib: { enabled: boolean; slug: string }; plan: Record<string, { from: string; to: string }>;
  resources: Resource[]; exVideos: Record<string, string>; metrics: Record<string, Metric[]>; templates: Routine[];
  users: User[]; session: string | null; history: Record<string, Sess[]>; drafts: Record<string, Draft>;
  sub: string | null;
  visits: Record<string, MoonVisitDoc[]>;
  rewards: MoonReward[];
  checkinCode: string;
};

export const hashPw = (s: string) => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return String(h); };
const iso = (d: number) => new Date(Date.now() - d * 864e5).toISOString();
const rx = (exId: string, sets: number, reps: string, rir: string, rest: number): RxEx => ({ exId, sets, reps, rir, rest });

const FIVE: Day[] = [
  { name: "Fuerza para empezar", title: "Cuerpo completo en máquinas", exercises: [rx("Leg_Press", 3, "12", "2", 90), rx("Leverage_Chest_Press", 3, "10-12", "2", 90), rx("Seated_Cable_Rows", 3, "10-12", "2", 90), rx("Machine_Shoulder_Military_Press", 3, "10", "2", 90), rx("Leg_Extensions", 3, "12-15", "1", 60), rx("Plank", 3, "30 s", "1", 60)] },
  { name: "Empuje", title: "Pecho, hombro y tríceps", exercises: [rx("Barbell_Bench_Press_-_Medium_Grip", 4, "6-8", "2", 120), rx("Incline_Dumbbell_Press", 3, "10", "2", 90), rx("Cable_Crossover", 3, "12-15", "1", 60), rx("Dumbbell_Shoulder_Press", 3, "8-10", "2", 90), rx("Side_Lateral_Raise", 4, "12-15", "1", 60), rx("Triceps_Pushdown_-_Rope_Attachment", 3, "10-12", "1", 60)] },
  { name: "Jalón", title: "Espalda y bíceps", exercises: [rx("Wide-Grip_Lat_Pulldown", 4, "10-12", "2", 90), rx("Seated_Cable_Rows", 3, "10-12", "2", 90), rx("One-Arm_Dumbbell_Row", 3, "10", "2", 90), rx("Face_Pull", 3, "15", "1", 60), rx("Dumbbell_Bicep_Curl", 3, "10-12", "1", 60), rx("Hammer_Curls", 3, "10-12", "1", 60)] },
  { name: "Pierna", title: "Cuádriceps, femorales y gemelos", exercises: [rx("Barbell_Squat", 4, "6-8", "2", 150), rx("Leg_Press", 3, "12", "1", 90), rx("Romanian_Deadlift", 3, "8-10", "2", 120), rx("Leg_Extensions", 3, "12-15", "1", 60), rx("Seated_Leg_Curl", 3, "12", "1", 60), rx("Standing_Calf_Raises", 4, "12-15", "1", 60)] },
  { name: "Glúteo", title: "Glúteo y pierna posterior", exercises: [rx("Barbell_Hip_Thrust", 4, "10-12", "2", 120), rx("Dumbbell_Lunges", 3, "10", "1", 90), rx("Lying_Leg_Curls", 3, "12", "1", 60), rx("Barbell_Glute_Bridge", 3, "10-12", "1", 75), rx("Thigh_Adductor", 3, "12-15", "1", 60), rx("Cable_Crunch", 3, "15", "1", 60)] },
];

// Peso base (kg) y repeticiones del primer set, usados SOLO para generar historial de ejemplo del cliente demo.
const BASE: Record<string, number> = { "Leg_Press": 120, "Leverage_Chest_Press": 35, "Seated_Cable_Rows": 40, "Machine_Shoulder_Military_Press": 25, "Leg_Extensions": 35, "Plank": 0, "Barbell_Bench_Press_-_Medium_Grip": 40, "Incline_Dumbbell_Press": 16, "Cable_Crossover": 20, "Dumbbell_Shoulder_Press": 14, "Side_Lateral_Raise": 8, "Triceps_Pushdown_-_Rope_Attachment": 20, "Wide-Grip_Lat_Pulldown": 40, "One-Arm_Dumbbell_Row": 16, "Face_Pull": 20, "Dumbbell_Bicep_Curl": 10, "Hammer_Curls": 10, "Barbell_Squat": 50, "Romanian_Deadlift": 40, "Seated_Leg_Curl": 30, "Standing_Calf_Raises": 40, "Barbell_Hip_Thrust": 60, "Dumbbell_Lunges": 12, "Lying_Leg_Curls": 25, "Barbell_Glute_Bridge": 60, "Thigh_Adductor": 35, "Cable_Crunch": 25 };
const topReps = (r: string) => parseInt(r.split("-").pop() || "8", 10);
function genHistory(): Sess[] {
  const out: Sess[] = [];
  for (let w = 3; w >= 1; w--) for (let d = 0; d < 5; d++) {
    const day = FIVE[d]; const sets: Record<string, SetRow[]> = {};
    day.exercises.forEach(e => {
      const kg = Math.round(((BASE[e.exId] || 0) * (1 + 0.025 * (3 - w))) / 2.5) * 2.5;
      sets[e.exId] = Array.from({ length: e.sets }, (_, i) => ({ w: String(kg), r: String(Math.max(5, topReps(e.reps) - (i > 1 ? 1 : 0))), done: true }));
    });
    out.push({ id: `h${w}${d}`, date: iso(w * 7 - d - 1), dayIdx: d, name: day.name, sets, minutes: 58 + d * 2 });
  }
  return out.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

const DIET2800: Nutrition = { kcal: 2800, prot: 190, carbs: 330, fat: 80, water: "Toma al menos 3.5 litros de agua al día.", meals: [
  { name: "Desayuno", time: "7:30 AM", kcal: 620, items: [], recipes: [{ name: "Huevos con avena y aguacate", kcal: 620, p: 38, c: 62, f: 24, photo: PHOTOS.egg, ingredients: [{ n: "Huevo entero", q: "3 piezas" }, { n: "Claras", q: "2 piezas" }, { n: "Avena", q: "80 g" }, { n: "Plátano", q: "1 pieza" }, { n: "Aguacate", q: "1/2 pieza" }] }, { name: "Hotcakes de avena y proteína", kcal: 610, p: 42, c: 70, f: 16, photo: PHOTOS.yogurt, ingredients: [{ n: "Avena molida", q: "90 g" }, { n: "Proteína en polvo", q: "1 scoop" }, { n: "Huevo", q: "2 piezas" }, { n: "Miel", q: "1 cda" }, { n: "Fresas", q: "1 taza" }] }] },
  { name: "Colación", time: "10:30 AM", kcal: 330, items: [], recipes: [{ name: "Yogurt griego con granola", kcal: 330, p: 28, c: 38, f: 8, photo: PHOTOS.yogurt, ingredients: [{ n: "Yogurt griego", q: "250 g" }, { n: "Granola", q: "30 g" }, { n: "Fruta", q: "1 taza" }] }] },
  { name: "Comida", time: "2:00 PM", kcal: 760, items: [], recipes: [{ name: "Pollo con arroz y brócoli", kcal: 760, p: 58, c: 82, f: 18, photo: PHOTOS.food1, ingredients: [{ n: "Pechuga de pollo sin piel", q: "200 g" }, { n: "Arroz integral cocido", q: "1 1/2 tazas (300 g)" }, { n: "Brócoli cocido", q: "1 taza" }, { n: "Aceite de oliva", q: "1 cda" }] }, { name: "Pasta con carne molida", kcal: 770, p: 52, c: 90, f: 20, photo: PHOTOS.food2, ingredients: [{ n: "Pasta cocida", q: "1 1/2 tazas (180 g)" }, { n: "Carne molida magra", q: "150 g" }, { n: "Pasta de tomate", q: "4 cucharadas" }, { n: "Queso panela", q: "40 g" }] }] },
  { name: "Pre-entreno", time: "5:30 PM", kcal: 380, items: [], recipes: [{ name: "Pan con crema de cacahuate", kcal: 380, p: 14, c: 52, f: 12, photo: PHOTOS.egg, ingredients: [{ n: "Pan integral", q: "2 rebanadas" }, { n: "Crema de cacahuate", q: "2 cdas" }, { n: "Plátano", q: "1 pieza" }] }] },
  { name: "Cena", time: "9:00 PM", kcal: 560, items: [], recipes: [{ name: "Salmón con camote", kcal: 560, p: 44, c: 48, f: 20, photo: PHOTOS.salmon, ingredients: [{ n: "Salmón", q: "200 g" }, { n: "Camote", q: "250 g" }, { n: "Ensalada verde", q: "libre" }] }, { name: "Bistec con papa y ensalada", kcal: 550, p: 48, c: 46, f: 18, photo: PHOTOS.food1, ingredients: [{ n: "Bistec de res", q: "200 g" }, { n: "Papa cocida", q: "250 g" }, { n: "Ensalada", q: "libre" }, { n: "Aceite", q: "2 cucharaditas (10 g)" }] }] },
  { name: "Antes de dormir", time: "10:30 PM", kcal: 150, items: [], recipes: [{ name: "Proteína con almendras", kcal: 150, p: 26, c: 4, f: 6, photo: PHOTOS.food3, ingredients: [{ n: "Proteína en polvo", q: "1 scoop" }, { n: "Almendras", q: "20 g" }] }] },
] };

const DEMO_CHECKIN_CODE = "MOON";
function genDemoVisits(hist: Sess[]): MoonVisitDoc[] {
  return hist.map((h, i) => ({
    id: `v-demo-${i}`,
    uid: "u-mariana",
    memberName: "Mariana G.",
    date: h.date,
    dateKey: dayKey(h.date),
    pointsAwarded: POINTS_PER_VISIT,
    source: "demo",
    createdAt: h.date,
  }));
}

const seed = (): State => {
  const demoHist = genHistory();
  return {
  brand: { name: "Moon Wellness Club", color: "#e8a33d", coach: "Equipo Moon", bio: "Moon Wellness Club en San Telmo Town Center. Music, Gym & Design. Datos de ejemplo: se ajustan en Personalizar app." },
  clients: [
    { id: "c1", name: "Mariana G.", email: "mariana@demo.com", plan: "Mensual", status: "activo", goal: "Constancia: 3 días por semana", joined: iso(33), routineId: "r1" },
    { id: "c2", name: "Valeria Núñez", email: "valeria@correo.com", plan: "Anual Estándar", status: "activo", goal: "Aumento de masa muscular", joined: iso(40), routineId: "r1" },
    { id: "c3", name: "Karla Ibarra", email: "karla@correo.com", plan: "Anual Plus", status: "pendiente", goal: "Definición", joined: iso(5), routineId: "r1" },
    { id: "c4", name: "Mauricio Solís", email: "mauricio@correo.com", plan: "Mensual", status: "vencido", goal: "Rendimiento", joined: iso(90), routineId: "r1" },
  ],
  routines: [{ id: "r1", name: "Moon · 5 días", goal: "Constancia y fuerza", days: FIVE }],
  plans: [
    { id: "p1", name: "Mensual", price: 850, desc: "Acceso completo a las instalaciones y a la app de Moon.", interval: "mes" },
    { id: "p2", name: "Anual Estándar", price: 9500, desc: "Todo lo del plan Mensual por un año. Equivale a $792 al mes: ahorras $700 al año.", interval: "año" },
    { id: "p3", name: "Anual Plus", price: 10000, desc: "Todo lo del Anual Estándar, con beneficios preferentes: invitados, aliados y merch Moon. Equivale a $833 al mes.", interval: "año" },
  ],
  posts: [
    { id: "o1", who: "Equipo Moon", kind: "entrenador", text: "Bienvenidas y bienvenidos a Moon. Aquí compartimos logros y dudas. Esta semana: constancia sobre intensidad.", likes: 12, ts: iso(2), img: PHOTOS.gym6, comments: [{ who: "Valeria Núñez", text: "¡Vamos con todo!" }] },
    { id: "o2", who: "Valeria Núñez", kind: "comunidad", text: "Nuevo récord en sentadilla hoy. ¡Gracias, equipo!", likes: 8, ts: iso(1), img: PHOTOS.gym3, comments: [] },
  ],
  leads: [{ id: "l1", name: "Ana López", email: "ana@correo.com", phone: "", goal: "Bajar de peso", ts: iso(1) }],
  msgs: [{ from: "coach", text: "Bienvenida a Moon. Cualquier duda nos escribes por aquí. Esta semana vamos por constancia: 3 días.", ts: iso(0) }],
  photos: [{ id: "f1", date: "Nov 19", side: "Frontal", src: PHOTOS.gym5 }, { id: "f2", date: "Jul 19", side: "Frontal", src: PHOTOS.gym12 }],
  nutrition: DIET2800, diets: { c1: DIET2800 },
  users: [
    { id: "u-mariana", name: "Mariana G.", email: "mariana@demo.com", hash: hashPw("demo1234"), role: "client", clientId: "c1" },
    { id: "u-equipo", name: "Equipo Moon", email: "equipo@moon.demo", hash: hashPw("demo1234"), role: "coach" },
    { id: "u-alex", name: "Alex R.", email: "alex@moon.demo", hash: hashPw("demo1234"), role: "coach" },
  ],
  foodLog: {}, customEx: [], ideas: [{ id: "i1", text: "Poder duplicar un día de la rutina con un toque", votes: 7, kind: "idea", status: "abierta" }, { id: "i2", text: "El temporizador se reinicia al cambiar de pantalla", votes: 2, kind: "error", status: "resuelta" }], notes: { c1: "Prefiere entrenar en la mañana." }, ann: [{ id: "a1", text: "Esta semana vamos por constancia: 3 días. Revisa tu rutina.", ts: iso(1), push: true }], prefs: {}, lib: { enabled: true, slug: "moon" }, plan: { c1: { from: iso(3), to: iso(-27) } },
  resources: [{ id: "rs0", title: "Bienvenido y cómo empezar", cat: "Primeros pasos", type: "text", desc: "Descarga la app, inicia sesión con tu correo y abre tu rutina del día. Registra tu peso y repeticiones en cada serie.", cover: PHOTOS.gym4 }, { id: "rs1", title: "Guía de hidratación y suplementos", cat: "Alimentación", type: "text", desc: "Toma 3.5 L de agua al día. Creatina 5 g diarios. Proteína para completar la meta diaria.", cover: PHOTOS.food2 }, { id: "rs2", title: "Cómo calcular tu RIR", cat: "Entrenamiento", type: "text", desc: "RIR son las repeticiones que te quedan en reserva. RIR 2 significa que podrías hacer 2 repeticiones más antes del fallo.", cover: PHOTOS.gym9 }, { id: "rs3", title: "Técnica de sentadilla (ejemplo, enlace)", cat: "Entrenamiento", type: "link", url: "https://www.youtube.com/results?search_query=tecnica+sentadilla", cover: PHOTOS.gym10 }, { id: "rs4", title: "Post workout (receta)", cat: "Alimentación", type: "text", desc: "Yogurt griego, fruta, avena y miel. Aprox. 380 kcal y 30 g de proteína.", cover: PHOTOS.yogurt }],
  exVideos: {}, metrics: { "u-mariana": [{ id: "m1", date: iso(21), vals: { peso: "78.5", brazo: "37", pecho: "102", cintura: "84", muslo: "59" } }, { id: "m2", date: iso(7), vals: { peso: "79.8", brazo: "37.8", pecho: "103", cintura: "84", muslo: "60" } }] }, templates: [],
  session: null, history: { "u-mariana": demoHist }, drafts: {}, sub: null,
  visits: { "u-mariana": genDemoVisits(demoHist) },
  rewards: DEFAULT_MOON_REWARDS,
  checkinCode: ENV_CHECKIN_CODE || DEMO_CHECKIN_CODE,
  };
};

const emptyFirebaseState = (): State => {
  const base = seed();
  return {
    ...base,
    clients: [],
    users: [],
    session: null,
    history: {},
    drafts: {},
    visits: {},
    foodLog: {},
    diets: {},
    metrics: {},
    checkinCode: ENV_CHECKIN_CODE,
  };
};

const KEY = "moon-v2";
let state: State = (() => {
  if (isFirebaseMode) return emptyFirebaseState();
  try {
    const s = localStorage.getItem(KEY);
    if (s) {
      const parsed = JSON.parse(s) as Partial<State>;
      const base = seed();
      return {
        ...base,
        ...parsed,
        visits: parsed.visits || base.visits,
        rewards: parsed.rewards?.length ? parsed.rewards : base.rewards,
        checkinCode: typeof parsed.checkinCode === "string" ? parsed.checkinCode : base.checkinCode,
      };
    }
  } catch { /* ignore */ }
  return seed();
})();
const subs = new Set<() => void>();
export const getState = () => state;
export function set(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  if (!isFirebaseMode) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }
  subs.forEach(f => f());
}
export function resetDemo() {
  if (isFirebaseMode) return;
  localStorage.removeItem(KEY);
  state = seed();
  subs.forEach(f => f());
}
const subStore = (l: () => void) => { subs.add(l); return () => { subs.delete(l); }; };
export function useStore() { return useSyncExternalStore(subStore, getState); }

let authReadyState = !isFirebaseMode;
const authSubs = new Set<() => void>();
const setAuthReady = (v: boolean) => {
  if (authReadyState === v) return;
  authReadyState = v;
  authSubs.forEach(f => f());
};
export function useAuthReady() {
  return useSyncExternalStore(
    l => { authSubs.add(l); return () => { authSubs.delete(l); }; },
    () => authReadyState
  );
}

function memberToUser(m: MoonMemberDoc): User {
  return {
    id: m.uid,
    name: m.name,
    email: m.email,
    hash: "",
    role: m.role === "client" ? "client" : "coach",
    clientId: m.role === "client" ? m.uid : undefined,
  };
}

function memberToClient(m: MoonMemberDoc): Client {
  return {
    id: m.uid,
    name: m.name,
    email: m.email,
    plan: m.plan || "Mensual",
    status: m.status || "activo",
    goal: m.goal || "Por definir con tu coach",
    joined: m.joinedAt || new Date().toISOString(),
    routineId: m.routineId || "r1",
  };
}

function applyHydratedData(data: HydratedMoonData) {
  const users = data.members.map(memberToUser);
  const clients = data.members.filter(m => m.role === "client").map(memberToClient);
  set(st => {
    const nextDrafts = { ...st.drafts };
    if (data.draft) nextDrafts[data.member.uid] = data.draft;
    else delete nextDrafts[data.member.uid];
    const nextDiets = { ...st.diets };
    if (data.nutritionPlan && data.member.role === "client") {
      nextDiets[data.member.uid] = data.nutritionPlan;
    }
    return {
      users,
      clients,
      session: data.member.uid,
      routines: data.routines.length > 0 ? data.routines : st.routines,
      history: { ...st.history, ...data.sessionsByUser },
      drafts: nextDrafts,
      visits: { ...st.visits, [data.member.uid]: data.visits },
      nutrition: data.nutritionPlan || st.nutrition,
      diets: nextDiets,
      foodLog: { ...st.foodLog, [data.member.uid]: data.foodLogs },
      rewards: data.rewards.length > 0 ? data.rewards : st.rewards,
      checkinCode: data.checkinCode,
    };
  });
}

let backendInitialized = false;
export function initBackend() {
  if (backendInitialized || !isFirebaseMode) return;
  backendInitialized = true;
  subscribeFirebaseAuth(async (member) => {
    if (!member) {
      set(() => ({ session: null }));
      setAuthReady(true);
      return;
    }
    try {
      const data = await fetchHydratedWorkspace(member);
      applyHydratedData(data);
    } catch (err) {
      console.warn("[store] Error hidratando datos de Firestore:", err);
      set(st => ({
        users: st.users.some(u => u.id === member.uid) ? st.users : [...st.users, memberToUser(member)],
        session: member.uid,
      }));
    } finally {
      setAuthReady(true);
    }
  });
}
export const uid = () => Math.random().toString(36).slice(2, 9);
// maximumFractionDigits: sin él, 1641.6667 se mostraba como "1,641.667".
export const money = (n: number) => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " MXN";

export const me = (s: State) => s.users.find(u => u.id === s.session) || null;
export function register(name: string, email: string, pw: string, role: "client" | "coach"): string | null {
  const e = email.trim().toLowerCase();
  if (!name.trim() || !e.includes("@") || pw.length < 6) return "Revisa nombre, correo y contraseña (mínimo 6 caracteres).";
  if (state.users.some(u => u.email === e)) return "Ese correo ya tiene cuenta.";
  const id = uid(); let clientId: string | undefined;
  if (role === "client") { clientId = uid(); const c: Client = { id: clientId, name: name.trim(), email: e, plan: state.plans[0]?.name || "", status: "activo", goal: "Por definir con tu coach", joined: new Date().toISOString(), routineId: state.routines[0]?.id || "" }; set(st => ({ clients: [...st.clients, c], diets: { ...st.diets, [clientId!]: st.nutrition } })); }
  set(st => ({ users: [...st.users, { id, name: name.trim(), email: e, hash: hashPw(pw), role, clientId }], session: id }));
  return null;
}
export function login(email: string, pw: string): string | null {
  const u = state.users.find(x => x.email === email.trim().toLowerCase());
  if (!u || u.hash !== hashPw(pw)) return "Correo o contraseña incorrectos.";
  set(() => ({ session: u.id })); return null;
}
export const METRICS = [["peso", "Peso corporal", "kg"], ["brazo", "Brazo contraído", "cm"], ["pecho", "Pecho", "cm"], ["cintura", "Cintura", "cm"], ["cadera", "Cadera", "cm"], ["muslo", "Muslo", "cm"]] as const;
export const logout = () => set(() => ({ session: null }));

export async function loginAsync(
  email: string,
  pw: string
): Promise<{ error: string | null; role: "client" | "coach" }> {
  if (!isFirebaseMode) {
    const err = login(email, pw);
    if (err) return { error: err, role: "client" };
    const u = state.users.find(x => x.id === state.session);
    return { error: null, role: u?.role || "client" };
  }
  const res = await firebaseSignIn(email, pw);
  if (res.error || !res.member) {
    return { error: res.error || "Correo o contraseña incorrectos.", role: "client" };
  }
  const data = await fetchHydratedWorkspace(res.member);
  applyHydratedData(data);
  setAuthReady(true);
  return { error: null, role: res.member.role === "client" ? "client" : "coach" };
}

export async function registerAsync(
  name: string,
  email: string,
  pw: string,
  role: "client" | "coach"
): Promise<{ error: string | null; role: "client" | "coach" }> {
  if (!isFirebaseMode) {
    const err = register(name, email, pw, role);
    if (err) return { error: err, role: "client" };
    const u = state.users.find(x => x.id === state.session);
    return { error: null, role: u?.role || "client" };
  }
  const res = await firebaseSignUp(name, email, pw, role);
  if (res.error || !res.member) {
    return { error: res.error || "No se pudo crear la cuenta.", role: "client" };
  }
  const data = await fetchHydratedWorkspace(res.member);
  applyHydratedData(data);
  setAuthReady(true);
  return { error: null, role: res.member.role === "client" ? "client" : "coach" };
}

export async function logoutAsync(): Promise<void> {
  if (isFirebaseMode) {
    await firebaseSignOut();
  }
  logout();
}

export async function registerVisit(userId: string, inputCode: string): Promise<CheckInResult> {
  const user = state.users.find(u => u.id === userId);
  const currentVisits = state.visits[userId] || [];

  if (isFirebaseMode) {
    const res = await registerCheckInFirestore(
      userId,
      user?.name || "Socio Moon",
      inputCode,
      currentVisits.length
    );
    if (res.ok && res.visit) {
      set(st => ({
        visits: { ...st.visits, [userId]: [res.visit!, ...(st.visits[userId] || [])] },
      }));
    }
    return res;
  }

  const cleanInput = normalizeCode(inputCode);
  if (!cleanInput) {
    return { ok: false, error: "Escribe el código de recepción." };
  }
  const expected = normalizeCode(state.checkinCode || DEMO_CHECKIN_CODE);
  if (!expected) {
    return { ok: false, error: "El código de recepción aún está pendiente de confirmar con Moon." };
  }
  if (cleanInput !== expected) {
    return { ok: false, error: "Código incorrecto. Pide el código del día en recepción." };
  }

  const now = new Date();
  const todayKey = dayKey(now);
  if (currentVisits.some(v => v.dateKey === todayKey)) {
    return { ok: false, error: "Ya registraste tu visita de hoy." };
  }

  const visit: MoonVisitDoc = {
    id: `${userId}_${todayKey}`,
    uid: userId,
    memberName: user?.name || "Socio Moon",
    date: now.toISOString(),
    dateKey: todayKey,
    pointsAwarded: POINTS_PER_VISIT,
    codeUsed: cleanInput,
    source: "reception_code",
    createdAt: now.toISOString(),
  };
  const nextCount = currentVisits.length + 1;
  const phase = getLunaPhase(nextCount);
  set(st => ({
    visits: { ...st.visits, [userId]: [visit, ...(st.visits[userId] || [])] },
  }));
  return {
    ok: true,
    visit,
    visitsCount: nextCount,
    points: phase.points,
    lunaPhase: phase.phase.n,
  };
}

export function setCheckinCode(code: string) {
  set(() => ({ checkinCode: code }));
  if (isFirebaseMode) {
    void saveClubCheckinCode(code, me(state)?.id);
  }
}

export function syncWorkoutSession(userId: string, sess: Sess, routineId?: string) {
  if (!isFirebaseMode) return;
  void saveSessionDoc(userId, sess, routineId);
  void saveDraftDoc(userId, null);
}

export function syncWorkoutDraft(userId: string, draft: Draft | null) {
  if (!isFirebaseMode) return;
  void saveDraftDoc(userId, draft);
}

export function syncFoodLog(userId: string, dateKey: string, foodDay: FoodDay) {
  if (!isFirebaseMode) return;
  void saveFoodLogDoc(userId, dateKey, foodDay);
}

export function syncRoutine(routine: Routine) {
  if (!isFirebaseMode) return;
  void saveRoutineDoc(routine, me(state)?.id);
}

export function syncClientProfile(client: Client) {
  if (!isFirebaseMode) return;
  void saveMemberProfile({
    uid: client.id,
    name: client.name,
    email: client.email,
    plan: client.plan,
    status: client.status,
    goal: client.goal,
    routineId: client.routineId,
  });
}

export function syncNutrition(targetId: string, nutrition: Nutrition, validity?: { from?: string; to?: string }) {
  if (!isFirebaseMode) return;
  void saveNutritionPlanDoc(targetId, nutrition, validity);
}

export { isFirebaseMode };

export function lastRow(s: State, userId: string, exId: string, idx: number): SetRow | undefined {
  for (const h of s.history[userId] || []) { const r = h.sets[exId]; if (r && r[idx]) return r[idx]; }
  return undefined;
}
