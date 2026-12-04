# T22 · Reporte final de ejecución QA

**Fecha:** 2026-12-03  
**Rama:** `feature/t22-ejecucion-plan-pruebas`  
**Ámbito:** auditoría estática y suites automatizadas del árbol de trabajo. No se instaló ni ejecutó la app en Android.

## Dictamen ejecutivo

**NO-GO para compilar/liberar el APK final de T19.** La regresión automática está verde, pero faltan las verificaciones manuales Android 12+ / 360 dp de todos los flujos críticos, T18 no está integrado en el glosario y T15–T17 están presentes como cambios locales sin commit en esta rama. El criterio de T21 de ejecutar y aprobar todos los P0 no se cumple todavía.

No se declara ningún caso visual Android como aprobado. Las verificaciones automatizadas que sí aprobaron se identifican como Jest/jest-expo y usan APIs simuladas; no equivalen a ejecución del backend ni a validación física.

## Dependencias

| Ticket | Estado observado en esta ejecución |
| --- | --- |
| T21 | Encontrado en `origin/calculo_virtu` (`cfdc646`), no integrado en la rama T22. Se reutilizaron sus 54 IDs exactos `QA-*`. El documento afirma 55 casos y cita `QA-GRAF-10`, que no existe en el CSV; ver BUG-01. |
| T04 | Implementación `RemoteQuizScreen` y cobertura Jest presentes. Verificación automatizada con API simulada; recorrido remoto/dispositivo pendiente. |
| T05 | Feedback y resultados oficiales integrados en el flujo remoto; Jest aprobado con respuestas simuladas. El backend real no se consultó durante T22. |
| T12 | Manejo de errores de sesión/red y temporizador presente en código y pruebas Jest. No se ejecutó desconexión física ni matriz HTTP real. |
| T15 | Motor `graphEngine.js` presente en el árbol de trabajo, sin `eval`/`new Function`; pruebas Jest aprobadas. Archivo local sin commit en esta rama. |
| T16 | `GraphFunction.jsx` y `react-native-svg` presentes; pruebas Jest aprobadas. Archivos locales sin commit en esta rama. Renderizado Android pendiente. |
| T17 | `GraphScreen.jsx`, accesos de lección/inicio y pruebas presentes; Jest aprobado. Cambios locales sin commit; validación Android pendiente. |
| T18 | **Bloqueado/no integrado:** no se encontró acceso contextual “Ver gráfica” desde los conceptos del glosario ni contrato de expresión validada. `QA-GLOS-05` queda Bloqueado. |
| T20 | Servicio y pantalla de búsqueda del glosario presentes; pruebas de búsqueda insensible a mayúsculas y estado sin resultados aprobadas en Jest. Consulta real al backend no ejecutada. |

Base previa: T06/T07 tienen pantalla/servicio de glosario y MathText/KaTeX en el código; las suites automatizadas correspondientes pasan. El renderizado nativo y el fallback visual siguen pendientes de dispositivo. T13 se mantiene como referencia para accesibilidad, tamaño, contraste y compatibilidad: no se duplica su alcance y esas mediciones físicas siguen pendientes.

## Resumen de ejecución

La matriz contiene **54 casos de T21**:

| Total | Aprobados (automatizados) | Fallidos | Bloqueados | Pendientes prueba manual |
| ---: | ---: | ---: | ---: | ---: |
| 54 | 34 | 0 | 1 | 19 |

Los 34 aprobados corresponden únicamente a los comportamientos que cubrieron las suites automatizadas listadas en la matriz. Donde la API fue simulada, el resultado observado lo indica expresamente. Los 19 pendientes requieren dispositivo Android, conectividad real, observación visual o respuesta API real. El caso bloqueado es `QA-GLOS-05` por T18 ausente.

### Regresión automatizada ejecutada

Comandos ejecutados desde `mobile/`:

- `npm test -- --runInBand`: **24 suites aprobadas; 167 pruebas aprobadas; 0 fallidas**.
- `npm run typecheck`: **aprobado**, `tsc --noEmit` sin errores.
- `npm run lint`: **aprobado**, `expo lint` sin errores ni advertencias.

Las salidas completas se guardan en [`evidencias/`](evidencias/): `npm-test.txt`, `typecheck.txt` y `lint.txt`. Las pruebas de docente, quiz, auth, glosario, progreso y gráficas usan fixtures/mocks; no se hicieron peticiones a la API durante esta ejecución.

### Comprobaciones de seguridad y soporte

