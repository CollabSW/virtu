# Plan de Pruebas · Sprint 3 · Virtu Cálculo (T21)

- **Ticket Trello:** [T21 — Testing: elaborar plan y casos de prueba](https://trello.com/c/ubshbC4l)
- **Responsable de diseño del plan:** Matías Diego Morón Vallejo (`@matiasmoron2`)
- **Coordinación de ejecución (T22):** Oliver Mérida (`@olivermerida3`), junto con Esteban Medrano y Jhaelin Alvarado.
- **Estado del plan:** **Elaborado y listo para ejecución en T22.** Este documento define la estrategia, criterios y matriz reproducible; **no** afirma que los casos físicos hayan sido ejecutados.

---

## 1. Fuentes y trazabilidad

- Tablero Trello: [Calculo Virtu sprint 3](https://trello.com/b/s92147xN/calculo-virtu-sprint-3) (criterios de T04–T07, T12–T13, T15–T20, T22).
- Documentación funcional y técnica: ERS §3.2.3, §3.2.4, §3.3.5 y §4; Change Request CR-01; Wireframes QuizEngine (pp. 5–7); Especificación API Virtu (`https://backend-virtu.onrender.com/docs/`); arquitectura en `mobile/docs/specs/core/`.
- Diseño Figma: [virtu-calculo](https://www.figma.com/design/vNKYA4EiSEN2Eb7Ysyi0tr/virtu-calculo) (`55:2312` Registro, `55:2382` Login, `56:2966`/`56:3060` Lección y Gráfica, `56:3853` Progreso, entre otros).
- Matriz estructurada asociada: [`MATRIZ_CASOS_PRUEBA.csv`](./MATRIZ_CASOS_PRUEBA.csv).

## 2. Alcance y regla fundamental de Virtu Cálculo

La aplicación móvil (`com.virtu.calculo`, `APP_SLUG=calculo`) es exclusiva de **Cálculo**:
- No existe ni debe reaparecer pantalla de selección de materias.
- Tras el login, el estudiante accede directo a Cálculo y el docente a su panel de cursos.
- Se prueban únicamente funcionalidades reales soportadas por el ERS, CR-01 y el backend oficial (sin rachas, insignias ni recuperación de contraseña sin endpoint).

## 3. Criterios de entrada (Entry Criteria)

1. Rama integrada con los cambios de Sprint 3 (`T04–T07`, `T12`, `T15–T18`, `T20` y registro Figma `55:2312`).
2. `npm run typecheck`, `npm run lint` y `npm test -- --runInBand --testTimeout=15000` aprobados en `mobile/`.
3. APK compilado o build de desarrollo disponible con `APP_SLUG=calculo` apuntando a `https://backend-virtu.onrender.com/api`.
4. Cuentas de prueba válidas de `ESTUDIANTE` y `DOCENTE` entregadas por el equipo (sin almacenar contraseñas ni tokens en el repositorio).
5. Dispositivo o emulador **Android 12+** con ancho mínimo de **360 dp**.

## 4. Criterios de salida (Exit Criteria)

1. 100 % de los casos **P0** ejecutados y aprobados con evidencia verificable.
2. 100 % de los casos **P1** ejecutados y aprobados, o con bloqueo externo documentado y responsable asignado.
3. Cero defectos abiertos de severidad **P0** o **P1** sin re-testear tras corrección.
4. Matriz `MATRIZ_CASOS_PRUEBA.csv` actualizada con estado real (`Aprobado`, `Fallido`, `Bloqueado`) y evidencias adjuntas en **T22** antes de declarar **T19** como Done.

## 5. Datos reales disponibles y bloqueos conocidos

- **Backend oficial:** `https://backend-virtu.onrender.com/api` (HTTPS).
- **Cuestionario real de referencia:** ID `30001` (lección 2, 5 preguntas × 4 opciones) e intento previo `90001` con calificación oficial `5.8` (4/5 aciertos) registrado en historial.
- **Bloqueos potenciales a registrar si ocurren en T22:**
  - *Backend:* Si una lección de Cálculo no tiene asignado `tieneCuestionario: true` y `cuestionarioId` válido en el entorno de pruebas, los casos `QA-QUIZ-*` dependientes se marcan `Bloqueado`.
  - *Dispositivo:* Sin dispositivo físico/emulador en `adb devices`, los casos físicos (`QA-REG-02`, `QA-REG-03`, render nativo de `react-native-svg` y mediciones en 360 dp) permanecen `Pendiente de ejecución`.
  - *Temporizador:* Solo aparece cuando la API entrega `tiempoLimiteSegundos` con valor positivo; nunca se inventa localmente.

## 6. Estrategia de defectos, severidades y formato de evidencia

### Severidades
- **P0 — Crítica / Bloqueante:** Crash, pérdida de sesión/datos, ejecución de código inseguro, doble envío en cuestionario, calificación incorrecta, unión de ramas a través de asíntotas o fallo al instalar/abrir APK. Bloquea entrega.
- **P1 — Alta:** Flujo funcional roto con alternativa parcial, error HTTP mal manejado, falla de navegación exclusiva de Cálculo, desbordamiento horizontal en 360 dp o contraste < 4.5:1 / texto < 16 sp.
- **P2 — Media:** Detalle visual menor, texto truncado no crítico o mejora de usabilidad que no bloquea el flujo.

### Formato de reporte de defectos (`BUG-xx`)
Cada defecto detectado durante T22 se registra en Trello como tarjeta `BUG-xx` con:
1. **ID y Título**
2. **Severidad** (`P0` / `P1` / `P2`) y **Caso de prueba asociado** (`QA-...`)
3. **Entorno** (dispositivo, versión de Android, versión/SHA del APK, red)
4. **Pasos reproducibles**
5. **Resultado esperado vs. resultado observado**
6. **Evidencia** (captura de pantalla, log de red/consola o salida de `adb logcat`)
7. **Responsable** y **Estado** (solo se cierra tras re-ejecutar el caso y aprobarlo).

### Formato de evidencia requerida
- **Pruebas automatizadas:** Salida de consola completa de `typecheck`, `lint` y `jest`.
- **Pruebas manuales/dispositivo:** Captura de pantalla en ancho 360 dp (nombrada `<ID_CASO>_<dispositivo>.png`), código HTTP observado cuando aplique y registro de versión/SHA-256 del APK.

## 7. Resumen de cobertura de la matriz

La matriz completa en [`MATRIZ_CASOS_PRUEBA.csv`](./MATRIZ_CASOS_PRUEBA.csv) contiene **55 casos** trazables a los 7 bloques obligatorios:
1. **Autenticación, registro y navegación (`QA-AUTH-*`, `QA-NAV-*`)**: login, registro Figma + validación colegio/curso + HTTP 409, JWT, persistencia `/auth/me`, expiración, roles y navegación exclusiva de Cálculo.
2. **Contenidos (`QA-CONT-*`)**: unidades, lecciones, detalle, marcar estudiado, actualización de progreso y rechazo de materia ajena.
3. **Cuestionarios (`QA-QUIZ-*`)**: 5×4 secuencial, bloqueo de edición, feedback inmediato, aprobación 4/5, nota oficial del servidor, reintentos ilimitados y temporizador condicional.
4. **Glosario y fórmulas (`QA-GLOS-*`, `QA-LATEX-*`)**: listado, búsqueda case-insensitive, sin resultados, error de conexión, LaTeX (fracciones, raíces, potencias, límites, derivadas) y acción contextual T18.
5. **Motor y graficador (`QA-GRAF-*`)**: `x^2`, `sin(x)`, `1/x`, `tan(x)`, discontinuidades, división por cero, entradas inválidas, funciones no permitidas, dominios/rangos, segmentación, teclado matemático, graficado offline y 360 dp.
6. **Panel docente (`QA-DOC-*`)**: cursos, estudiantes, curso vacío, progreso, resultados por lección, aciertos/errores y solo lectura.
7. **Calidad, red y compatibilidad (`QA-NET-*`, `QA-A11Y-*`, `QA-REG-*`)**: HTTP 400/401/403/404, sin conexión, timeout, reconexión, texto ≥ 16 sp, contraste ≥ 4.5:1, Android 12+, 360 dp sin scroll horizontal, regresión automatizada, instalación limpia de APK y estabilidad de 30 min.
