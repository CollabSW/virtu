# Plan de pruebas · Sprint 3 · Virtu Cálculo (T21)

Estado: **plan preparado, no ejecutado**. La ejecución corresponde a **T22** (Oliver Mérida, coordinador) y el
QA general a **T13**. Este documento define los casos, no registra resultados.

Fuentes: tablero Trello **Calculo Virtu sprint 3** (`https://trello.com/b/s92147xN/calculo-virtu-sprint-3`) y
criterios de aceptación de T04–T07, T12–T13, T15–T20 y T22; ERS 3.2.3, 3.2.4, 3.3.5 y §4; CR-01; wireframes
QuizEngine pp. 5–7; especificación API Virtu §§4.1–4.3 y §6.1.E (`https://backend-virtu.onrender.com/docs/`);
diseño Figma `virtu-calculo` (`https://www.figma.com/design/vNKYA4EiSEN2Eb7Ysyi0tr/virtu-calculo`). El texto
íntegro de ERS/CR-01 no está en el repo: se citan los identificadores de sección tal como los traen las tarjetas.

## Criterios de entrada

1. APK o build de desarrollo con los cambios de T04–T07, T12, T15–T18 y T20 integrados.
2. Cuentas de prueba de estudiante y docente proporcionadas por el equipo, y el cuestionario de Cálculo asignado
   a una lección por backend (ver bloqueos).
3. Dispositivo o emulador Android 12+ con ancho ≥ 360dp.
4. Entorno de API acordado (`APP_SLUG=calculo`, paquete `com.virtu.calculo`).
5. Este plan revisado por el responsable de T22 y por cada dueño de módulo.

## Criterios de salida

1. Todos los casos P0 y P1 ejecutados con evidencia por caso (ID, entrada, resultado observado, captura).
2. Defectos P0/P1 resueltos y re-testeados, o documentados como bloqueo con dueño y razón.
3. Matriz ejecutada adjunta al reporte final y enlazada desde T22; T19 solo se compila tras la salida.

## Datos reales disponibles

- API oficial: `https://backend-virtu.onrender.com/api` (HTTPS). Cálculo se consume con `APP_SLUG=calculo`.
- Cuestionario de Cálculo **30001** (lección 2, 5 preguntas con 4 opciones). Intento real previo **90001** con
  nota oficial **5.8** (4/5 aciertos) ya registrado en historial; sirve para verificar historial y revisión.
- Login y `/auth/me` verificados para ambos roles; sin token, `/auth/me` responde 401.
- Cuentas de prueba: usar las proporcionadas por el equipo. **No** se documentan contraseñas en el repo.

## Bloqueos y límites conocidos

- **Backend**: la asignación del cuestionario a lecciones de Cálculo depende del equipo de backend. Los casos de
  cuestionario se marcan bloqueados si la lección no trae `tieneCuestionario`/`cuestionarioId`.
- **Dispositivo**: `adb devices` no muestra dispositivos conectados en el entorno de preparación de este plan;
  los casos de instalación, sesión continua y validación física quedan bloqueados hasta conectar uno.
- **Automatización táctil**: en MIUI la inyección de eventos devolvió `INJECT_EVENTS`; esos pasos se hacen a mano.
- **Temporizador**: solo existe si la API entrega `tiempoLimiteSegundos`; no se inventa un tiempo local.

## Matriz de casos

Abreviaturas: P0 = bloquea entrega, P1 = alta, P2 = media. "Evidencia" es lo que debe quedar adjunto al caso.

