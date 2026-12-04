# Sprint 3 Cálculo: graficador de funciones + entrega (T15, T17, T19, T21) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Entregar el motor de graficado (T15), la pantalla Graficadora con su componente de gráfica (T16/T17 mínimos), el plan de pruebas (T21) y la regresión con APK local que incluya el graficador (T19).

**Architecture:** Motor propio de evaluación (parser descendente recursivo + intérprete de AST, sin `eval`) que devuelve ramas y discontinuidades; la capa visual renderiza esas ramas con `react-native-svg` dentro de una pantalla que se engancha por estado local en `LessonScreen`, igual que hoy se hace con el cuestionario. Sin backend: todo el graficado es local.

**Tech Stack:** Expo SDK 57, React Native 0.86, React 19, TypeScript estricto, `react-native-svg` (nueva dependencia, aprobada por el lead), Jest + `jest-expo` + React Native Testing Library.

**Spec:** `mobile/docs/superpowers/specs/2026-12-02-sprint3-calculo-grafico-design.md`

## Global Constraints

- Comandos desde `mobile/`. npm únicamente; dependencias solo con `npx expo install <pkg>`.
- Prohibido `eval`/`new Function` en el motor. Sin directorios `ios/`/`android/` versionados (CNG).
- ERS: texto de cuerpo ≥ 16sp, contraste ≥ 4.5:1, usable a 360dp sin scroll horizontal, indicador de carga si tarda > 1s, Android 12+.
- Colores y espaciados desde `src/config/theme.js` y tokens de `useMatiasDesign()`; nada de colores sueltos.
- Tests solo en `mobile/tests/**/*.test.[jt]s?(x)`; fixtures/mocks en `tests/`, nunca en `src/`.
- Commits: Conventional Commits en español con el código de tarjeta, p. ej. `feat(T15): motor seguro para graficar funciones f(x)`.
- No afirmar pruebas no realizadas: sin dispositivo Android (`adb devices` vacío) no hay instalación limpia ni sesión de 30 min.
- Suite completa: `npm test -- --runInBand --testTimeout=15000`. Con el default de 5 s, el test de Core 2
  `tests/quiz/QuizEngine.test.tsx` ("completes a 5x4 lesson with 0 correct answers") agota el tiempo en esta
  máquina; con 15 s pasa 18/18 (mismo comando que ya documenta `mobile/docs/calculo-entrega.md`).
- Los mocks de `react-native-webview` y cualquier mock nuevo van en `mobile/tests/setup.js`.

## Review Focus

1. `1/x` en x=0: la curva debe quedar partida en dos ramas, con asíntota marcada, y **no** un arco que cruce la discontinuidad. (Test en Task 1.)
2. Entrada del usuario: cadena vacía, `2x` (sin `*`), `x^^2`, 200 caracteres, `1/0` → error comprensible en pantalla, sin excepción ni pantalla en blanco. (Tests en Task 1 y Task 3.)
3. El graficador no debe llamar al backend ni a imágenes externas: se dibuja localmente aunque no haya red. (Test en Task 3: el mock `request` no debe ser invocado.)
4. 360dp: ejes, leyenda de 3 ítems y badge de asíntota no deben desbordar ni solaparse. (Tests en Task 2/3 sobre textos y estructura; el ancho real se revisa en dispositivo/web a mano.)
5. Regresión: login, progreso, historial, cuestionario 5×4, glosario y fórmulas KaTeX siguen verdes tras el cambio. (Suite completa en Task 5.)

---

### Task 0: Preparación de rama y base

**Files:**
- Create: rama `feature/core2-S3-grafico`
- Commit pendiente: `AGENTS.md` (ya modificado en el working tree) y `mobile/docs/superpowers/specs/2026-12-02-sprint3-calculo-grafico-design.md`

**Interfaces:**
- Consumes: working tree actual (rama `feature/calculo-api-integration`, 3 commits por delante de `develop`, 0 por detrás; en `develop` la integración de Core 2 fue revertida, commit `5d798bd`).
- Produces: rama de trabajo con base correcta y árbol limpio.

- [ ] **Step 1: Crear la rama desde el HEAD actual**

Run (desde la raíz del repo):
```bash
git checkout -b feature/core2-S3-grafico
```
Expected: rama creada; `git branch --show-current` → `feature/core2-S3-grafico`. No usar `develop` como base: no contiene la integración de Core 2 ni la de Cálculo que la app necesita.

- [ ] **Step 2: Commitear la documentación previa**

