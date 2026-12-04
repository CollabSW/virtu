# Diseño · Sprint 3 Cálculo (T15, T19, T21) + desbloqueo mínimo de T16/T17

Fecha: 2026-12-02. Responsable de ejecución: sesión OpenCodeacting como `matias Moron` (admin del tablero).
Tarjetas del tablero **Calculo Virtu sprint 3** (`https://trello.com/b/s92147xN/calculo-virtu-sprint-3`).

## Intención

Entregar las tarjetas asignadas a Matías Morón del Sprint 3: el motor de graficado (**T15**), el plan de
pruebas (**T21**) y la regresión final con APK que incluya el graficador (**T19**). T19 no puede cerrarse sin
gráficas, así que se implementa la parte mínima necesaria de **T16** (componente de gráfica) y **T17**
(pantalla Graficadora), que son de Oliver y quedan sin cerrar por su responsable.

## Objetivos

- Motor que evalúe `f(x)` de forma segura (sin `eval`), con lista blanca de operaciones, límites y
  discontinuidades detectable.
- Gráfica cartesiana renderizada con `react-native-svg`, coherente con el diseño Figma
  `virtu-calculo` nodo `56:3060` ("Representación Gráfica Cartesiana").
- Pantalla Graficadora alcanzable desde la lección de Cálculo, con entrada `f(x)`, dominio editable,
  ejemplos, validación y estados vacío/error.
- Plan de pruebas trazable al ERS y ejecutable por T22, sin presentarlo como ejecutado.
- Regresión (lint + typecheck + suite completa) y APK Android local con el graficador incorporado.

## No objetivos (anti-objetivos)

- No tocar contratos del backend, endpoints ni datos académicos; el graficado es 100 % local.
- No inventar expresiones evaluables para el glosario (**T18**, de Jhaelin): sigue fuera de alcance.
- No cerrar T16/T17/T18/T22 ni cambiar su responsable; solo dejar evidencia.
- No afirmar pruebas no realizadas: sin dispositivo Android conectado no hay instalación limpia ni
  sesión de 30 minutos; se registra ese límite explícitamente.

## Restricciones

- Expo SDK 57 / RN 0.86, npm únicamente, dependencias solo con `npx expo install` (aprobado por el lead
  para `react-native-svg` en esta sesión).
- Sin directorios `ios/`/`android/` versionados: CNG, `app.json` + config plugins.
- ERS: texto de cuerpo ≥ 16sp, contraste ≥ 4.5:1, usable a 360dp sin scroll horizontal, indicador de
  carga si tarda > 1s, Android 12+.
- Tokens de `src/config/theme.js` y componentes de `src/shared/components/`; nada de colores sueltos.

## Enfoques considerados

| Decisión | Alternativas | Elegida y motivo |
| --- | --- | --- |
| Motor de evaluación | (a) parser propio con lista blanca; (b) `mathjs` | **(a)**: cero dependencias, control total de discontinuidades y límites, y cumple "jamás usar eval". `mathjs` pesa y también exige restringir; se puede sumar después si la lista blanca queda corta. |
| Render de la gráfica | (a) `react-native-svg`; (b) `View`s nativas | **(a)**, aprobado por el lead: curvas suaves, asíntota punteada y círculo abierto fieles al Figma; SVG es la ruta soportada por Expo. |
| APK | (a) build local con Gradle; (b) EAS cloud; (c) sin APK | **(a)**, aprobado por el lead: SDK Android y JDK presentes. Fallback (b) si el build local falla; (c) solo si ambas fallan, y T19 queda con evidencia parcial (no Done). |

## Contrato del motor (T15)

Archivo: `mobile/src/modules/calculo/services/graphEngine.js`. Sin dependencias.

```js
export const GRAPH_LIMITS = {
  maxExpressionLength: 120, // caracteres
  maxTokens: 200,           // tokens del AST
  maxDepth: 32,             // profundidad de anidamiento
  maxSamples: 400,          // puntos muestreados
};

export function graphFunction(expression, { min = -10, max = 10, samples = 200 } = {}) {
  // → { ok: true, branches: [{ points: [{ x, y }] }], discontinuities: [{ x }], xDomain: { min, max } }
  // → { ok: false, error: { code, message } }
}
```

- Gramática: números decimales, `x`, `+ - * / ^`, paréntesis, unario `-`, constantes `pi`/`e`,
  funciones `sin cos tan sqrt abs ln log exp`. **Multiplicación implícita no se admite** (`2x` es error):
  la ayuda de sintaxis de la UI lo indica. Se agrega solo si los alumnos lo piden.
