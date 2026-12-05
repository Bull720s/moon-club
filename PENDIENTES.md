# Moon Club: estado y pendientes

Código: `moon-club` (Vite + React + TypeScript). Todo se guarda en el navegador (localStorage + IndexedDB). Es una demo de frontend, sin backend.

## Decisiones de Luis (2026-12-05, corrección al brief)

- **App sencilla, cambios mínimos**: es la réplica de la app Aetherium con solo el cambio de marca (nombre, colores, logo, textos) y los datos reales de Moon. No se rediseñaron pantallas ni se agregaron funciones o secciones nuevas. Lo que en Aetherium era venta del software a coaches (marquesina de coaches, testimonios, programa de embajadores, precios por número de clientes) no se trasladó: no aplica a Moon y los nombres/testimonios eran inventados.
- **Luna NO es un personaje**: la asistente se llama Luna y su identidad es SOLO una luna creciente dorada sencilla (icono), sin cara, sin cuerpo, sin persona. La mascota personificada generada (luna con cara, diadema y tenis) quedó DESCARTADA: no está en la app ni en el repo (el archivo generado quedó solo en `~/workspace/moon-diseno/`, sin usar).
- **Logo**: el logo aprobado (luna creciente dorada + texto MOON) es un PNG binario y no se puede subir al repo por el conector (solo texto); la app usa el logo propio del club que ya estaba en el repo (`img/logo-full.png`) y el icono de luna creciente dorada para Luna.

## Hecho

- Sitio del club con rutinas Moon (Fuerza para empezar, Empuje, Jalón, Pierna, Glúteo), fases de Luna, membresías y datos reales del club (dirección, Instagram, correo).
- Asistente Luna (preguntas rápidas sobre el club y la app).
- Cuentas por usuario (registro y login de socia o equipo). Cuentas demo: Mariana G. (socia) y Equipo Moon.
- App del socio `/app`: Hoy, rutina de 5 días, registro de peso y reps por serie, peso de la sesión anterior, temporizador de descanso, récords, racha semanal, recuento anual, estadísticas (kg/lb), fotos de progreso, métricas corporales, plan alimenticio, biblioteca, comunidad, chat, compartir imagen para redes, logros y fases de Luna con premios.
- Panel del equipo `/coach`: socios, constructor de rutinas, librería, nutrición, recursos, pagos (simulados), comunidad, prospectos, personalizar app.
- Modo offline: service worker + manifest (instalable como app).
- Ejercicios: free-exercise-db (dominio público). Sin GIFs de pago.

## Falta (confirmar con Moon)

1. **Precios**: el repo del club dice Mensual $850, Anual Estándar $9,500 y Anual Plus $10,000, pero una revisión anterior de la app desplegada vio Trimestral $2,250 y Anual $8,400. Moon debe confirmar cuáles son los reales. No se cambió ningún precio en este PR.
2. **PIN de admin**: la app estática anterior tenía un PIN de acceso al panel. No se inventó uno nuevo; Moon debe definirlo.
3. **Aliados**: Moon tiene colaboraciones reales (por ejemplo Victorious). Los nombres y beneficios NO están en la app; Moon debe confirmar cuáles listar.
4. **Horarios**: no se publican horarios (no están verificados). La app anterior los tenía en una pantalla sin enlazar; no se trajeron.
5. **Pagos y backend**: hoy las cuentas y datos viven solo en el dispositivo donde se registran. Para datos reales hace falta backend (Supabase o similar) y procesador de pagos (Stripe). Los pagos del panel son simulados.
6. **Seguridad de cuentas**: el login actual es solo de demostración en el navegador y usa un hash débil (djb2) guardado en localStorage. Hay que reemplazarlo por autenticación real antes de usar datos reales; no registres contraseñas que uses en otros sitios.
7. **Iconos PWA**: `icon-192.png` e `icon-512.png` siguen en la raíz del repo, pero el build de Vite solo publica `public/`. Hay que moverlos a `public/` (o regenerarlos) para que el manifest los incluya.
8. **Vercel**: el proyecto debe usar el preset de framework **Vite** (build `npm run build`, salida `dist`). Si el proyecto de Vercel sigue en modo estático, hay que cambiarlo en el dashboard (ver `vercel.json`).
9. **Textos de ejemplo**: la dieta de 2800 kcal, el historial de Mariana G. y las publicaciones son datos de ejemplo.
10. **Notificaciones push reales**.