```bash
git add AGENTS.md mobile/docs/superpowers/specs/2026-12-02-sprint3-calculo-grafico-design.md
git commit -m "docs(calculo): guia de agente y diseño del graficador del Sprint 3"
```
Expected: commit creado; `git status --short` sin cambios pendientes.

---

### Task 1: Motor seguro para graficar f(x) (T15)

**Files:**
- Create: `mobile/src/modules/calculo/services/graphEngine.js`
- Test: `mobile/tests/calculo/graph-engine.test.js`

**Interfaces:**
- Consumes: nada de otros tasks (tarea base).
- Produces:
  - `GRAPH_LIMITS = { maxExpressionLength: 120, maxTokens: 200, maxDepth: 32, maxSamples: 400 }`
  - `graphFunction(expression, { min = -10, max = 10, samples = 200 } = {})` →
    `{ ok: true, branches: [{ points: [{ x, y }] }], discontinuities: [{ x }], xDomain: { min, max } }` |
    `{ ok: false, error: { code, message } }`
  - Códigos de error: `empty-expression`, `expression-too-long`, `unknown-token`, `unexpected-token`, `too-complex`, `invalid-domain`, `division-by-zero`, `not-a-number`.

- [ ] **Step 1: Escribir el test que falla**

Crear `mobile/tests/calculo/graph-engine.test.js` con estos casos (nombres exactos):
- `grafica x^2 con valores correctos`: `graphFunction('x^2', { min: -2, max: 2, samples: 5 })` → `ok === true`, `branches.length === 1`, 5 puntos, y del punto con `x === 0` es `0`, y del punto con `x === 2` es `4` (tolerancia 1e-9).
- `grafica sin(x) dentro de [-1, 1]`: `graphFunction('sin(x)', { min: -Math.PI, max: Math.PI, samples: 21 })` → todos los `y` en [-1.000001, 1.000001].
- `detecta la asintota de 1/x y separa las ramas`: `graphFunction('1/x', { min: -1, max: 1, samples: 5 })` → `discontinuities` contiene un `x` con `Math.abs(x) < 0.5` y `branches.length >= 2` (la curva no une los lados).
- `rechaza una expresion vacia` → `error.code === 'empty-expression'`.
- `rechaza multiplicacion implicita` (`'2x'`) → `error.code === 'unknown-token'`.
- `rechaza una expresion demasiado larga` (`'x+'.repeat(80)`) → `error.code === 'expression-too-long'`.
- `rechaza un dominio invalido` (`{ min: 5, max: 1 }`) → `error.code === 'invalid-domain'`.
- `reporta division por cero` (`'1/0'`) → `error.code === 'division-by-zero'`.
- `rechaza una expresion demasiado profunda` (`'('.repeat(40) + 'x' + ')'.repeat(40)`) → `error.code` es `too-complex` o `unexpected-token`.

- [ ] **Step 2: Ejecutar el test y verificar que falla**

Run: `npm test -- --runInBand tests/calculo/graph-engine.test.js`
Expected: FAIL con "Cannot find module '@/modules/calculo/services/graphEngine'".

- [ ] **Step 3: Implementar `graphEngine.js`**

Tokenizador + parser descendente recursivo → AST; intérprete del AST con `x` numérico; muestreo uniforme de `samples` puntos entre `min` y `max`; los puntos no finitos o con salto de signo de magnitud grande cortan la rama y se registran en `discontinuities`. Lista blanca: números, `x`, `+ - * / ^`, paréntesis, unario `-`, constantes `pi`/`e`, funciones `sin cos tan sqrt abs ln log exp`. Sin multiplicación implícita. Validar `min < max`, valores finitos y span ≤ 1000. Marcar con `// ponytail: detección de asíntotas por muestreo heurístico; upgrade a análisis del denominador si hacen falta más funciones` la heurística de discontinuidad.

- [ ] **Step 4: Ejecutar el test y verificar que pasa**

Run: `npm test -- --runInBand tests/calculo/graph-engine.test.js`
Expected: PASS (9 casos).

- [ ] **Step 5: Verificar que no hay evaluación dinámica**

Run: `Select-String -Path src/modules/calculo/services/graphEngine.js -Pattern '\beval\s*\(|new Function|Function\s*\('`
Expected: sin coincidencias.

- [ ] **Step 6: Commit**

```bash
git add src/modules/calculo/services/graphEngine.js tests/calculo/graph-engine.test.js
git commit -m "feat(T15): motor seguro para graficar funciones f(x)"
```

---

