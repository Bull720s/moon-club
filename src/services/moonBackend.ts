import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Unsubscribe,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { ENV_CHECKIN_CODE, getFirebaseServices, isFirebaseMode } from "../lib/firebase";
import type { Draft, FoodDay, Nutrition, Routine, Sess } from "../store";
import { dayKey, volume } from "../util";
import {
  DEFAULT_MOON_REWARDS,
  getLunaPhase,
  MOON_COLLECTIONS,
  POINTS_PER_VISIT,
  type MemberRole,
  type MoonClubConfigDoc,
  type MoonDraftDoc,
  type MoonFoodLogDoc,
  type MoonMemberDoc,
  type MoonNutritionPlanDoc,
  type MoonReward,
  type MoonRoutineDoc,
  type MoonSessionDoc,
  type MoonVisitDoc,
} from "./moonSchema";

export function normalizeCode(code: string): string {
  return code.trim().toUpperCase();
}

export function mapAuthError(err: unknown): string {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code?: unknown }).code) : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Correo o contraseña incorrectos.";
    case "auth/email-already-in-use":
      return "Ese correo ya tiene cuenta.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/invalid-email":
      return "Escribe un correo electrónico válido.";
    case "auth/too-many-requests":
      return "Demasiados intentos. Intenta de nuevo en unos minutos.";
    case "auth/network-request-failed":
      return "Sin conexión a internet. Revisa tu red e intenta de nuevo.";
    default:
      return "No se pudo completar la operación. Intenta de nuevo.";
  }
}

export async function getOrCreateMemberProfile(
  uid: string,
  fallback: { name?: string; email?: string; role?: MemberRole }
): Promise<MoonMemberDoc | null> {
  const svc = getFirebaseServices();
  if (!svc) return null;
  const ref = doc(svc.db, MOON_COLLECTIONS.members, uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data() as Partial<MoonMemberDoc>;
    const visitsCount = Number(data.visitsCount ?? 0);
    const phase = getLunaPhase(visitsCount);
    return {
      uid,
      name: data.name || fallback.name || "Socio Moon",
      email: data.email || fallback.email || "",
      role: data.role || "client",
      plan: data.plan || "Mensual",
      status: data.status || "activo",
      goal: data.goal || "Por definir con tu coach",
      routineId: data.routineId || "r1",
      visitsCount,
      points: Number(data.points ?? phase.points),
      lunaPhase: data.lunaPhase || phase.phase.n,
      joinedAt: data.joinedAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
    };
  }

  const now = new Date().toISOString();
  const profile: MoonMemberDoc = {
    uid,
    name: (fallback.name || fallback.email?.split("@")[0] || "Socio Moon").trim(),
    email: (fallback.email || "").trim().toLowerCase(),
    role: fallback.role || "client",
    plan: "Mensual",
    status: "activo",
    goal: "Por definir con tu coach",
    routineId: "r1",
    visitsCount: 0,
    points: 0,
    lunaPhase: getLunaPhase(0).phase.n,
    joinedAt: now,
    updatedAt: now,
  };
  await setDoc(ref, profile, { merge: true });
  return profile;
}

export async function firebaseSignIn(
  email: string,
  password: string
): Promise<{ member: MoonMemberDoc | null; error: string | null }> {
  const svc = getFirebaseServices();
  if (!svc) return { member: null, error: "Firebase no está configurado." };
  try {
    const cred = await signInWithEmailAndPassword(svc.auth, email.trim().toLowerCase(), password);
    const member = await getOrCreateMemberProfile(cred.user.uid, {
      name: cred.user.displayName || undefined,
      email: cred.user.email || email,
    });
    return { member, error: null };
  } catch (err) {
    return { member: null, error: mapAuthError(err) };
  }
}

