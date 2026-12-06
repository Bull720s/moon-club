# Moon Wellness Club — Configuración de Firebase (Auth + Firestore)

Esta guía documenta el modelo de datos en Firestore, cómo funciona el cambio automático entre **modo demo** y **modo Firebase**, y los pasos exactos para conectar el proyecto real en Firebase y Vercel.

---

## 1. Detección automática de modo (sin banderas manuales)

La app detecta automáticamente si hay configuración de Firebase en `src/lib/firebase.ts`:

- **Sin variables de entorno** (o con los placeholders de `.env.example`): la app corre en **modo demo local** exactamente como antes (`localStorage` + `IndexedDB`, cuentas de ejemplo `Mariana G.`, `Equipo Moon` y `Alex R.`, código de check-in de prueba `MOON`).
- **Con `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN` y `VITE_FIREBASE_PROJECT_ID` reales**: la app activa **Firebase Auth + Cloud Firestore** de forma automática, oculta los botones de cuentas demo y persiste cada cambio en la nube.

> **Importante:** Nunca escribas credenciales reales en el código ni subas `.env.local` al repositorio. `.gitignore` ya ignora `.env*` y solo versiona `.env.example`.

---

## 2. Modelo de datos en Firestore

Siguiendo la arquitectura RC2 (colecciones prefijadas, documentos tipados por entidad, trazabilidad con fechas ISO y reglas de propiedad por `uid`), Moon utiliza las siguientes colecciones:

### `moon_members/{uid}` — Socios y equipo Moon
| Campo | Tipo | Descripción |
|---|---|---|
| `uid` | `string` | UID de Firebase Auth (mismo ID del documento) |
| `name` | `string` | Nombre del socio o integrante del equipo |
| `email` | `string` | Correo en minúsculas |
| `role` | `"client" \| "coach" \| "admin"` | Rol de acceso (`client` entra a `/app`; `coach`/`admin` a `/coach`) |
| `plan` | `string` | Nombre de membresía (`Mensual`, `Anual Estándar`, `Anual Plus` — precios pendientes de confirmar con Moon) |
| `status` | `"activo" \| "pendiente" \| "vencido"` | Estado de la membresía |
| `goal` | `string` | Objetivo de entrenamiento |
| `routineId` | `string` | ID de rutina asignada en `moon_routines` (por defecto `r1`) |
| `visitsCount` | `number` | Total de visitas validadas |
| `points` | `number` | Puntos acumulados (`visitsCount * 10`) |
| `lunaPhase` | `string` | Fase actual de Luna calculada por visitas |
| `joinedAt` | `string` (ISO) | Fecha de registro |
| `updatedAt` | `string` (ISO) | Última actualización |

### `moon_visits/{uid}_{YYYY-MM-DD}` — Visitas y check-ins
El ID compuesto `{uid}_{YYYY-MM-DD}` garantiza un máximo de **1 check-in por socio por día**.

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | `{uid}_{YYYY-MM-DD}` |
| `uid` | `string` | UID del socio |
| `memberName` | `string` | Nombre del socio |
| `date` | `string` (ISO) | Fecha y hora exacta del check-in |
| `dateKey` | `string` | Fecha local `YYYY-MM-DD` |
| `pointsAwarded` | `number` | Siempre `10` |
| `codeUsed` | `string` | Código de recepción utilizado |
| `source` | `"reception_code" \| "coach"` | Origen del registro |
| `createdAt` | `string` (ISO) | Timestamp de creación |

### Puntos y Fases de Luna
Cada visita validada otorga **10 puntos**. Las fases se calculan automáticamente por número de visitas:

| Visitas mínimas | Fase de Luna | Puntos equivalentes |
|---|---|---|
| `0` | Luna nueva | `0` pts |
| `6` | Creciente | `60` pts |
| `20` | Cuarto | `200` pts |
| `45` | Gibosa | `450` pts |
| `90` | Luna llena | `900` pts |