### Task 2: Componente de gráfica cartesiana (T16 mínimo)

**Files:**
- Modify: `mobile/package.json`, `mobile/package-lock.json` (instalación de `react-native-svg`)
- Create: `mobile/src/modules/calculo/components/GraphFunction.jsx`
- Modify: `mobile/tests/setup.js` (mock de `react-native-svg`)
- Test: `mobile/tests/calculo/graph-component.test.jsx`

**Interfaces:**
- Consumes: `graphFunction()` de Task 1 (misma forma de retorno).
- Produces: `<GraphFunction result={result} width={number} height={number} />` donde `result` es el objeto `ok: true` de `graphFunction`; expone `accessibilityLabel` con el resumen de la gráfica.

- [ ] **Step 1: Instalar la dependencia con Expo**

Run: `npx expo install react-native-svg`
Expected: `package.json` y `package-lock.json` actualizados con una versión declarada compatible con Expo SDK 57. Verificar la versión instalada con `npm ls react-native-svg`.

- [ ] **Step 2: Añadir el mock de `react-native-svg` en `tests/setup.js`**

Renderizar `Svg`/`Path`/`Line`/`Circle`/`Text` de `react-native-svg` como `View`/`Text` simples, conservando `testID` y `accessibilityLabel`, para que Jest no dependa del módulo nativo.

- [ ] **Step 3: Escribir el test que falla**

Crear `mobile/tests/calculo/graph-component.test.jsx`:
- `renderiza la grafica con su etiqueta accesible`: `render(<GraphFunction result={result} width={320} height={200} />)` con `result` de `graphFunction('x^2', { min: -2, max: 2, samples: 5 })` → `screen.getByLabelText(/gráfica/i)` existe.
- `anuncia la asintota cuando existe`: `result` de `graphFunction('1/x', { min: -1, max: 1, samples: 5 })` → la etiqueta accesible menciona "asíntota".
- `muestra la leyenda de ramas y asintota`: existen los textos "Ramas de f(x)" y "Asíntota vertical (no definida)".

- [ ] **Step 4: Ejecutar el test y verificar que falla**

Run: `npm test -- --runInBand tests/calculo/graph-component.test.jsx`
Expected: FAIL (componente inexistente).

- [ ] **Step 5: Implementar `GraphFunction.jsx`**

SVG con: ejes X/Y con extremos, cuadrícula tenue, una `Path` por rama (sin unir discontinuidades), asíntota vertical punteada roja con círculo abierto en `(x, 0)`, badge "Asíntota: x = n" y leyenda con los tres ítems del Figma. Colores mapeados a tokens de `theme.js`/`useMatiasDesign()` (curva teal, asíntota `#BA1A1A`, badge `#FFDAD6`/`#93000A`, texto `#0B1C30`). `width`/`height` por prop; sin scroll horizontal.

- [ ] **Step 6: Ejecutar el test y verificar que pasa**

