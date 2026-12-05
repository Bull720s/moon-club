# Moon Club: estado y pendientes

Código: `moon-club` (Vite + React + TypeScript). Todo se guarda en el navegador (localStorage + IndexedDB). Es una demo de frontend, sin backend.

## Decisiones de Luis (2026-12-05, corrección al brief)

- **App sencilla, cambios mínimos**: es la réplica de la app Aetherium con solo el cambio de marca (nombre, colores, logo, textos) y los datos reales de Moon. No se rediseñaron pantallas ni se agregaron funciones o secciones nuevas. Lo que en Aetherium era venta del software a coaches (marquesina de coaches, testimonios, programa de embajadores, precios por número de clientes) no se trasladó: no aplica a Moon y los nombres/testimonios eran inventados.
- **Luna NO es un personaje**: la asistente se llama Luna y su identidad es SOLO una luna creciente dorada sencilla (icono), sin cara, sin cuerpo, sin persona. La mascota personificada generada (luna con cara, diadema y tenis) quedó DESCARTADA: no está en la app ni en el repo (el archivo generado quedó solo en `~/workspace/moon-diseno/`, sin usar).
- **Logo**: el logo aprobado (luna creciente dorada + texto MOON) es un PNG binario y no se puede subir al repo por el conector (solo texto); la app usa el logo propio del club que ya estaba en el repo (`img/logo-full.png`) y el icono de luna creciente dorada para Luna.

## Hecho

- Sitio del club con rutinas Moon (Fuerza para empezar, Empuje, Jalón, Pierna, Glúteo), fases de Luna, membresías y datos reales del club (dirección, Instagram, correo).
- Asistente Luna (preguntas rápidas sobre el club y la app).
- Cuentas por usuario (registro y login de socia o equipo). Cuentas demo: Mariana G. (socia), Equipo Moon (coach) y Alex R. (recepcionista/admin).
- App del socio `/app`: Hoy, rutina de 5 días, registro de peso y reps por serie, peso de la sesión anterior, temporizador de descanso, récords, racha semanal, recuento anual, estadísticas (kg/lb), fotos de progreso, métricas corporales, plan alimenticio, biblioteca, comunidad, chat, compartir imagen para redes, logros y fases de Luna con premios.
- Panel del equipo `/coach`: socios, constructor de rutinas, librería, nutrición, recursos, pagos (simulados), comunidad, prospectos, personalizar app.
- Modo offline: service worker + manifest (instalable como app).
- Ejercicios: free-exercise-db (dominio público). Sin GIFs de pago.

## Corregido 2026-12-05 (rama `correcciones-demo`, para presentación a Moon)

- **Cerrar sesión ya no deja la pantalla en negro**: en `Train.tsx` dos hooks (`useAchCelebration` y el estado del temporizador de descanso) estaban debajo del retorno temprano a `/login`; al salir, React veía menos hooks y la app se rompía. Ahora todos los hooks corren antes del retorno. De paso se resolvieron los 2 errores de lint que había en `Train.tsx`.
- **Rutas directas (`/app`, `/login`)**: `vercel.json` ya tenía el preset Vite y el rewrite SPA a `/index.html`; los 404 que se vieron eran del service worker de la app estática anterior, que seguía sirviendo la versión vieja en navegadores que ya la habían visitado. El caché del service worker se subió a `moon-v2` para borrar los cachés viejos, y la clave de datos locales pasó de `moon-v1` a `moon-v2` para no heredar el estado guardado de la app estática (ese estado viejo era el que mostraba precios, cuentas y publicaciones de la versión anterior). **Corrección (2da ronda, 2026-12-05): esa explicación era incorrecta — tras el merge los 404 seguían en producción. La causa real era `"cleanUrls": true` en `vercel.json`, que impedía que el destino `/index.html` del rewrite coincidiera. Ver la sección siguiente.**
- **Cuentas demo**: se recuperó la tercera cuenta (Alex R., recepcionista) y "Restaurar demo" ahora sí restaura el estado inicial (incluye borrar videos/recursos subidos), avisa con un mensaje y recarga la página.
- **Barra dorada "Entrenamiento en curso"**: ya no tapa el botón de cerrar sesión ni los botones de Registrar; además ya no se muestra a la vez que la barra de terminar rutina.
- **Precios del landing**: ya eran los del repo (Mensual $850, Anual Estándar $9,500, Anual Plus $10,000); los de Trimestral $750/mes y Anual $600/mes que se vieron eran de la versión estática vieja servida por el caché. Moon debe confirmar los reales de todos modos.
- **Ingresos del panel**: "Ingresos mensuales" ya no suma el precio anual completo ($10,350); ahora es el equivalente mensual (planes anuales entre 12): con los clientes demo da $1,641.67. Lo mismo en "Mis pagos".
- **Maqueta del landing**: la tira de la semana usa las fechas reales de la semana actual y la barra ya no dice "Rutina en progreso · 01:06"; ahora dice "Tu rutina de hoy · Empezar".
- **Textos**: "Diciembre de 2026" (antes "Diciembre De 2026"), "1 día" (antes "1 días"), el login ya avisa si se envía vacío, y "Ver app del cliente" entra como la socia demo en vez de rebotar al login.