export async function firebaseSignUp(
  name: string,
  email: string,
  password: string,
  role: "client" | "coach"
): Promise<{ member: MoonMemberDoc | null; error: string | null }> {
  const svc = getFirebaseServices();
  if (!svc) return { member: null, error: "Firebase no está configurado." };
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName || !cleanEmail.includes("@") || password.length < 6) {
    return { member: null, error: "Revisa nombre, correo y contraseña (mínimo 6 caracteres)." };
  }
  try {
    const cred = await createUserWithEmailAndPassword(svc.auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
    // Nota de seguridad: el auto-registro siempre crea rol "client" si las reglas
    // restringen roles de staff; el rol coach/admin se asigna desde Firestore o por staff.
    const requestedRole: MemberRole = role === "coach" ? "coach" : "client";
    let member: MoonMemberDoc | null = null;
    try {
      member = await getOrCreateMemberProfile(cred.user.uid, {
        name: cleanName,
        email: cleanEmail,
        role: requestedRole,
      });
    } catch {
      // Si las reglas bloquean auto-registro como coach, caer a rol client
      member = await getOrCreateMemberProfile(cred.user.uid, {
        name: cleanName,
        email: cleanEmail,
        role: "client",
      });
    }
    return { member, error: null };
  } catch (err) {
    return { member: null, error: mapAuthError(err) };
  }
}

export async function firebaseSignOut(): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  await signOut(svc.auth);
}

export function subscribeFirebaseAuth(
  onChange: (member: MoonMemberDoc | null) => void
): Unsubscribe {
  const svc = getFirebaseServices();
  if (!svc) {
    return () => {};
  }
  return onAuthStateChanged(svc.auth, async (fbUser) => {
    if (!fbUser) {
      onChange(null);
      return;
    }
    try {
      const member = await getOrCreateMemberProfile(fbUser.uid, {
        name: fbUser.displayName || undefined,
        email: fbUser.email || undefined,
      });
      onChange(member);
    } catch (err) {
      console.warn("[moonBackend] Error cargando perfil de socio:", err);
      onChange(null);
    }
  });
}

export async function fetchClubConfig(): Promise<MoonClubConfigDoc> {
  const svc = getFirebaseServices();
  const fallback: MoonClubConfigDoc = {
    checkinCode: ENV_CHECKIN_CODE,
    pointsPerVisit: POINTS_PER_VISIT,
  };
  if (!svc) return fallback;
  try {
    const snap = await getDoc(doc(svc.db, MOON_COLLECTIONS.config, "club"));
    if (!snap.exists()) return fallback;
    const data = snap.data() as Partial<MoonClubConfigDoc>;
    return {
      checkinCode: (data.checkinCode ?? "").trim() || ENV_CHECKIN_CODE,
      pointsPerVisit: Number(data.pointsPerVisit || POINTS_PER_VISIT),
      updatedBy: data.updatedBy,
      updatedAt: data.updatedAt,
    };
  } catch {
    return fallback;
  }
}

export async function saveClubCheckinCode(code: string, updatedBy?: string): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    await setDoc(
      doc(svc.db, MOON_COLLECTIONS.config, "club"),
      {
        checkinCode: code.trim(),
        pointsPerVisit: POINTS_PER_VISIT,
        updatedBy: updatedBy || "",
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("[moonBackend] No se pudo guardar el código de recepción:", err);
  }
}

export interface HydratedMoonData {
  member: MoonMemberDoc;
  members: MoonMemberDoc[];
  routines: Routine[];
  sessionsByUser: Record<string, Sess[]>;
  draft: Draft | null;
  visits: MoonVisitDoc[];
  nutritionPlan: Nutrition | null;
  foodLogs: Record<string, FoodDay>;
  rewards: MoonReward[];
  checkinCode: string;
}