Run: `npm test -- --runInBand tests/calculo/graph-component.test.jsx`
Expected: PASS (3 casos).

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/modules/calculo/components/GraphFunction.jsx tests/setup.js tests/calculo/graph-component.test.jsx
git commit -m "feat(T16): componente de grafica cartesiana con react-native-svg"
```

---

### Task 3: Pantalla Graficadora y enganche en la lección (T17 mínimo)

**Files:**
- Create: `mobile/src/modules/calculo/screens/GraphScreen.jsx`
- Modify: `mobile/src/modules/calculo/screens/LessonScreen.jsx` (estado `graph`, botón "Ver gráfica", render de `GraphScreen`)
- Test: `mobile/tests/calculo/graph.test.jsx`

**Interfaces:**
- Consumes: `graphFunction()` (Task 1) y `GraphFunction` (Task 2).
- Produces: `<GraphScreen close={() => void} />`; `LessonScreen` muestra el botón "Ver gráfica" junto al contenido de la lección.

- [ ] **Step 1: Escribir el test que falla**

Crear `mobile/tests/calculo/graph.test.jsx` siguiendo el patrón de `tests/calculo/lesson.test.jsx` (mock de `useAuth` con `request`, mock de `expo-router`):
- `abre la graficadora desde la leccion`: renderizar `LessonScreen` con `request` resolviendo la lección → `fireEvent.press(screen.getByLabelText(/ver gráfica/i))` → aparece "Graficadora de funciones".
- `grafica x^2 al pulsar Graficar`: escribir "x^2" en el campo de función, `fireEvent.press(screen.getByText('Graficar'))` → aparece la gráfica (elemento con etiqueta /gráfica/i).
- `muestra un error comprensible para una funcion invalida`: escribir "2x" y pulsar "Graficar" → aparece un texto con `accessibilityRole="alert"` que no está vacío.
- `no llama al backend para graficar`: limpiar el mock (`request.mockClear()`) **después** de que la lección cargó y antes de pulsar "Graficar"; tras el graficado, `expect(request).not.toHaveBeenCalled()` (el graficado es local).
- `vuelve a la leccion`: pulsar "Volver a la lección" → reaparece el título de la lección.

- [ ] **Step 2: Ejecutar el test y verificar que falla**

Run: `npm test -- --runInBand tests/calculo/graph.test.jsx`
Expected: FAIL (pantalla y botón inexistentes).

- [ ] **Step 3: Implementar `GraphScreen.jsx`**

Título "Graficadora de funciones"; `TextInput` de `f(x)` con etiqueta y placeholder "x^2"; campos "x mínimo" y "x máximo" (por defecto -10 y 10); botones de ejemplo `x^2`, `sin(x)`, `1/x` que rellenan el campo; botón compartido `Button` "Graficar"; texto de ayuda de sintaxis ("Operaciones: + − × ÷ ^. Funciones: sin, cos, tan, sqrt, abs, ln, log, exp."); estados vacío / error / resultado; `accessibilityRole="alert"` en el error; textos ≥ 16sp.

- [ ] **Step 4: Enganchar la pantalla en `LessonScreen.jsx`**

Añadir `const [graph, setGraph] = useState(false)`; renderizar `GraphScreen` cuando `graph` sea true (antes del bloque `quiz`, ambos son vistas hermanas); botón "Ver gráfica" con `accessibilityLabel` "Ver gráfica de la función" en la vista de la lección.

- [ ] **Step 5: Ejecutar el test y verificar que pasa**

Run: `npm test -- --runInBand tests/calculo/graph.test.jsx`
Expected: PASS (5 casos).

- [ ] **Step 6: Commit**

```bash
git add src/modules/calculo/screens/GraphScreen.jsx src/modules/calculo/screens/LessonScreen.jsx tests/calculo/graph.test.jsx
git commit -m "feat(T17): pantalla Graficadora de funciones de Cálculo"
```

---

### Task 4: Plan y casos de prueba (T21)

**Files:**
- Create: `mobile/docs/sprint3-plan-pruebas.md`

**Interfaces:**
- Consumes: criterios de aceptación de T04–T07, T12–T13, T15–T20 (texto de las tarjetas leído del tablero) y la matriz ERS §4 / CR-01.
- Produces: documento reutilizable por T22 (ejecución) y T13 (QA).

- [ ] **Step 1: Redactar la matriz**

Tabla con columnas: `ID`, `objetivo`, `requisito/historia`, `prioridad`, `precondiciones/datos`, `pasos`, `resultado esperado`, `evidencia requerida`. Casos con IDs `QA-LOGIN-*`, `QA-NAV-*`, `QA-UNID-*`, `QA-LECC-*`, `QA-QUIZ-*`, `QA-GLOS-*`, `QA-LATEX-*`, `QA-GRAF-*`, `QA-DOC-*`, `QA-HTTP-*`, `QA-RED-*`, `QA-A11Y-*`, `QA-REG-*`. Cubrir: login JWT y roles, navegación exclusiva de Cálculo, unidades y lecciones, marcar como estudiada, QuizEngine secuencial 5×4, aprobación desde 4/5, tiempo opcional, notas oficiales, glosario y búsqueda case-insensitive, fórmulas LaTeX, graficador con x²/sin(x)/1/x, discontinuidades y funciones inválidas, panel docente de solo lectura, HTTP 400/401/403/404, sin red, contraste 4.5:1, texto ≥ 16sp, 360dp y Android 12+.

- [ ] **Step 2: Añadir criterios de entrada/salida, datos reales y bloqueos**

Sección "Criterios de entrada", "Criterios de salida", "Datos reales disponibles" (cuestionario 30001, historial, API oficial), "Bloqueos de API" (asignación de cuestionario de Cálculo por backend, sin datos inventados) y "Formato de reporte de defectos" (ID, severidad, pasos, esperado vs real, evidencia, ticket).

- [ ] **Step 3: Verificar trazabilidad**

Comprobar que cada ticket referenciado (T04, T05, T06, T07, T12, T13, T15, T16, T17, T18, T19, T20, T21, T22) existe en el tablero "Calculo Virtu sprint 3" y que cada historia citada (HU-GRAF-01..04, HU-QA-02, HU-REL-02) aparece en la tarjeta correspondiente. Corregir cualquier referencia inexistente.

- [ ] **Step 4: Commit**

```bash
git add mobile/docs/sprint3-plan-pruebas.md
git commit -m "docs(T21): plan y casos de prueba del Sprint 3 de Cálculo"
```

---

### Task 5: Regresión final y APK local (T19)

**Files:**
- Artefactos (no versionados): `mobile/android/` (ignorado por Git), APK en `mobile/android/app/build/outputs/apk/release/`.
- Create: `mobile/docs/sprint3-entrega.md`

**Interfaces:**
- Consumes: Tasks 1–4 completas.
- Produces: APK instalable con el graficador, checklist de regresión ejecutado y registro de evidencia.

- [ ] **Step 1: Verificación estática y suite completa**

Run (desde `mobile/`):
```bash
npm run lint
npm run typecheck
npm test -- --runInBand --testTimeout=15000
```
Expected: los tres terminan sin errores; anotar el número de pruebas y suites apruebas.

- [ ] **Step 2: Generar el proyecto nativo y compilar el APK**

```bash
npx expo prebuild --platform android
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android; .\gradlew.bat assembleRelease; cd ..
```
Expected: APK en `mobile/android/app/build/outputs/apk/release/app-release.apk`. Si el build falla por licencias del SDK (`sdkmanager --licenses`) o por versión de Gradle/NDK, registrar el error exacto y pasar al paso 3.

- [ ] **Step 3: Registrar el artefacto**

Anotar en `mobile/docs/sprint3-entrega.md`: ruta del APK, tamaño en MB, versión (`app.json` → `version: 1.0.0`), paquete `com.virtu.calculo`, commit SHA y que el APK incluye el graficador (nodo de versión con el cambio de T15/T17).

- [ ] **Step 4: Intentar instalación en dispositivo**

Run: `adb devices`
Expected: lista de dispositivos. Si hay uno, `adb install -r <apk>` y prueba manual de la pantalla Graficadora; si sigue vacía, documentar explícitamente que no hay instalación limpia ni prueba física, y que la verificación visual quedó en web/Jest.

- [ ] **Step 5: Checklist de humo (documentado, no inventado)**

En `mobile/docs/sprint3-entrega.md`, listar con estado real (ejecutado / pendiente por dispositivo / pendiente por backend) los recorridos: login estudiante y docente, inicio → unidades → lección → graficadora (x², sin(x), 1/x, inválida) → volver, cuestionario 5×4 con nota, historial, glosario con búsqueda, fórmulas LaTeX.

- [ ] **Step 6: Commit**

```bash
git add mobile/docs/sprint3-entrega.md
git commit -m "docs(T19): evidencia de regresión y APK del Sprint 3 de Cálculo"
```

---

### Task 6: Trello y PR

**Files:**
- Modify: nada en el repo (acciones de Trello y PR).

**Interfaces:**
- Consumes: resultados verificados de Tasks 1–5.
- Produces: tarjetas actualizadas con evidencia y PR hacia `develop`.

- [ ] **Step 1: Comentar evidencia en las tarjetas**

- T15: motor, contrato, límites, ruta del test y resultado de la suite → mover a **Done**.
- T21: ruta del plan de pruebas → mover a **Done**.
- T19: rutas de tests, resultado de lint/typecheck/suite, datos del APK y límites (dispositivo, backend) → mover a **Done** solo si el APK se generó y el humo quedó documentado; si no, dejar en **In Progress** con el bloqueo explícito.
- T16 y T17 (de Oliver): comentar que existe una implementación mínima funcional (archivos, tests) y qué queda pendiente de pulido/propiedad → **no mover ni cerrar**.

- [ ] **Step 2: Publicar la rama y abrir el PR**

```bash
git push -u origin feature/core2-S3-grafico
```
Si el push pide credenciales y no hay sesión, no forzar: documentar que la rama quedó local. Con la rama publicada, abrir PR hacia `develop` con título `feat(T15,T17,T19,T21): graficador de funciones y entrega del Sprint 3 de Cálculo` y cuerpo: tarjeta, qué se hizo, cómo probarlo, checklist de lint/typecheck/tests, y nota de que la base es `feature/calculo-api-integration` porque `develop` no tiene la integración de Core 2.

- [ ] **Step 3: Comentar el PR en T19**

Enlace al PR y resumen de la evidencia en la tarjeta T19.
