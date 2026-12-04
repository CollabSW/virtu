# Especificación SDD · T15 · Motor seguro para graficar funciones f(x)

- **ID y título de Trello:** `[S3][P0][Nuevo] T15 · Motor seguro para graficar funciones f(x)` ([DalLxJCH](https://trello.com/c/DalLxJCH))
- **Prioridad:** P0 — Crítica
- **Responsable:** Matías Morón (`@matiasmoron2`)

## Historia de usuario

**HU-GRAF-01:** Como estudiante de Cálculo, quiero introducir o elegir una función `f(x)` y un dominio de visualización para obtener puntos finitos y ramas correctamente segmentadas que permitan visualizar su comportamiento matemático.

## Objetivo

Proveer un módulo matemático puro, determinista y seguro que analice expresiones `f(x)` mediante tokenización, parser descendente recursivo e intérprete propio de AST (sin `eval()` ni `Function()`), valide dominio y complejidad, detecte discontinuidades/asíntotas verticales y entregue segmentos listos para el componente cartesiano.

## Requisitos funcionales

1. Evaluar expresiones univariables `f(x)` con soporte mínimo para `x`, `+`, `-`, `*`, `/`, `^`, paréntesis, constantes `pi`, `e`, alias unicode de teclado (`×`, `÷`, `−`) y funciones `sin`, `cos`, `tan`, `sqrt`, `abs`, `ln`, `log`, `exp`.
2. Validar sintaxis y lista blanca de tokens antes de evaluar; soportar multiplicación implícita (`2x`, `3sin(x)`, `(x+1)(x-1)`), rechazar caracteres/funciones no permitidas (`2@x`, `eval(x)`, `alert(1)`), expresiones vacías, longitud > 120 caracteres, > 200 tokens o anidamiento > 32 niveles.
3. Recibir dominio `{ min, max, samples }` (valores por defecto `-10`, `10`, `200`), validar `min < max`, finitud y amplitud ≤ 1000, y `samples` entero en `[2, 400]`.
4. Muestrear puntos finitos, calcular `yRange` real de los puntos graficables, detectar división por cero constante, valores `NaN`, infinitos y divergencias grandes (`|y| > 1e6`, p. ej. `tan(π/2)`).
5. Separar `branches` en discontinuidades/asíntotas (`1/x`, `tan(x)`, `log(x)`, `sqrt(x)`) para impedir que la gráfica trace líneas a través de asíntotas o zonas indefinidas.
6. Entregar un contrato estructurado compatible con `GraphFunction` y `GraphScreen`:
   - Exito: `{ ok: true, expression, xDomain: { min, max }, yRange: { min, max } | null, branches: [{ points: [{ x, y }] }], discontinuities: [{ x }], warnings: string[] }`.
   - Error: `{ ok: false, error: { code, message } }`.

## Restricciones técnicas

- Cero uso de `eval()`, `new Function()` o ejecución dinámica de código.
- Sin dependencias externas incompatibles con React Native 0.86 / Hermes / Android 12+; módulo autónomo en JavaScript puro.
- No inventar ni modificar contratos del backend; la graficación es 100 % local.

## Pantallas afectadas

- `mobile/src/modules/calculo/screens/GraphScreen.jsx` (consumidor T17 mínimo).
- `mobile/src/modules/calculo/components/GraphFunction.jsx` (consumidor T16 mínimo).

## Referencias de Figma

- `virtu-calculo` (`https://www.figma.com/design/vNKYA4EiSEN2Eb7Ysyi0tr/virtu-calculo`), nodo `56:3060` ("Representación Gráfica Cartesiana" dentro de `56:2966` "Detalle de Lección - Dominio de Funciones").

## Dependencias

- Independiente del backend.
- Bloquea T16 (componente cartesiano de Oliver) y T17 (pantalla graficadora de Oliver).

## Archivos que se modificarán

- `mobile/src/modules/calculo/services/graphEngine.js`
- `mobile/tests/calculo/graph-engine.test.js`

## Criterios de aceptación

- Produce puntos matemáticamente correctos para `x^2`, `sin(x)`, `1/x` y funciones permitidas.
- No une ramas a través de asíntotas verticales (`1/x`, `tan(x)`).
- Rechaza de forma segura entradas vacías, inválidas, funciones no permitidas, división por cero constante, dominios inválidos y expresiones excesivamente complejas o largas.
- Contrato de datos documentado y validado con el componente visual.

## Casos de prueba

- `x^2`, `sin(x)`, `cos(x)`, `abs(x)`, `exp(x)`.
- `1/x` y `tan(x)` (separación de ramas y detección de discontinuidades).
- `log(x)` y `sqrt(x)` (dominio parcial y `warnings`).
- Multiplicación implícita aceptada (`2x`, `2x^2`, `3sin(x)`, `(x+1)(x-1)`).
- Expresión vacía, whitespace, carácter/identificador inválido (`2@x`, `sinx`), función prohibida (`eval(x)`, `constructor`), división por cero (`1/0`), dominio invertido/igual/excesivo, longitud > 120 y profundidad > 32.

## Evidencias esperadas

- Ejecución verde de `npm test -- --runInBand tests/calculo/graph-engine.test.js`, `npm run typecheck` y `npm run lint`.
- Comentario técnico en Trello T15 con el contrato final y resultado de pruebas.