export async function fetchHydratedWorkspace(member: MoonMemberDoc): Promise<HydratedMoonData> {
  const svc = getFirebaseServices();
  const empty: HydratedMoonData = {
    member,
    members: [member],
    routines: [],
    sessionsByUser: {},
    draft: null,
    visits: [],
    nutritionPlan: null,
    foodLogs: {},
    rewards: DEFAULT_MOON_REWARDS,
    checkinCode: ENV_CHECKIN_CODE,
  };
  if (!svc) return empty;
  const { db } = svc;
  const isStaff = member.role === "coach" || member.role === "admin";

  const [config, routinesSnap, sessionsSnap, draftSnap, visitsSnap, rewardsSnap, foodLogsSnap, memberDietSnap, defaultDietSnap, allMembersSnap] =
    await Promise.all([
      fetchClubConfig(),
      getDocs(collection(db, MOON_COLLECTIONS.routines)).catch(() => null),
      getDocs(
        isStaff
          ? query(collection(db, MOON_COLLECTIONS.sessions), orderBy("date", "desc"), limit(120))
          : query(collection(db, MOON_COLLECTIONS.sessions), where("uid", "==", member.uid))
      ).catch(() => null),
      getDoc(doc(db, MOON_COLLECTIONS.drafts, member.uid)).catch(() => null),
      getDocs(query(collection(db, MOON_COLLECTIONS.visits), where("uid", "==", member.uid))).catch(() => null),
      getDocs(collection(db, MOON_COLLECTIONS.rewards)).catch(() => null),
      getDocs(query(collection(db, MOON_COLLECTIONS.foodLogs), where("uid", "==", member.uid))).catch(() => null),
      getDoc(doc(db, MOON_COLLECTIONS.nutritionPlans, member.uid)).catch(() => null),
      getDoc(doc(db, MOON_COLLECTIONS.nutritionPlans, "default")).catch(() => null),
      isStaff ? getDocs(collection(db, MOON_COLLECTIONS.members)).catch(() => null) : Promise.resolve(null),
    ]);

  const routines: Routine[] = routinesSnap
    ? routinesSnap.docs
        .map(d => {
          const data = d.data() as Partial<MoonRoutineDoc>;
          return {
            id: data.id || d.id,
            name: data.name || "Rutina Moon",
            goal: data.goal || "",
            days: Array.isArray(data.days) ? data.days : [],
          };
        })
        .filter(r => r.days.length > 0)
    : [];

  const sessionsByUser: Record<string, Sess[]> = {};
  if (sessionsSnap) {
    sessionsSnap.docs.forEach(d => {
      const data = d.data() as Partial<MoonSessionDoc>;
      const owner = data.uid || member.uid;
      const sess: Sess = {
        id: data.id || d.id,
        date: data.date || new Date().toISOString(),
        dayIdx: typeof data.dayIdx === "number" ? data.dayIdx : 0,
        name: data.name || "Entreno",
        sets: data.sets || {},
        minutes: typeof data.minutes === "number" ? data.minutes : 45,
      };
      (sessionsByUser[owner] = sessionsByUser[owner] || []).push(sess);
    });
    Object.values(sessionsByUser).forEach(list => list.sort((a, b) => +new Date(b.date) - +new Date(a.date)));
  }

  let draft: Draft | null = null;
  if (draftSnap?.exists()) {
    const data = draftSnap.data() as Partial<MoonDraftDoc>;
    if (typeof data.dayIdx === "number" && typeof data.start === "number" && data.sets) {
      draft = {
        dayIdx: data.dayIdx,
        start: data.start,
        sets: data.sets,
        extra: data.extra,
        notes: data.notes,
      };
    }
  }

  const visits: MoonVisitDoc[] = visitsSnap
    ? visitsSnap.docs
        .map(d => ({ ...(d.data() as MoonVisitDoc), id: d.id }))
        .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    : [];

  const rewards: MoonReward[] =
    rewardsSnap && !rewardsSnap.empty
      ? rewardsSnap.docs
          .map(d => ({ ...(d.data() as MoonReward), id: d.id }))
          .filter(r => r.active !== false)
          .sort((a, b) => a.cost - b.cost)
      : DEFAULT_MOON_REWARDS;

  const foodLogs: Record<string, FoodDay> = {};
  if (foodLogsSnap) {
    foodLogsSnap.docs.forEach(d => {
      const data = d.data() as Partial<MoonFoodLogDoc>;
      if (data.dateKey) {
        foodLogs[data.dateKey] = {
          eaten: Array.isArray(data.eaten) ? data.eaten : [],
          extras: Array.isArray(data.extras) ? data.extras : [],
          water: typeof data.water === "number" ? data.water : undefined,
        };
      }
    });
  }

  const dietSource = memberDietSnap?.exists() ? memberDietSnap : defaultDietSnap?.exists() ? defaultDietSnap : null;
  let nutritionPlan: Nutrition | null = null;
  if (dietSource) {
    const d = dietSource.data() as Partial<MoonNutritionPlanDoc>;
    if (typeof d.kcal === "number" && Array.isArray(d.meals)) {
      nutritionPlan = {
        kcal: d.kcal,
        prot: Number(d.prot || 0),
        carbs: Number(d.carbs || 0),
        fat: Number(d.fat || 0),
        water: d.water || "",
        meals: d.meals,
      };
    }
  }

  const members: MoonMemberDoc[] =
    allMembersSnap && !allMembersSnap.empty
      ? allMembersSnap.docs.map(d => {
          const data = d.data() as Partial<MoonMemberDoc>;
          const visitsCount = Number(data.visitsCount ?? 0);
          return {
            uid: d.id,
            name: data.name || "Socio Moon",
            email: data.email || "",
            role: data.role || "client",
            plan: data.plan || "Mensual",
            status: data.status || "activo",
            goal: data.goal || "",
            routineId: data.routineId || "r1",
            visitsCount,
            points: Number(data.points ?? visitsCount * POINTS_PER_VISIT),
            lunaPhase: data.lunaPhase || getLunaPhase(visitsCount).phase.n,
            joinedAt: data.joinedAt || new Date().toISOString(),
            updatedAt: data.updatedAt || new Date().toISOString(),
          };
        })
      : [member];

  return {
    member,
    members,
    routines,
    sessionsByUser,
    draft,
    visits,
    nutritionPlan,
    foodLogs,
    rewards,
    checkinCode: config.checkinCode,
  };
}