### `moon_routines/{routineId}` — Rutinas
| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | ID de la rutina (p. ej. `r1`) |
| `name` | `string` | Nombre (p. ej. `Moon · 5 días`) |
| `goal` | `string` | Enfoque o ciclo |
| `days` | `Day[]` | Arreglo de días con `name`, `title` y `exercises[]` (`exId`, `sets`, `reps`, `rir`, `rest`, `rpe`, `kind`, `note`) |
| `isDefault` | `boolean` | Opcional, indica la rutina base del club |
| `updatedBy` | `string` | UID de quien editó |
| `updatedAt` | `string` (ISO) | Última actualización |

### `moon_sessions/{sessionId}` — Sesiones de entrenamiento
| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `string` | ID único de la sesión |
| `uid` | `string` | UID del socio |
| `routineId` | `string` | ID de la rutina ejecutada |
| `date` | `string` (ISO) | Fecha de cierre de la sesión |
| `dayIdx` | `number` | Índice del día (`-1` si fue entreno libre) |
| `name` | `string` | Nombre del día entrenado |
| `sets` | `Record<exId, SetRow[]>` | Series registradas (`w`, `r`, `done`, `rir`) |
| `minutes` | `number` | Duración total en minutos |
| `volumeKg` | `number` | Volumen total levantado en kg |
| `doneSets` | `number` | Total de series completadas |
| `createdAt` / `updatedAt` | `string` (ISO) | Fechas de control |

### `moon_drafts/{uid}` — Entreno en curso (borrador)
Guarda el avance en tiempo real mientras el socio entrena (`dayIdx`, `start`, `sets`, `extra`, `notes`, `updatedAt`) y se elimina al terminar o descartar la sesión.

### `moon_nutrition_plans/{uid | "default"}` y `moon_food_logs/{uid}_{YYYY-MM-DD}` — Plan alimenticio
- **`moon_nutrition_plans`**: plan por socio (`{uid}`) o plan base (`default`) con `kcal`, `prot`, `carbs`, `fat`, `water`, `meals[]`, `validFrom`, `validTo`, `updatedAt`.
- **`moon_food_logs`**: consumo diario por socio con `uid`, `dateKey`, `eaten[]`, `extras[]`, `water`, `updatedAt`.

### `moon_rewards/{rewardId}` y `moon_reward_redemptions/{redemptionId}` — Premios Moon
- **`moon_rewards`**: catálogo de premios (`id`, `name`, `cost`, `active`, `notes`). Si la colección está vacía, la app muestra los 3 premios base (`250`, `300`, `800` puntos; aliados pendientes de confirmar con Moon).
- **`moon_reward_redemptions`**: registro de canjes en recepción (`uid`, `memberName`, `rewardId`, `rewardName`, `cost`, `status`: `"pendiente" | "entregado"`, `createdAt`).

### `moon_config/club` — Configuración operativa
| Campo | Tipo | Descripción |
|---|---|---|
| `checkinCode` | `string` | Código vigente de recepción para check-in (lo define Moon; editable desde Firestore o `/coach/app`) |
| `pointsPerVisit` | `number` | `10` |
| `updatedBy` | `string` | UID de staff |
| `updatedAt` | `string` (ISO) | Última actualización |

---

## 3. Pasos para crear el proyecto en Firebase