## Corregido 2026-12-05 (2da ronda, rama `correcciones-demo-2`, para presentación a Moon)

Verificación en vivo tras el merge del PR #3 (5+ min después, con recargas duras): 5 de 8 puntos pasaban, pero 3 fallos seguían. Esta ronda los corrige; no se mergea hasta que Luis lo apruebe.

- **Rutas directas (`/app`, `/login`) — causa real**: los 404 seguían en producción tras el PR #3, así que la explicación anterior (service worker viejo) era incorrecta. `vercel.json` tenía `"cleanUrls": true` junto al rewrite SPA a `/index.html`; con `cleanUrls` activo Vercel quita la extensión `.html` y el destino `/index.html` del rewrite nunca coincide, así que las rutas directas daban 404. Se quitó `"cleanUrls"` de `vercel.json` (el rewrite y el preset Vite se mantienen). El caché del service worker se subió a `moon-v3` para descartar cachés anteriores. Queda por confirmar en el dashboard de Vercel que el preset del proyecto sea Vite (ver punto 8).
- **Cerrar sesión ahora va a la landing**: salía a `/login`; ahora el guard de `Train.tsx` redirige a `/`.
- **"Restaurar demo" ya no es un no-op**: el botón pedía `confirm()` nativo del navegador, que en navegadores automatizados/headless se auto-descarta (devuelve `false`) y el reset nunca corría: ni aviso, ni limpieza. Ahora la confirmación es en la propia página (primer toque arma el botón, segundo toque ejecuta), el reset borra el estado demo (`moon-v2` en localStorage + blobs de IndexedDB, con tope de 1.5 s para no bloquear), muestra "Datos de demostración restaurados." y recarga. Las 3 cuentas demo quedan intactas.
- **Textos**: el encabezado de Resumen ya no capitaliza cada palabra ("Sábado, 5 de diciembre", no "Sábado, 5 De Diciembre"); el pie del Calendario ahora muestra "3 días entrenados este mes" con su espacio; "Ingresos mensuales" se formatea con 2 decimales ($1,641.67, no $1,641.667).
- **Pies fijos**: más espacio inferior en el área de scroll (base 110 → 140 px; con barra de terminar rutina 170 → 200 px; con barra dorada 190 → 220 px) para que el contenido nunca quede tapado por la barra "Cancelar / Terminar rutina", la barra dorada o la navegación inferior.

## Falta (confirmar con Moon)

1. **Precios**: el repo del club dice Mensual $850, Anual Estándar $9,500 y Anual Plus $10,000, pero una revisión anterior de la app desplegada vio Trimestral $2,250 y Anual $8,400. Moon debe confirmar cuáles son los reales. No se cambió ningún precio en este PR.
2. **PIN de admin**: la app estática anterior tenía un PIN de acceso al panel. No se inventó uno nuevo; Moon debe definirlo. (El check-in con código para ganar puntos es propuesta de Luis, fase posterior; no está en la app.)
3. **Aliados**: Moon tiene colaboraciones reales (por ejemplo Victorious). Los nombres y beneficios NO están en la app; Moon debe confirmar cuáles listar.
4. **Horarios**: no se publican horarios (no están verificados). La app anterior los tenía en una pantalla sin enlazar; no se trajeron.
5. **Pagos y backend**: hoy las cuentas y datos viven solo en el dispositivo donde se registran. Para datos reales hace falta backend (Supabase o similar) y procesador de pagos (Stripe). Los pagos del panel son simulados.
6. **Seguridad de cuentas**: el login actual es solo de demostración en el navegador y usa un hash débil (djb2) guardado en localStorage. Hay que reemplazarlo por autenticación real antes de usar datos reales; no registres contraseñas que uses en otros sitios.
7. **Iconos PWA**: `icon-192.png` e `icon-512.png` siguen en la raíz del repo, pero el build de Vite solo publica `public/`. Hay que moverlos a `public/` (o regenerarlos) para que el manifest los incluya.
8. **Vercel**: `vercel.json` ya declara preset Vite + rewrite SPA (sin `cleanUrls`, corregido en la 2da ronda). Conviene confirmar en el dashboard del proyecto (Settings → General → Framework Preset = Vite; Build Command `npm run build`; Output Directory `dist`) y probar un enlace directo a `/app` tras el despliegue. Si los 404 directos persistieran con el rewrite ya corregido, el preset del dashboard sería la causa restante.
9. **Textos de ejemplo**: la dieta de 2800 kcal, el historial de Mariana G. y las publicaciones son datos de ejemplo.
10. **Notificaciones push reales**.
11. **Fotos y videos reales del gimnasio**: la animación de cada ejercicio y la "Rutina en video" usan ilustraciones y fotos genéricas de stock, no del gimnasio Moon. Faltan fotos/videos reales de Moon; no se inventaron.