export async function saveMemberProfile(member: Partial<MoonMemberDoc> & { uid: string }): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    await setDoc(
      doc(svc.db, MOON_COLLECTIONS.members, member.uid),
      { ...member, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  } catch (err) {
    console.warn("[moonBackend] Error guardando perfil del socio:", err);
  }
}

export async function saveRoutineDoc(routine: Routine, updatedBy?: string): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    const payload: MoonRoutineDoc = {
      id: routine.id,
      name: routine.name,
      goal: routine.goal,
      days: routine.days,
      updatedBy: updatedBy || "",
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(svc.db, MOON_COLLECTIONS.routines, routine.id), payload, { merge: true });
  } catch (err) {
    console.warn("[moonBackend] Error guardando rutina:", err);
  }
}

export async function saveSessionDoc(uid: string, sess: Sess, routineId?: string): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    const now = new Date().toISOString();
    const doneSets = Object.values(sess.sets).flat().filter(r => r.done).length;
    const payload: MoonSessionDoc = {
      id: sess.id,
      uid,
      routineId: routineId || "r1",
      date: sess.date,
      dayIdx: sess.dayIdx,
      name: sess.name,
      sets: sess.sets,
      minutes: sess.minutes,
      volumeKg: Math.round(volume(sess)),
      doneSets,
      createdAt: sess.date || now,
      updatedAt: now,
    };
    await setDoc(doc(svc.db, MOON_COLLECTIONS.sessions, sess.id), payload, { merge: true });
  } catch (err) {
    console.warn("[moonBackend] Error guardando sesión:", err);
  }
}

export async function saveDraftDoc(uid: string, draft: Draft | null): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    const ref = doc(svc.db, MOON_COLLECTIONS.drafts, uid);
    if (!draft) {
      await deleteDoc(ref);
      return;
    }
    const payload: MoonDraftDoc = {
      uid,
      dayIdx: draft.dayIdx,
      start: draft.start,
      sets: draft.sets,
      extra: draft.extra,
      notes: draft.notes,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(ref, payload);
  } catch (err) {
    console.warn("[moonBackend] Error sincronizando borrador:", err);
  }
}