1. Entra a [Firebase Console](https://console.firebase.google.com/) y haz clic en **Agregar proyecto** (p. ej. `moon-wellness-club`).
2. En el panel del proyecto, haz clic en el icono **Web (`</>`)** para registrar la app (p. ej. `moon-club-web`). Copia los valores de `firebaseConfig`:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
3. Activa **Authentication**:
   - Menú izquierdo → **Compilación → Authentication → Comenzar**.
   - Pestaña **Sign-in method** → habilita **Correo electrónico/contraseña** (sin necesidad de enlace por correo).
   - En **Settings → Authorized domains**, agrega `moon-club.vercel.app` (y el dominio propio de Moon cuando exista). `localhost` ya viene autorizado por defecto.
4. Crea **Cloud Firestore**:
   - Menú izquierdo → **Compilación → Firestore Database → Crear base de datos**.
   - Elige **Modo de producción** y la región más cercana (p. ej. `us-central1` o `us-south1`).
5. Publica las **Reglas de seguridad**:
   - Abre el archivo `firestore.rules` de este repositorio.
   - Pégalo en **Firestore Database → Reglas** y haz clic en **Publicar** (o despliégalo con Firebase CLI: `firebase deploy --only firestore:rules`).
6. Configura el **código inicial de recepción**:
   - En Firestore → **Datos**, crea la colección `moon_config`, documento ID `club`, con los campos:
     - `checkinCode` (`string`): el código que defina Moon (p. ej. el código diario/semanal de recepción)
     - `pointsPerVisit` (`number`): `10`
   - Más adelante, el equipo de Moon puede cambiar ese código directamente desde `/coach/app` (*Personalizar app → Código de recepción*).
7. **Cuentas de equipo (coach / admin)**:
   - Por seguridad, las cuentas nuevas registradas desde `/login` quedan con `role: "client"`.
   - Para dar acceso al panel `/coach`, entra a Firestore → `moon_members/{uid}` del integrante del equipo y cambia `role` a `"coach"` o `"admin"`.

---

## 4. Variables de entorno (local y Vercel)

Copia `.env.example` a `.env.local` para pruebas locales y agrega las mismas variables en **Vercel → tu proyecto → Settings → Environment Variables** (para *Production*, *Preview* y *Development*):

```bash
VITE_FIREBASE_API_KEY=tu-api-key
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=tu-sender-id
VITE_FIREBASE_APP_ID=tu-app-id

# Opcional: respaldo del código de recepción si aún no creaste moon_config/club
VITE_MOON_CHECKIN_CODE=
```

Después de guardar las variables en Vercel, haz **Redeploy** en *Deployments* para que Vite las incluya en el bundle.

---

## 5. Cómo probar el login real y los flujos

1. Crea `.env.local` en la raíz del proyecto con las credenciales reales de tu proyecto Firebase.
2. Inicia el servidor local:
   ```bash
   npm install
   npm run dev
   ```
3. Abre `/login`:
   - Verás que los botones de cuentas demo desaparecen automáticamente y el pie dice *"Tu cuenta y tu progreso se guardan de forma segura con Firebase."*
   - Crea una cuenta nueva en la pestaña **Crear cuenta** (correo + contraseña de al menos 6 caracteres).
   - Verifica en Firebase Console que apareció el usuario en **Authentication → Users** y su perfil en **Firestore → `moon_members/{uid}`** con `visitsCount: 0`, `points: 0` y `lunaPhase: "Luna nueva"`.
4. Prueba **Entreno**:
   - Entra a **Entreno**, toca **Empezar entreno**, registra una serie y termina la rutina.
   - Verifica en Firestore que la sesión se guardó en `moon_sessions/{sessionId}` y que el borrador en `moon_drafts/{uid}` se limpió al terminar.
5. Prueba **Check-in y puntos de Luna**:
   - Entra a **Logros** (desde la tarjeta de Logros en *Hoy*).
   - En **Tu fase lunar → Check-in en recepción**, ingresa el código definido en `moon_config/club.checkinCode` (o `VITE_MOON_CHECKIN_CODE`) y toca **Registrar visita**.
   - Verifica que suma **+10 puntos**, crea el documento en `moon_visits/{uid}_{YYYY-MM-DD}`, actualiza `moon_members/{uid}` y bloquea un segundo check-in el mismo día.
6. Prueba **cerrar y volver a iniciar sesión**:
   - Cierra sesión en la pestaña **Tú**, vuelve a `/login`, inicia sesión con el mismo correo/contraseña y confirma que tus entrenos y visitas siguen ahí.
7. **Volver a modo demo**:
   - Renombra o borra `.env.local` y reinicia `npm run dev`. La app volverá automáticamente al modo demo con `Mariana G.`, `Equipo Moon` y `Alex R.`.
