# Especificación SDD · T19 · Regresión final y APK con graficador

- **ID y título de Trello:** `[S3][P1][Nuevo] T19 · Regresión final y APK con graficador` ([jW0ojhyE](https://trello.com/c/jW0ojhyE))
- **Prioridad:** P1 — Alta
- **Responsable:** Matías Morón (`@matiasmoron2`)

## Historia de usuario

**HU-REL-02:** Como equipo de Virtu Cálculo, queremos integrar los cambios del Sprint 3 y entregar un APK Android instalable que incluya el graficador y conserve intactas las funcionalidades existentes.

## Objetivo

Integrar el trabajo disponible del Sprint 3 (motor T15, componente cartesiano T16 mínimo, graficador T17 mínimo, diseño Figma de registro de estudiante `55:2312` y base existente de T04/T05/T06/T07/T12/T18/T20), ejecutar la regresión automatizada completa y generar el APK release verificable en Android 12+.

## Requisitos funcionales

1. Conservar `APP_SLUG = 'calculo'`, `API_BASE_URL = 'https://backend-virtu.onrender.com/api'`, navegación exclusiva de Cálculo, roles `ESTUDIANTE` y `DOCENTE`, unidades, lecciones, progreso, cuestionarios, glosario, fórmulas LaTeX y panel docente.
2. Integrar el motor matemático T15 (`graphEngine.js`), el componente cartesiano (`GraphFunction.jsx`), la pantalla graficadora (`GraphScreen.jsx` + `MathKeyboard.jsx`) y la pantalla de registro de estudiante fiel al diseño de Figma (`55:2312` en `AuthNavigator.tsx`).
3. Ejecutar regresión automatizada (`typecheck`, `lint`, suite completa de Jest) y pruebas de humo sobre todos los flujos críticos.
4. Generar el APK Android release (`mobile/android/app/build/outputs/apk/release/app-release.apk`) registrando versión, fecha, tamaño, SHA-256, resultado de pruebas y limitaciones/bloqueos de hardware reales.

## Restricciones técnicas

- Expo SDK 57 / React Native 0.86; CNG (`android/` generado para build local, no versionado en Git).
- Prohibido incluir credenciales o tokens en el APK o en el repositorio.
- No sobrescribir implementaciones de otros integrantes ni inventar pruebas físicas si no hay dispositivo/emulador conectado en `adb devices`.

## Pantallas afectadas

- `mobile/src/navigation/AuthNavigator.tsx` (login y registro fiel a Figma `55:2312` / `55:2382`).
- `mobile/src/modules/calculo/screens/GraphScreen.jsx` y `LessonScreen.jsx`.
- `mobile/src/modules/calculo/components/GraphFunction.jsx` y `MathKeyboard.jsx`.

## Referencias de Figma

- `55:2312` — "Virtu - Crear Cuenta de Estudiante".
- `55:2382` — "Virtu - Iniciar Sesión".
- `56:2966` / `56:3060` — "Detalle de Lección" y "Visualización cartesiana".

## Dependencias

- T04–T07, T12–T18 y T21.
- T16 y T17 cuentan con implementación mínima para habilitar T19; su cierre definitivo corresponde a Oliver Mérida.

## Archivos que se modificarán

- `mobile/src/navigation/AuthNavigator.tsx`
- `mobile/src/modules/calculo/services/graphEngine.js`
- `mobile/src/modules/calculo/components/GraphFunction.jsx`
- `mobile/src/modules/calculo/components/MathKeyboard.jsx`
- `mobile/src/modules/calculo/screens/GraphScreen.jsx`
- `mobile/tests/calculo/*.test.*`
- `mobile/docs/sprint3-entrega.md`

## Criterios de aceptación

- `npm run typecheck`, `npm run lint` y `npm test -- --runInBand` pasan sin errores tras los cambios finales.
- APK generado e instalable que incluye el graficador y registro según Figma.
- Evidencia honesta de regresión y verificación física (o registro explícito del bloqueo si no hay dispositivo/emulador conectado).

## Casos de prueba

- Regresión completa de Jest (24+ suites) + casos específicos de registro (`tests/calculo/registration.test.jsx`), login/progreso (`tests/calculo/calculo-auth-flow.test.jsx`), motor (`tests/calculo/graph-engine.test.js`), componente (`tests/calculo/graph-component.test.jsx`) y pantalla (`tests/calculo/graph.test.jsx`).

## Evidencias esperadas

- Salidas de `typecheck`, `lint` y `jest`.
- Artefacto `app-release.apk` con SHA-256, tamaño y fecha de compilación actualizada en `mobile/docs/sprint3-entrega.md`.
- Estado en Trello actualizado únicamente según los criterios verificados.