export async function saveNutritionPlanDoc(
  targetId: string,
  nutrition: Nutrition,
  validity?: { from?: string; to?: string }
): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    const payload: MoonNutritionPlanDoc = {
      id: targetId,
      uid: targetId === "default" ? undefined : targetId,
      kcal: nutrition.kcal,
      prot: nutrition.prot,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      water: nutrition.water,
      meals: nutrition.meals,
      validFrom: validity?.from,
      validTo: validity?.to,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(svc.db, MOON_COLLECTIONS.nutritionPlans, targetId), payload, { merge: true });
  } catch (err) {
    console.warn("[moonBackend] Error guardando plan alimenticio:", err);
  }
}

export async function saveFoodLogDoc(uid: string, dateKey: string, foodDay: FoodDay): Promise<void> {
  const svc = getFirebaseServices();
  if (!svc) return;
  try {
    const id = `${uid}_${dateKey}`;
    const payload: MoonFoodLogDoc = {
      id,
      uid,
      dateKey,
      eaten: foodDay.eaten,
      extras: foodDay.extras,
      water: foodDay.water,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(svc.db, MOON_COLLECTIONS.foodLogs, id), payload, { merge: true });
  } catch (err) {
    console.warn("[moonBackend] Error guardando registro de comida:", err);
  }
}

export interface CheckInResult {
  ok: boolean;
  error?: string;
  visit?: MoonVisitDoc;
  visitsCount?: number;
  points?: number;
  lunaPhase?: string;
}

export async function registerCheckInFirestore(
  uid: string,
  memberName: string,
  inputCode: string,
  currentVisitsCount: number
): Promise<CheckInResult> {
  const svc = getFirebaseServices();
  if (!svc) return { ok: false, error: "Firebase no está configurado." };

  const cleanInput = normalizeCode(inputCode);
  if (!cleanInput) {
    return { ok: false, error: "Escribe el código de recepción." };
  }

  try {
    const config = await fetchClubConfig();
    const expected = normalizeCode(config.checkinCode || "");
    if (!expected) {
      return {
        ok: false,
        error: "El código de recepción aún está pendiente de confirmar con Moon.",
      };
    }
    if (cleanInput !== expected) {
      return {
        ok: false,
        error: "Código incorrecto. Pide el código del día en recepción.",
      };
    }

    const now = new Date();
    const todayKey = dayKey(now);
    const visitId = `${uid}_${todayKey}`;
    const visitRef = doc(svc.db, MOON_COLLECTIONS.visits, visitId);
    const existing = await getDoc(visitRef);
    if (existing.exists()) {
      return { ok: false, error: "Ya registraste tu visita de hoy." };
    }

    const visit: MoonVisitDoc = {
      id: visitId,
      uid,
      memberName,
      date: now.toISOString(),
      dateKey: todayKey,
      pointsAwarded: POINTS_PER_VISIT,
      codeUsed: cleanInput,
      source: "reception_code",
      createdAt: now.toISOString(),
    };

    const nextVisits = Math.max(0, currentVisitsCount) + 1;
    const phase = getLunaPhase(nextVisits);

    await setDoc(visitRef, visit);
    await setDoc(
      doc(svc.db, MOON_COLLECTIONS.members, uid),
      {
        visitsCount: nextVisits,
        points: phase.points,
        lunaPhase: phase.phase.n,
        updatedAt: now.toISOString(),
      },
      { merge: true }
    );

    return {
      ok: true,
      visit,
      visitsCount: nextVisits,
      points: phase.points,
      lunaPhase: phase.phase.n,
    };
  } catch (err) {
    console.warn("[moonBackend] Error registrando visita:", err);
    return { ok: false, error: "No se pudo registrar la visita. Intenta de nuevo." };
  }
}

export { isFirebaseMode };