- `eval`/`Function` prohibidos: parseo por descenso recursivo a AST y evaluación por intérprete propio.
- Códigos de error: `empty-expression`, `expression-too-long`, `unknown-token`, `unexpected-token`,
  `too-complex`, `invalid-domain`, `division-by-zero`, `not-a-number`.
- Discontinuidades: se marcan los `x` donde la evaluación no es finita o donde hay salto de signo con
  magnitudes grandes; la curva se corta ahí (ramas separadas) y **no** se une a través de la asíntota.
  Heurística, no análisis symbolic: `ponytail: detección de asíntotas por muestreo heurístico; upgrades a
  análisis de denominador cuando se necesiten más funciones`.
- Dominio: `min < max`, valores finitos, span ≤ 1000. Rango vertical: automático con 10 % de padding.

## UI (T16 mínimo + T17 mínimo)

- `mobile/src/modules/calculo/components/GraphFunction.jsx`: SVG con ejes X/Y, cuadrícula tenue, una
  `Path` por rama, asíntota vertical punteada con círculo abierto, badge "Asíntota: x = n" y leyenda
  ("Ramas de f(x)", "Asíntota vertical (no definida)", "x = n no pertenece"). Colores tomados del Figma
  y mapeados a los tokens de `matiasDesign`/`theme.js`.
- `mobile/src/modules/calculo/screens/GraphScreen.jsx`: título, campo `f(x)`, campos de dominio (x mín /
  x máx, por defecto -10 / 10), botones de ejemplo `x^2`, `sin(x)`, `1/x`, botón "Graficar", ayuda de
  sintaxis, estados vacío / error / resultado. Texto ≥ 16sp, contraste ≥ 4.5:1, sin desbordes a 360dp.
- Entrada: `LessonScreen` ya cambia de vista por estado local (`quiz`); el graficador se engancha igual
  (`graph`), sin tocar el navegador ni crear rutas nuevas de Expo Router.
- Figma: el archivo `virtu-calculo` (`vNKYA4EiSEN2Eb7Ysyi0tr`) **no tiene** pantalla "Graficadora"; la
  plantilla es la tarjeta de graficado dentro de "Detalle de Lección - Dominio de Funciones" (56:2966).
  El formulario se compone con el lenguaje visual ya implementado en login/progreso.

## Pruebas

- `mobile/tests/calculo/graph-engine.test.js`: `x^2`, `sin(x)`, `1/x` (asíntota y ramas separadas),
  expresión inválida, división por cero, límites (longitud, complejidad), dominio inválido.
- `mobile/tests/calculo/graph.test.jsx`: la pantalla grafica `x^2`, muestra error comprensible para una
  expresión inválida, y permite volver a la lección.
- Regresión: `npm run lint`, `npm run typecheck`, `npm test -- --runInBand` (suite completa) desde `mobile/`.

## Entregables por tarjeta

| Tarjeta | Entregable | Evidencia / cierre |
| --- | --- | --- |
| T15 | `graphEngine.js` + pruebas | Suite verde; comentario en Trello con contrato y límites; mover a Done. |
| T21 | `mobile/docs/sprint3-plan-pruebas.md` | Matriz con ID, objetivo, requisito/historia, prioridad, precondiciones, pasos, resultado esperado, evidencia; criterios de entrada/salida; formato de defectos; trazabilidad a ERS y tickets; reutilizable por T22/T13. Comentar en Trello; mover a Done. |
| T19 | Regresión + APK | Rama `feature/core2-S3-grafico` desde `develop`; checklist de humo ejecutada; APK local con graficador; artefacto registrado (ruta, tamaño, versión) y enlace en Trello. Done solo con APK y pruebas; si el build falla, evidencia parcial y tarjeta en In Progress. |
| T16/T17 | Implementación mínima | Comentario en sus tarjetas con lo implementado y lo pendiente de pulido; **no** se cierran. |

## Límites conocidos

- Sin dispositivo Android conectado (`adb devices` vacío): no hay instalación limpia, prueba física ni
  sesión de 30 minutos. La verificación visual queda en web/Jest y revisión manual por el usuario.
- El build local genera `android/` (ignorado por Git) y puede pedir licencias del SDK.
- La detección de asíntota vertical es heurística por muestreo.
- T22 (ejecución del plan) sigue siendo de Oliver: aquí solo se prepara el plan.
