import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const PLACEHOLDER_PREFIXES = ["replace-with", "your-", "tu-", "placeholder", "example", "<"];

function readEnv(key: keyof ImportMetaEnv): string {
  const raw = import.meta.env?.[key];
  return typeof raw === "string" ? raw.trim() : "";
}

function isPlaceholder(val: string): boolean {
  if (!val) return true;
  const low = val.toLowerCase();
  return PLACEHOLDER_PREFIXES.some(p => low.startsWith(p));
}

export const firebaseConfig = {
  apiKey: readEnv("VITE_FIREBASE_API_KEY"),
  authDomain: readEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: readEnv("VITE_FIREBASE_PROJECT_ID"),
  storageBucket: readEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: readEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  appId: readEnv("VITE_FIREBASE_APP_ID"),
};

/** Código de recepción configurado por variable de entorno (opcional; Moon lo define después). */
export const ENV_CHECKIN_CODE = readEnv("VITE_MOON_CHECKIN_CODE");

/**
 * Detección automática de modo:
 * - true: Firebase configurado con credenciales válidas -> Auth + Firestore reales.
 * - false: sin configuración (o con placeholders) -> modo demostración local sin cambios.
 */
export const isFirebaseMode: boolean =
  !isPlaceholder(firebaseConfig.apiKey) &&
  !isPlaceholder(firebaseConfig.authDomain) &&
  !isPlaceholder(firebaseConfig.projectId);

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedServices: FirebaseServices | null = null;

/**
 * Inicializa Firebase solo cuando las variables de entorno están configuradas.
 * En modo demo devuelve null y no realiza ninguna llamada de red.
 */
export function getFirebaseServices(): FirebaseServices | null {
  if (!isFirebaseMode) return null;
  if (cachedServices) return cachedServices;
  const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const auth: Auth = getAuth(app);
  const db: Firestore = getFirestore(app);
  cachedServices = { app, auth, db };
  return cachedServices;
}
