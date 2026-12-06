import type { Day, FoodDay, Meal, RxEx, SetRow } from "../store";

/**
 * Modelo de datos Firestore para Moon Wellness Club.
 * Sigue los patrones de la arquitectura RC2 (colecciones prefijadas, documentos
 * tipados por entidad, trazabilidad con timestamps y separación entre modo real y demo).
 */
export const MOON_COLLECTIONS = {
  members: "moon_members",
  visits: "moon_visits",
  routines: "moon_routines",
  sessions: "moon_sessions",
  drafts: "moon_drafts",
  nutritionPlans: "moon_nutrition_plans",
  foodLogs: "moon_food_logs",
  rewards: "moon_rewards",
  rewardRedemptions: "moon_reward_redemptions",
  config: "moon_config",
} as const;

export const POINTS_PER_VISIT = 10;

export const MOON_PHASES = [
  { n: "Luna nueva", min: 0, say: "Tu primera visita enciende la primera fase." },
  { n: "Creciente", min: 6, say: "Ya llevas tus primeras visitas. Sigue así." },
  { n: "Cuarto", min: 20, say: "Mitad luz, mitad constancia." },
  { n: "Gibosa", min: 45, say: "Casi completa. Se nota tu disciplina." },
  { n: "Luna llena", min: 90, say: "Ciclo completo. Constancia total." },
] as const;

export type MoonPhase = (typeof MOON_PHASES)[number];

export interface MoonReward {
  id: string;
  name: string;
  cost: number;
  active?: boolean;
  notes?: string;
}

export const DEFAULT_MOON_REWARDS: MoonReward[] = [
  { id: "rew-evento", name: "Acceso a un evento o activación Moon", cost: 250, active: true },
  { id: "rew-aliado", name: "Beneficio con un aliado Moon", cost: 300, active: true, notes: "Beneficios con aliados pendientes de confirmar con Moon." },
  { id: "rew-merch", name: "Merch Moon", cost: 800, active: true },
];

export function getLunaPhase(visits: number) {
  const safeVisits = Math.max(0, Math.floor(visits));
  let cur = 0;
  MOON_PHASES.forEach((p, i) => {
    if (safeVisits >= p.min) cur = i;
  });
  const current = MOON_PHASES[cur];
  const next = MOON_PHASES[cur + 1] ?? null;
  const progressPct = next
    ? Math.min(100, ((safeVisits - current.min) / (next.min - current.min)) * 100)
    : 100;
  return {
    index: cur,
    phase: current,
    next,
    progressPct,
    visits: safeVisits,
    points: safeVisits * POINTS_PER_VISIT,
  };
}

export type MemberRole = "client" | "coach" | "admin";
export type MemberStatus = "activo" | "pendiente" | "vencido";

/** Documento en `moon_members/{uid}` */
export interface MoonMemberDoc {
  uid: string;
  name: string;
  email: string;
  role: MemberRole;
  plan: string;
  status: MemberStatus;
  goal: string;
  routineId: string;
  visitsCount: number;
  points: number;
  lunaPhase: string;
  joinedAt: string;
  updatedAt: string;
}

/** Documento en `moon_visits/{uid}_{YYYY-MM-DD}` */
export interface MoonVisitDoc {
  id: string;
  uid: string;
  memberName: string;
  date: string;
  dateKey: string;
  pointsAwarded: number;
  codeUsed?: string;
  source: "reception_code" | "coach" | "demo";
  createdAt: string;
}

/** Documento en `moon_routines/{routineId}` */
export interface MoonRoutineDoc {
  id: string;
  name: string;
  goal: string;
  days: Day[];
  isDefault?: boolean;
  updatedBy?: string;
  updatedAt: string;
}

/** Documento en `moon_sessions/{sessionId}` */
export interface MoonSessionDoc {
  id: string;
  uid: string;
  routineId?: string;
  date: string;
  dayIdx: number;
  name: string;
  sets: Record<string, SetRow[]>;
  minutes: number;
  volumeKg: number;
  doneSets: number;
  createdAt: string;
  updatedAt: string;
}

/** Documento en `moon_drafts/{uid}` */
export interface MoonDraftDoc {
  uid: string;
  dayIdx: number;
  start: number;
  sets: Record<string, SetRow[]>;
  extra?: RxEx[];
  notes?: Record<string, string>;
  updatedAt: string;
}

/** Documento en `moon_nutrition_plans/{uid | "default"}` */
export interface MoonNutritionPlanDoc {
  id: string;
  uid?: string;
  kcal: number;
  prot: number;
  carbs: number;
  fat: number;
  water: string;
  meals: Meal[];
  validFrom?: string;
  validTo?: string;
  updatedAt: string;
}

/** Documento en `moon_food_logs/{uid}_{YYYY-MM-DD}` */
export interface MoonFoodLogDoc extends FoodDay {
  id: string;
  uid: string;
  dateKey: string;
  updatedAt: string;
}

/** Documento en `moon_reward_redemptions/{redemptionId}` */
export interface MoonRewardRedemptionDoc {
  id: string;
  uid: string;
  memberName: string;
  rewardId: string;
  rewardName: string;
  cost: number;
  status: "pendiente" | "entregado";
  createdAt: string;
}

/** Documento en `moon_config/club` */
export interface MoonClubConfigDoc {
  checkinCode: string;
  pointsPerVisit: number;
  updatedBy?: string;
  updatedAt?: string;
}