- `API_BASE_URL` usa HTTPS y los tokens nativos se guardan con `expo-secure-store`.
- El motor matemático utiliza tokenizer/parser/AST; la búsqueda en el motor no encontró `eval()` ni `new Function()`.
- La ruta inspeccionada no contiene consultas SQL directas.
- Jest cubre respuestas simuladas relevantes, incluido 403/404 del panel docente; no se probó en vivo la matriz HTTP 400/401/403/404 ni el aislamiento de datos en el servidor.
- `adb` no está instalado/en `PATH`; tampoco están disponibles `emulator`, Maestro, Appium, Detox ni Playwright en este entorno. No hay evidencia real de Android 12+, 360 dp, renderizado nativo, scroll horizontal o instalación del APK.

## Defectos y bloqueos

- **P0/P1 funcionales encontrados por automatización:** 0.
- **BUG-01 P2 documental:** T21 declara 55 casos, el CSV remoto tiene 54 y la trazabilidad cita `QA-GRAF-10` inexistente. Detalle y retest en [T22-registro-bugs.md](T22-registro-bugs.md).
- **Bloqueo de dependencia:** T18 no integrado; `QA-GLOS-05` no puede aprobarse.
- **Riesgo de integración:** T15–T17 están en el árbol de trabajo, pero no en un commit de la rama T22. Antes de T19 deben integrarse formalmente y correr la regresión sobre el commit resultante.

## Checklist manual para @olivermerida3

Preparación:

1. Integrar y confirmar T15–T18/T20 y resolver la discrepancia documental T21; registrar SHA del código/build.
2. Conectar un dispositivo o emulador Android 12+ con viewport de **360 dp**. Registrar modelo, Android, resolución/densidad, versión de app, red y hora.
3. Generar el APK candidato T19 solo tras superar los criterios P0/P1; instalarlo limpiamente y no usar cuentas/credenciales reales en capturas.
4. Guardar evidencia en `mobile/docs/qa/evidencias/<ID>.png`; registrar resultado HTTP/log cuando el caso lo exija. No incluir contraseñas ni tokens.

Recorrido por bloques (usar IDs y pasos de la [matriz](T22-matriz-ejecucion-pruebas.md)):

1. Login de estudiante y docente, sesión persistida/rechazada y acceso por rol: `QA-AUTH-01`, `02`, `04`, `05`, `06`, `07`. Incluir `QA-AUTH-03`, `08`, `09` si se validan mensajes/backend en dispositivo.
2. Navegación CR-01 y conteo de toques: `QA-NAV-01`, `02`, `03`; confirmar que no aparece selector de materias y regresar desde Graficadora al origen.
3. Contenido, estado PENDIENTE/ESTUDIADO, marcar sin cuestionario y refresco: `QA-CONT-01`–`05`; usar únicamente datos de prueba autorizados.
4. Cuestionario 5×4, feedback, nota 4/5 y 3/5, reintento/historial: `QA-QUIZ-01`–`09`; confirmar con backend de prueba antes de crear intentos y guardar los resultados oficiales.
5. Glosario/búsqueda/red: `QA-GLOS-01`–`04`. No cerrar `QA-GLOS-05` hasta integrar T18 y verificar el concepto graficable y uno no graficable.
6. LaTeX nativo y fórmula malformada/larga: `QA-LATEX-01`–`03`; confirmar KaTeX legible, fallback y ausencia de overflow.
7. Gráficas y errores: `QA-GRAF-01`–`09`; ejecutar `x^2`, `sin(x)`, `1/x`, funciones con discontinuidad, entradas inválidas y dominio inválido; observar ramas separadas y accesibilidad.
8. Panel docente: `QA-DOC-01`–`03`; verificar 4to Medio B vacío, 4to Medio A/alumno1 y solo lectura con datos autorizados.
9. Resiliencia: `QA-NET-01`–`02`; provocar HTTP/control de acceso en entorno de prueba, modo avión, reconexión y reintentar sin exponer información ajena.
10. Soporte/accesibilidad y regresión: `QA-A11Y-01`–`03`, `QA-REG-02`–`03`; medir texto/contraste/360 dp, instalar APK limpio y mantener la sesión 30 minutos. `QA-REG-01` ya está aprobado en automatización.

La lista exacta de capturas pendientes y sus nombres está en [`evidencias/README.md`](evidencias/README.md). Marcar cada fila de la matriz como ejecutada solo después de adjuntar su evidencia observada.
