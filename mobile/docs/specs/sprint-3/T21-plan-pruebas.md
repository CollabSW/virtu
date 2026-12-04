# Especificación SDD · T21 · Testing: elaborar plan y casos de prueba

- **ID y título de Trello:** `[S3][P1] T21 · Testing: elaborar plan y casos de prueba` ([ubshbC4l](https://trello.com/c/ubshbC4l))
- **Prioridad:** P1 — Alta
- **Responsable:** Matías Morón (`@matiasmoron2`), en coordinación con Oliver Mérida (T22), Esteban Medrano y Jhaelin Alvarado.

## Historia de usuario

**HU-QA-02:** Como equipo, queremos un plan de pruebas verificable, reproducible y trazable al ERS que cubra todas las funcionalidades exigidas antes de la entrega final del APK.

## Objetivo

Diseñar y documentar el plan maestro de pruebas del Sprint 3 y su matriz estructurada de casos de prueba positivos, negativos, de borde y de regresión, dejando claros los criterios de entrada/salida, manejo de defectos y evidencias requeridas para su ejecución en T22.

## Requisitos funcionales

1. Crear el plan formal en `docs/testing/PLAN_PRUEBAS_SPRINT_3.md` y la matriz en `docs/testing/MATRIZ_CASOS_PRUEBA.csv`.
2. Incluir por cada caso: `ID`, `Ticket relacionado`, `Requisito`, `Objetivo`, `Prioridad`, `Precondiciones`, `Datos de prueba`, `Pasos`, `Resultado esperado`, `Evidencia requerida` y `Estado de ejecución`.
3. Cubrir explícitamente:
   - Autenticación, registro, JWT, persistencia de sesión, roles `ESTUDIANTE` y `DOCENTE`, restricción de accesos y navegación exclusiva de Cálculo (sin selección de materias).
   - Contenidos: unidades, lecciones, detalle de lección, marcar como estudiado y actualización de progreso.
   - Cuestionarios: 5 preguntas × 4 alternativas, una por pantalla, confirmación e inmutabilidad, feedback inmediato, aprobación ≥ 4/5, calificación oficial del servidor, reintentos ilimitados y temporizador condicional.
   - Glosario y fórmulas: listado, búsqueda case-insensitive, búsqueda sin resultados, errores de conexión, LaTeX (fracciones, raíces, potencias, límites, derivadas) y enlace contextual a gráfica cuando exista función validada.
   - Motor y graficador: `x^2`, `sin(x)`, `1/x`, funciones discontinuas, división por cero, entradas inválidas, funciones no permitidas, dominios/rangos, segmentación, ejes/etiquetas y visualización a 360 dp.
   - Panel docente: cursos, lista de estudiantes, curso sin estudiantes, progreso, resultados por lección, aciertos/errores y modo solo lectura.
   - Calidad y compatibilidad: HTTP 400/401/403/404, sin conexión, timeout, reconexión, texto ≥ 16 sp, contraste ≥ 4.5:1, Android 12+, ancho ≥ 360 dp y ausencia de scroll horizontal innecesario.
4. Definir criterios de entrada, criterios de salida, estrategia y formato de reporte de defectos (`BUG-xx`), niveles de severidad (`P0`/`P1`/`P2`) y formato de evidencia.

## Restricciones técnicas

- No confundir la elaboración del plan (T21) con su ejecución física completa (T22).
- Ningún caso físico pendiente debe reportarse como ejecutado o aprobado sin evidencia real.
- No incluir contraseñas reales ni tokens en el repositorio.

## Pantallas afectadas

- No aplica modificación directa de UI; cubre todo el flujo de Virtu Cálculo (Auth, Inicio/Unidades, Lección, QuizEngine, Glosario, Graficador y Panel Docente).

## Referencias de Figma

- `virtu-calculo` (`https://www.figma.com/design/vNKYA4EiSEN2Eb7Ysyi0tr/virtu-calculo`), nodos `55:2312`, `55:2382`, `56:2449`, `56:2647`, `56:2966`, `56:3139`, `56:3291`, `56:3505`, `56:3642`, `56:3853`, `56:4008`–`56:4588`.

## Dependencias

- Criterios de aceptación de T04–T07, T12–T13, T15–T20 y T22.
- T21 bloquea la ejecución coordinada en T22.

## Archivos que se modificarán

- `docs/testing/PLAN_PRUEBAS_SPRINT_3.md`
- `docs/testing/MATRIZ_CASOS_PRUEBA.csv`
- `mobile/docs/sprint3-plan-pruebas.md` (referencia sincronizada)

## Criterios de aceptación

- Plan y matriz completos, trazables a requisitos y tickets, con pasos reproducibles y resultados esperados verificables.
- Listo para que Oliver Mérida coordine la ejecución en T22 sin afirmar ejecuciones no realizadas.

## Casos de prueba

- Verificación documental de completitud de columnas, cobertura de los 7 bloques obligatorios y consistencia con los endpoints reales de Swagger (`/auth/login`, `/auth/register`, `/auth/me`, `/contenidos/calculo`, `/lecciones/:id`, `/cuestionarios/:id/*`, `/glosarios/calculo`, `/docente/*`).

## Evidencias esperadas

- Archivos `docs/testing/PLAN_PRUEBAS_SPRINT_3.md` y `docs/testing/MATRIZ_CASOS_PRUEBA.csv` en el repositorio.
- Comentario en Trello T21 con rutas de los entregables y resumen de cobertura.
