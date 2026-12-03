# Entrega Sprint 3 · Cálculo: graficador de funciones y APK (T15, T16, T17, T19, T21)

Fecha: 2026-12-03. Rama: `feature/core2-S3-grafico`.
Tablero: [Calculo Virtu sprint 3](https://trello.com/b/s92147xN/calculo-virtu-sprint-3).
Diseño: [spec](superpowers/specs/2026-12-02-sprint3-calculo-grafico-design.md) ·
[plan de ejecución](superpowers/plans/2026-12-02-sprint3-calculo-grafico.md) ·
[plan de pruebas T21](sprint3-plan-pruebas.md).

## Qué se entregó

| Ticket | Entregable | Archivos |
| --- | --- | --- |
| T15 | Motor seguro para graficar f(x), sin `eval` ni dependencias | `src/modules/calculo/services/graphEngine.js`, `tests/calculo/graph-engine.test.js` |
| T16 (mínimo) | Componente de gráfica cartesiana con `react-native-svg` | `src/modules/calculo/components/GraphFunction.jsx`, `tests/calculo/graph-component.test.jsx`, mock en `tests/setup.js` |
| T17 (mínimo) | Pantalla Graficadora enganchada a la lección | `src/modules/calculo/screens/GraphScreen.jsx`, `src/modules/calculo/screens/LessonScreen.jsx`, `tests/calculo/graph.test.jsx` |
| T21 | Plan y casos de prueba (47 casos, trazabilidad ERS/tickets) | `docs/sprint3-plan-pruebas.md` |
| T19 | Regresión y APK local con el graficador | Este documento + artefacto APK |

El motor evalúa con parser propio y lista blanca (números, `x`, `+ - * / ^`, paréntesis, `pi`/`e`,
`sin cos tan sqrt abs ln log exp`), con límites de longitud, símbolos, profundidad y muestras. Separa las ramas
en discontinuidades y marca la asíntota vertical sin unir la curva a través de ella. La gráfica se dibuja
localmente: no consume backend ni imágenes externas.

## Regresión (ejecutada)

Desde `mobile/`:

- `npm run lint` → sin errores.
- `npm run typecheck` → sin errores.
- `npm test -- --runInBand --testTimeout=15000` → **Test Suites: 24 passed, 24 total · Tests: 144 passed, 144 total**.

Nota: el `--testTimeout=15000` es necesario en esta máquina; con el default de 5 s, el test de Core 2
`tests/quiz/QuizEngine.test.tsx` ("completes a 5x4 lesson with 0 correct answers") excede el tiempo. Ese fallo
existe también en la rama base y no fue introducido por este trabajo (verificado en la línea base).

## APK

| Campo | Valor |
| --- | --- |
| Ruta local | `mobile/android/app/build/outputs/apk/release/app-release.apk` |
| Tamaño | 107.63 MB |
| SHA-256 | `2AE58920A7C0A7F9F2EE265C23B5F746FE58A0F53841A6E01AA5519677464320` |
| versionName / versionCode | 1.0.0 / 1 |
| Paquete | `com.virtu.calculo` |
| Compilado | 2026-12-03 08:33 (hora local), segunda compilación tras las correcciones de la revisión |
| Contenido | Incluye el graficador (motor + componente SVG + pantalla Graficadora) |
| Enlace de descarga | No publicado: es un artefacto local, no hay build en EAS |

### Reproducir el build

```bash
cd mobile
npx expo prebuild --platform android
cd android
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_TOOL_OPTIONS = "--enable-native-access=ALL-UNNAMED"
.\gradlew.bat assembleRelease --no-daemon
```

**Por qué la variable `JAVA_TOOL_OPTIONS`:** en este entorno (JDK 25.0.4.1, Gradle 9.3.1) el prefab CLI escribe en
`stderr` el aviso `WARNING: A restricted method in java.lang.System has been called` (acceso nativo restringido de
JNA). AGP interpreta ese aviso como error de configuración de CMake y falla en
`:react-native-screens:configureCMakeRelWithDebInfo[arm64-v8a]` y
`:react-native-worklets:configureCMakeRelWithDebInfo[arm64-v8a]`. Con
`--enable-native-access=ALL-UNNAMED` el aviso desaparece y el build termina. Evidencia: la tarea que fallaba pasó a
`BUILD SUCCESSFUL` con solo ese cambio, sin modificar código ni configuración del proyecto. En JDK 17/21 no hace
falta la variable.

## Correcciones tras la revisión final

- `bd29da3 fix(T16,T17): tokens de error, alias de operadores y validación de dominio` — los colores de error
  pasan a tokens (`error`, `errorSurface`, `errorOnSurface`) con variante dark; el tokenizador acepta `×`, `÷`
  y `−` como alias de `*`, `/`, `-`; la pantalla valida el dominio con mensajes específicos antes de llamar al motor.
- `08a70d5 fix(T15): cortar ramas en divergencias finitas grandes (tan)` — `Math.tan(π/2)` es finito pero enorme;
  ahora `|y| > 1e6` se trata como divergencia y la rama se corta en la asíntota real (test incluido). El tope está
  documentado en el código: dominios con valores legítimos mayores requieren una escala relativa.
- Revisión acotada posterior: **aprobada** (los seis hallazgos corregidos, sin nuevos defectos). El APK de la tabla
  ya incluye estas correcciones.

## Checklist de humo (estado real)

| Recorrido | Estado | Evidencia |
| --- | --- | --- |
| Motor f(x): x², sin(x), 1/x con asíntota, errores y límites | Ejecutado | `tests/calculo/graph-engine.test.js` (9 casos) |
| Componente de gráfica: ramas, asíntota, leyenda, etiqueta accesible | Ejecutado | `tests/calculo/graph-component.test.jsx` (3 casos) |
| Lección → Graficadora → x² → error inválido → volver, sin backend | Ejecutado | `tests/calculo/graph.test.jsx` (5 casos) |
| Login estudiante/docente, progreso, historial, quiz, glosario, LaTeX | Sin cambios respecto a la base | Suite completa 137/137 |
| Instalación limpia del APK en Android 12+ | **Pendiente: sin dispositivo** | `adb devices` vacío |
| Prueba física de la graficadora en Android | **Pendiente: sin dispositivo** | Jest usa mock de `react-native-svg`; no verifica el render nativo |
| Sesión continua de 30 minutos | **Pendiente: sin dispositivo** | — |
| Revisión visual a 360dp en dispositivo | **Pendiente** | Revisión de estructura y tokens en código |

## Límites de esta entrega

- No se conectó ningún dispositivo Android (`adb devices` vacío), así que no hay instalación, prueba física ni
  sesión de 30 minutos. El APK queda generado y verificado como artefacto, no como app instalada.
- El render nativo de `react-native-svg` no se comprobó en pantalla: Jest lo reemplaza por un mock.
- No se publicó artefacto en EAS ni enlace de descarga; el APK es local.
- T16 y T17 recibieron solo la implementación mínima necesaria para que T19 funcione; su cierre y pulido siguen a
  cargo de Oliver Mérida. T18 (gráficas desde el glosario) quedó fuera de alcance, y T22 (ejecución del plan de
  pruebas) sigue pendiente de Oliver.
- No se tocaron contratos del backend, datos académicos ni permisos de la app.