| ID | Objetivo | Requisito / HU | P | Precondiciones / datos | Pasos | Resultado esperado | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| QA-LOGIN-01 | Login de estudiante | T01 / HU-EVA-01 | P0 | Cuenta de estudiante válida | 1. Abrir app 2. Ingresar usuario y contraseña 3. Enviar | Entra directo a Cálculo, sin selector de materias | Captura de inicio + 200 de `/auth/login` |
| QA-LOGIN-02 | Login de docente | T01 | P0 | Cuenta de docente válida | Igual que QA-LOGIN-01 | Entra a sus cursos | Captura de cursos |
| QA-LOGIN-03 | Credenciales incorrectas | T01 | P0 | Usuario inválido | 1. Enviar login inválido | Mensaje comprensible, no se abre ninguna pantalla protegida | Captura del mensaje |
| QA-LOGIN-04 | Sesión expirada | T01 / T12 | P1 | Sesión guardada y token inválido | 1. Restaurar sesión con token inválido | Se limpia la sesión y vuelve al login (401) | Captura + código de error |
| QA-NAV-01 | App exclusiva de Cálculo | CR-01 / HU-REL-02 | P0 | Sesión iniciada | 1. Revisar inicio y navegación | No hay selección de materias; solo contenido de Cálculo | Captura |
| QA-NAV-02 | Acceso a lección en ≤ 3 toques | T13 / ERS §4 | P1 | Sesión iniciada | 1. Navegar desde inicio a una lección | Se llega en ≤ 3 toques | Secuencia de capturas |
| QA-NAV-03 | Volver sin perder navegación | T17 / HU-GRAF-03 | P1 | En graficadora desde lección | 1. Volver a la lección | La lección sigue abierta, sin volver al inicio ni a materias | Captura |
| QA-UNID-01 | Unidades y progreso reales | T11 / HU-REL-02 | P0 | Sesión iniciada | 1. Abrir Mi progreso | Unidades, lecciones y estados provienen del servidor | Captura + respuesta `/contenidos/calculo` |
| QA-UNID-02 | Actualización del progreso | T11 | P1 | Progreso abierto | 1. Marcar lección como estudiada 2. Volver a unidades 3. Actualizar | El estado se reconsulta al volver y al pulsar actualizar | Captura antes/después |
| QA-UNID-03 | Error al consultar progreso | T12 | P1 | Red cortada | 1. Abrir progreso sin red | Mensaje de error y botón de reintento; no hay estados inventados | Captura |
| QA-LECC-01 | Detalle de lección | T03 | P0 | Lección de Cálculo | 1. Abrir una lección | Título, definición y ejemplo visibles | Captura |
| QA-LECC-02 | Marcar como estudiada | T03 | P0 | Lección PENDIENTE | 1. Pulsar "Marcar como estudiada" 2. Revisar estado | Transición PENDIENTE → ESTUDIADO registrada | Captura + respuesta del servidor |
| QA-LECC-03 | Lección de otra materia | CR-01 | P1 | ID de lección ajena | 1. Intentar abrir una lección fuera de Cálculo | Se rechaza: la lección no pertenece a Cálculo | Captura del error |
| QA-QUIZ-01 | Iniciar intento real | T04 / HU-EVA-01 | P0 | Lección con cuestionario | 1. Abrir cuestionario | Se crea el intento (`POST /cuestionarios/:id/iniciar`) y se ve `numeroIntento` | Captura + respuesta |
| QA-QUIZ-02 | Wizard secuencial 5×4 | T04 / ERS 3.2.3 | P0 | Intento iniciado | 1. Recorrer preguntas 1/5 a 5/5 | Una pregunta por pantalla, 4 opciones cada una | Capturas |
| QA-QUIZ-03 | No revelar la correcta antes de confirmar | T04 | P0 | Pregunta visible | 1. Revisar opciones sin confirmar | No se muestra explicación ni opción correcta | Captura |
| QA-QUIZ-04 | Sin doble envío | T04 / T12 | P0 | Respuesta confirmada | 1. Confirmar dos veces seguidas 2. Intentar cambiar la respuesta | Una sola respuesta registrada; la confirmada no se puede editar | Captura + conteo de llamadas |
| QA-QUIZ-05 | Feedback inmediato | T05 / HU-EVA-02 | P0 | Respuesta confirmada | 1. Confirmar respuesta | Se muestra `esCorrecta`, `explicacion` y la opción correcta del servidor | Captura |
| QA-QUIZ-06 | Nota oficial del servidor | T05 / ERS 3.2.3 | P0 | 5 preguntas respondidas | 1. Finalizar intento | Resultado y calificación provienen de `POST /intentos/:id/finalizar`, no de cálculo local | Captura + respuesta |
| QA-QUIZ-07 | Aprobación desde 4/5 | T05 | P0 | Intentos con 4 y con 3 aciertos | 1. Completar 4/5 2. Completar 3/5 | 4/5 = aprobado, 3/5 = no aprobado | Capturas |
| QA-QUIZ-08 | Revisión y reintento | T05 | P1 | Intento finalizado | 1. Revisar las 5 preguntas 2. Repetir cuestionario | Se revisan aciertos y errores; reintento ilimitado | Captura |
| QA-QUIZ-09 | Historial de intentos | T11 | P1 | Intento 90001 con nota 5.8 | 1. Abrir historial de la lección | Intento, nota, aciertos, fecha y nota vigente del servidor | Captura |
| QA-QUIZ-10 | Temporizador condicional | T04 / T12 | P1 | Cuestionario con y sin `tiempoLimiteSegundos` | 1. Abrir ambos | Solo aparece temporizador cuando la API lo entrega | Captura |
| QA-GLOS-01 | Listado por defecto | T06 / T20 / HU-GLO-01 | P1 | Sesión iniciada | 1. Abrir glosario | Lista de conceptos con temática, título, definición y renderización | Captura |
| QA-GLOS-02 | Búsqueda case-insensitive | T06 / T20 | P1 | Glosario cargado | 1. Buscar "derivada" y "DERIVADA" | Ambas encuentran el concepto | Capturas |
| QA-GLOS-03 | Sin coincidencias | T06 / T20 | P1 | Glosario cargado | 1. Buscar un término inexistente | Mensaje de sin resultados, no lista vacía muda | Captura |
| QA-GLOS-04 | Error de red ≠ lista vacía | T06 / T12 | P1 | Red cortada | 1. Abrir glosario | Mensaje de error de conexión, distinto de "sin resultados" | Captura |
| QA-GLOS-05 | Acción de gráfica solo cuando hay función válida | T18 / HU-GRAF-04 | P1 | Glosario con conceptos | 1. Revisar acciones por concepto | "Ver gráfica" solo en conceptos con expresión validada; ninguna gráfica inventada | Captura |
| QA-LATEX-01 | Fórmulas renderizadas | T07 / HU-GLO-02 | P1 | Contenido con LaTeX | 1. Abrir glosario/lección/pregunta | Fracciones, límites y derivadas renderizados, no texto plano | Captura |
| QA-LATEX-02 | Fallback de sintaxis inválida | T07 | P1 | Contenido LaTeX roto | 1. Forzar una cadena inválida | Se muestra respaldo legible, sin romper la pantalla | Captura |
| QA-LATEX-03 | Fórmula sin desbordar a 360dp | T07 / T13 | P1 | Pantalla de 360dp | 1. Abrir contenido con fórmula larga | Sin desbordamiento horizontal del documento | Captura + medida |
| QA-GRAF-01 | Graficar x² | T15–T17 / HU-GRAF-01..03 | P0 | Graficadora abierta | 1. Escribir `x^2` 2. Graficar | Parábola con ejes, escala y rótulos legibles | Captura |
| QA-GRAF-02 | Graficar sin(x) | T15–T17 | P0 | Graficadora abierta | 1. Escribir `sin(x)` 2. Graficar | Senoide dentro de [-1, 1] | Captura |
| QA-GRAF-03 | Asíntota de 1/x sin unir ramas | T15–T17 | P0 | Graficadora abierta | 1. Escribir `1/x` 2. Graficar | Dos ramas separadas, asíntota vertical punteada y marca de punto no perteneciente | Captura |
| QA-GRAF-04 | Dominio editable | T16 / T17 | P1 | Graficadora abierta | 1. Cambiar x mín/x máx 2. Graficar | La gráfica respeta el nuevo intervalo | Captura |
| QA-GRAF-05 | Dominio inválido | T15 / T17 | P1 | Graficadora abierta | 1. Invertir mín y máx 2. Graficar | Mensaje de dominio inválido, sin crash | Captura |
| QA-GRAF-06 | Expresión inválida | T15 / T17 | P0 | Graficadora abierta | 1. Escribir `2x` 2. Graficar | Mensaje comprensible (falta `*`), sin crash ni pantalla en blanco | Captura |
| QA-GRAF-07 | División por cero constante | T15 | P1 | Graficadora abierta | 1. Escribir `1/0` 2. Graficar | Mensaje de división por cero | Captura |
| QA-GRAF-08 | Expresión demasiado larga/compleja | T15 | P1 | Graficadora abierta | 1. Pegar una expresión de > 120 caracteres | Rechazo con mensaje, sin congelar la UI | Captura |
| QA-GRAF-09 | Graficado sin red | T15–T17 / HU-REL-02 | P1 | Red cortada | 1. Graficar `x^2` | La gráfica se dibuja localmente, sin depender del backend ni de imágenes | Captura + registro de red vacío |
| QA-GRAF-10 | Accesibilidad de la gráfica | T16 / ERS §4 | P1 | Gráfica dibujada | 1. Leer el resumen accesible | Describe dominio, ramas y asíntotas | Captura del árbol de accesibilidad |
| QA-DOC-01 | Panel docente de solo lectura | T09 / HU-QA-02 | P1 | Sesión de docente | 1. Abrir panel | No hay acciones de edición sobre calificaciones | Captura |
| QA-DOC-02 | Curso vacío | T09 | P1 | Docente con curso sin alumnos | 1. Abrir curso vacío | Estado vacío comprensible, sin crash | Captura |
| QA-DOC-03 | Reporte por lección | T10 | P1 | Intento 90001 (4/5) | 1. Abrir resultados de la lección | Aciertos/errores y nota vigente del servidor | Captura |
| QA-HTTP-01 | HTTP 400 | T12 | P1 | Respuesta 400 forzada | 1. Ejecutar la acción | Mensaje comprensible, sin pantalla en blanco | Captura |
| QA-HTTP-02 | HTTP 401 | T12 | P0 | Token inválido | 1. Ejecutar acción protegida | Sesión limpiada y regreso al login | Captura |
| QA-HTTP-03 | HTTP 403 | T12 | P1 | Token sin permisos | 1. Ejecutar acción protegida | Mensaje reconocido por el cliente, sin crash | Captura |
| QA-HTTP-04 | HTTP 404 | T12 | P1 | Recurso inexistente | 1. Abrir recurso inexistente | Mensaje de no encontrado, sin pantalla en blanco | Captura |
| QA-RED-01 | Sin red al cargar | T12 | P0 | Red cortada | 1. Abrir progreso 2. Restablecer red 3. Reintentar | Mensaje y reintento recuperan los datos reales | Captura |
| QA-RED-02 | Sin red al responder | T12 | P0 | Intento en curso, red cortada | 1. Confirmar respuesta sin red 2. Reintentar | No hay respuestas duplicadas ni reintento automático ciego | Captura + conteo de llamadas |
| QA-A11Y-01 | Contraste | T13 / ERS §4 | P1 | Pantallas principales | 1. Medir contraste texto/fondo | ≥ 4.5:1 | Registro de medición |
| QA-A11Y-02 | Tamaño de texto | T13 / ERS §4 | P1 | Pantallas principales | 1. Medir cuerpo de texto | ≥ 16sp | Registro de medición |
| QA-A11Y-03 | Ancho 360dp | T13 / ERS §4 | P0 | Pantalla de 360dp | 1. Recorrer login, lección, quiz, glosario, graficadora | Sin scroll horizontal del documento | Capturas + medida |
| QA-A11Y-04 | Indicador de carga | T13 / ERS §4 | P1 | Red lenta | 1. Ejecutar acciones que tardan > 1s | Se ve indicador de carga | Captura |
| QA-REG-01 | Regresión automatizada | T19 / HU-REL-02 | P0 | Cambios integrados | 1. `npm run lint` 2. `npm run typecheck` 3. `npm test -- --runInBand --testTimeout=15000` | Los tres terminan sin errores | Salida de comandos |
| QA-REG-02 | Instalación limpia del APK | T19 / CR-01 | P0 | APK generado y dispositivo Android 12+ | 1. Desinstalar app previa 2. Instalar APK 3. Abrir | Instala y abre correctamente | Captura + registro de instalación |
| QA-REG-03 | Sesión continua de 30 min | T19 / ERS §4 | P1 | APK instalado | 1. Mantener sesión 30 min y usar la app | Sin cierres ni pérdida de sesión | Registro de tiempo |

## Formato de reporte de defectos

Cada defecto se registra como tarjeta `BUG-xx` en el tablero con: **ID**, **severidad** (P0/P1/P2), **caso de
prueba**, **pasos reproducibles**, **resultado esperado vs observado**, **entorno** (dispositivo, Android,
versión de la app, API), **evidencia** (captura/log), **responsable** y **estado**. Un defecto solo se cierra tras
repetir el caso con resultado aprobado.

## Trazabilidad

| Ticket | Casos relacionados | Estado del tablero al redactar este plan |
| --- | --- | --- |
| T04 (wizard iniciar/responder) | QA-QUIZ-01..04, QA-QUIZ-10 | To Do · Esteban Medrano |
| T05 (feedback y finalización) | QA-QUIZ-05..08 | To Do · Esteban Medrano |
| T06 (buscar/listar glosario) | QA-GLOS-01..04 | To Do (carry-over; completado en sprint anterior) |
| T07 (fórmulas LaTeX) | QA-LATEX-01..03 | To Do (carry-over; completado en sprint anterior) |
| T12 (robustez red/HTTP) | QA-HTTP-01..04, QA-RED-01..02, QA-LOGIN-04 | In Progress · Esteban Medrano |
| T13 (QA general y accesibilidad) | QA-A11Y-01..04, QA-NAV-02 | To Do (carry-over) |
| T15 (motor f(x)) | QA-GRAF-01..09 | In Progress · Matías Morón |
| T16 (componente de gráfica) | QA-GRAF-01..04, QA-GRAF-10 | In Progress · Oliver Mérida |
| T17 (pantalla Graficadora) | QA-GRAF-01..06, QA-NAV-03 | To Do · Oliver Mérida |
| T18 (gráficas desde glosario) | QA-GLOS-05 | In Progress · Jhaelin Alvarado |
| T19 (regresión y APK) | QA-REG-01..03 | To Do · Matías Morón |
| T20 (glosario integrado) | QA-GLOS-01..05 | To Do · Jhaelin Alvarado |
| T21 (este plan) | Toda la matriz | To Do · Matías Morón |
| T22 (ejecución del plan) | Toda la matriz con resultado observado | To Do · Oliver Mérida |

La ejecución de esta matriz se registra en T22; la verificación automatizada del repositorio (lint, typecheck y
suite Jest) cubre QA-REG-01 y no sustituye los casos físicos de Android.
