# BIO-05 a BIO-08: cuestionarios y progreso

Implementación en JavaScript, Expo y React Navigation. No añade dependencias.
La máquina de estados es independiente de la materia; la entrada de Biología
está en `src/modules/biologia/screens/BiologiaProgressScreen.jsx`.

## Contrato verificado

Fuente: https://backend-virtu.onrender.com/docs, consultada el 30 de noviembre
de 2026, mediante su archivo público `docs/swagger-ui-init.js`.
La copia de inspección se mantiene en `local/`, excluido de Git.

| Operación | Contrato utilizado |
| --- | --- |
| Inicio y preguntas | `POST /cuestionarios/{id}/iniciar`: `intentoId`, `numeroIntento`, `tiempoLimiteSegundos`, `totalPreguntas`, `preguntas[].{id,orden,enunciado,opciones}` |
| Confirmación | `POST /intentos/{id}/responder`, cuerpo `{ preguntaId, opcionSeleccionadaId }`; respuesta `esCorrecta`, `explicacion`, `opcionCorrectaId` |
| Cierre y resultado | `POST /intentos/{id}/finalizar`: `aciertos`, `calificacion`, `aprobado`, `leccionCompletada`, `fechaEjecucion`, `retroalimentacion` |
| Historial | `GET /cuestionarios/{id}/historial`: resumen por intento y `esNotaVigente` |
| Progreso de Biología | `GET /contenidos/biologia`, mediante `contentApi` y sus mappers existentes |

Todas las operaciones usan `api` de `apiClient.js`: conservan el token, el
desempaquetado de `data` y los errores existentes. Las preguntas llegan con el
inicio: no hay una segunda consulta inventada. El resultado llega con el cierre.
No se calcula la nota en el cliente. El backend aprueba con 4/5 o 5/5 y marca
automáticamente la lección. No se llama al marcado manual para lecciones con quiz.
La nota vigente se muestra exclusivamente cuando `esNotaVigente` es verdadero.

El avance general de esta pestaña es el porcentaje de lecciones estudiadas de
Biología. Las unidades completas se cuentan por separado. No se usa el endpoint
de progreso global de toda la plataforma para representar una sola materia.

## Estado, reloj y recuperación

- `domain/quizMachine.js` contiene exclusivamente transiciones puras. Los eventos
  inválidos no alteran el estado; confirmar bloquea inmediatamente la selección.
- `useQuiz` aplica las transiciones también a una referencia síncrona, evitando
  duplicados antes de que React vuelva a renderizar.
- El reloj calcula el tiempo desde una fecha absoluta, también al volver desde
  segundo plano. La confirmación comprueba el vencimiento en el propio handler.
- Al vencer se solicita el cierre documentado; una respuesta en vuelo termina
  antes del cierre para evitar carreras. Nunca se cierra por abandonar la pantalla.
- No se reenvían POST tras un error ambiguo: el servidor pudo haberlos procesado.
  Se conservan las respuestas confirmadas en el estado del intento abierto.
  Después de un cierre incierto, se permite volver a consultar el historial.
  Solo un resultado con calificación publicada permite recuperar el resumen.
- `usePreventRemove` protege las acciones de navegación, incluido el retroceso
  Android. Continuar cancela la salida; abandonar despacha la acción original.
- El progreso y los historiales se vuelven a consultar al recibir foco.
- Los detalles recibidos al finalizar quedan en memoria dentro del navegador
  autenticado, disponibles desde el historial durante esa sesión. No se guardan
  respuestas ni datos de estudiantes de forma persistente en el dispositivo.

## Limitaciones del backend que impiden cerrar todos los criterios

1. No se documenta un GET de detalle de intento para estudiantes. No es posible
   recuperar las cinco respuestas de intentos antiguos después de reiniciar o
   cerrar sesión. Se muestra el resumen real y un aviso explícito; el endpoint
   docente no se usa con permisos de estudiante.
2. No hay contrato de reanudación, consulta de respuestas confirmadas ni claves
   de idempotencia. Si se pierde la respuesta de inicio, no se puede descubrir
   con certeza el intento creado. Si se pierde una confirmación, queda bloqueada
   hasta el cierre por tiempo; no se inventa su corrección ni se reenvía el POST.
3. Si el cierre falló antes de llegar al servidor y no existe calificación en el
   historial, solo puede indicarse que no se verificó su registro. Reenviarlo con
   garantía requiere idempotencia o una consulta autoritativa de estado.
4. El historial no documenta un campo de ciclo de vida (en curso, abandonado,
   vencido). Se muestra aprobado/reprobado para notas publicadas y sin
   calificación cuando es nula, sin fabricar esos estados de ciclo de vida.
5. El inicio no entrega fecha de vencimiento del servidor. El reloj usa como
   referencia conservadora la hora local anterior al POST; la latencia consume
   parte del tiempo y un cambio manual del reloj puede afectarlo. Una fecha
   autoritativa y hora de servidor permitirían sincronización exacta.
6. El número de intento solo se asigna al iniciar. La pantalla previa muestra
   una estimación calculada desde el historial; luego muestra el número real.
7. La explicación y la revisión dependen de lo enviado por el servidor. Si falta
   una explicación o parte del detalle, se informa sin inventar contenido.

## Fixture local de ADN en Expo Go

El 30 de noviembre de 2026, una consulta con la cuenta de estudiante de prueba
de Swagger devolvió una sola lección en Biología. Tanto el catálogo como el
detalle de «Estructura molecular del ADN» (ID 1) devolvieron
`tieneCuestionario: false` y `cuestionarioId: null`. El detalle devolvió también
`tiempoLimiteSegundos: null`. La API pública de estudiante permite constatar
que no hay una asociación activa, pero no distinguir si falta crear el
cuestionario o si existe sin publicar o sin asociar.

Desde la raíz, en PowerShell:

```powershell
$env:EXPO_PUBLIC_VIRTU_BIO_FIXTURE = '1'
npm.cmd start -- --lan --clear
```

Escanea el QR con Expo Go en la misma red e ingresa con `demo` / `demo`.
Abre **Inicio → Genética → Estructura molecular del ADN → Iniciar cuestionario**.
Para probar el umbral exacto de aprobación, elige Nucleótido, Timina, Doble
hélice y Desoxirribosa y fosfato, y luego cualquier opción distinta de
3′-TGC-5′. Comprueba el resultado y regresa a **Progreso**. El fixture usa
60 segundos y una escala local de 0 a 7. Un intento nuevo permite comprobar
el cambio de nota vigente y el vencimiento. Los datos viven en memoria hasta
recargar la app. El modo local no envía peticiones y no reproduce cortes de
red reales. Las pruebas automatizadas de interrupciones inyectan esos fallos.

Para volver a la API compartida, detén Metro y ejecuta
`Remove-Item Env:EXPO_PUBLIC_VIRTU_BIO_FIXTURE` antes de reiniciarlo. El
fixture solo se activa en desarrollo.

## Comprobación manual

1. Ejecutar `npm install` y `npm run verify`. En PowerShell con scripts bloqueados,
   usar `npm.cmd`. Ejecutar `npx expo start` y abrir Expo Go en Android 12 o superior.
2. Iniciar sesión con un estudiante y abrir Progreso antes de responder: comprobar
   unidades, lecciones, barras, historial vacío o existente y nota vigente.
3. Volver a Inicio, abrir una unidad, una lección con cuestionario y pulsar
   **Iniciar cuestionario**. Comprobar título, cinco preguntas, tiempo e intento.
4. Comenzar. Confirmar debe estar deshabilitado hasta seleccionar. Pulsarlo dos
   veces rápidamente: solo debe salir una petición. Después no se puede cambiar
   la opción. Comprobar corrección, explicación y avance de una pregunta por vez.
5. Responder las cinco con 4 o 5 aciertos. Comprobar nota devuelta, Aprobado,
   revisión con fecha y marcado automático. Regresar a la lección y después a
   Progreso: debe actualizarse sin reiniciar. Abrir el intento y sus respuestas.
6. Repetir con menos de 4 aciertos usando una lección pendiente. Comprobar
   Reprobado y ausencia de marcado nuevo. No asumir que reprobar revierte una
   lección ya estudiada: esa política pertenece al servidor.
7. Dejar vencer el tiempo, también enviando la app a segundo plano. No deben
   aceptarse nuevas confirmaciones; debe solicitarse un solo cierre y mostrarse
   si se registró o si no fue posible comprobarlo.
8. Cortar internet durante lectura de historial: mostrar error y recuperar con
   Reintentar. Cortarlo durante confirmación: conservar las anteriores y bloquear
   la respuesta incierta. Cortarlo durante cierre: restaurar la conexión y usar
   **Consultar resultado registrado**, sin duplicar el POST.
9. Durante el intento, pulsar Regresar o retroceso físico Android: comprobar
   Continuar respondiendo y Abandonar. Abandonar no debe enviar finalizar.
10. Cerrar sesión y volver a entrar. El historial conserva los datos del servidor;
    la revisión antigua sin detalle disponible debe explicar esa limitación.
11. Probar a 360 dp, con textos largos y tamaño de letra ampliado; comprobar
    lectura, scroll vertical, botones y ausencia de desplazamiento horizontal.

## Pruebas automatizadas

Las pruebas cubren dominio, contratos/mappers, hooks, vencimiento y segundo plano,
duplicados, errores, revisión, historial, cálculos de progreso y el recorrido
con React Navigation desde la lección hasta la actualización del progreso.
Las pruebas existentes de login, autenticación, contenidos, componentes, contraste
y seed se mantienen. La integración de navegación usa APIs simuladas en Jest;
no equivale a una prueba en dispositivo contra el servicio remoto.

El umbral exigido por Jest para el dominio del motor es 95 % en sentencias,
ramas, funciones y líneas. Ejecutar `npm run test:ci` para ver la medición.

Resultado de entrega (30 de noviembre de 2026): `npm.cmd install` completado y
`npm.cmd run verify` exitoso: lint, formato, 20 suites / 112 pruebas y exportación
Android (970 módulos, bundle Hermes de 2.3 MB). Dominio del motor: 100 % en
sentencias, ramas, funciones y líneas. Cobertura global de líneas: 94.13 %.
La exportación requirió permiso para la carpeta global de Expo, fuera del sandbox.
No se ejecutó en dispositivo: ADB no encontró equipos conectados y no hay AVD
configurados. No se realizó una sesión de estudiante contra el backend remoto.

## Inventario de archivos respecto de la rama base

Modificados:

- `jest.config.js`: umbral de cobertura del dominio.
- `src/navigation/StudentNavigator.jsx`: rutas y contexto de resultados de sesión.
- `src/navigation/studentTabs.js`: pestaña Progreso.
- `src/shared/features/content/screens/LessonScreen.jsx`: actualización del punto de integración existente.

Creados:

- `src/modules/biologia/index.js`
- `src/modules/biologia/screens/BiologiaProgressScreen.jsx`
- `src/navigation/__tests__/quizFlow.test.jsx`
- `src/shared/features/content/__tests__/progress.test.js`
- `src/shared/features/content/domain/subjectProgress.js`
- `src/shared/features/content/screens/ProgressScreen.jsx`
- `src/shared/features/quiz/README.md`
- `src/shared/features/quiz/__tests__/AttemptReview.test.jsx`
- `src/shared/features/quiz/__tests__/QuizScreen.test.jsx`
- `src/shared/features/quiz/__tests__/history.test.jsx`
- `src/shared/features/quiz/__tests__/interruptions.test.js`
- `src/shared/features/quiz/__tests__/quizApi.test.js`
- `src/shared/features/quiz/__tests__/quizMachine.test.js`
- `src/shared/features/quiz/__tests__/useQuiz.test.js`
- `src/shared/features/quiz/api/quizApi.js`
- `src/shared/features/quiz/components/AttemptReview.jsx`
- `src/shared/features/quiz/components/LessonAttemptHistory.jsx`
- `src/shared/features/quiz/components/QuizResult.jsx`
- `src/shared/features/quiz/context/AttemptResultsContext.jsx`
- `src/shared/features/quiz/domain/quizMachine.js`
- `src/shared/features/quiz/hooks/useAsyncOperation.js`
- `src/shared/features/quiz/hooks/useQuiz.js`
- `src/shared/features/quiz/hooks/useQuizExitGuard.js`
- `src/shared/features/quiz/hooks/useQuizTimer.js`
- `src/shared/features/quiz/mappers/quizMappers.js`
- `src/shared/features/quiz/screens/AttemptHistoryScreen.jsx`
- `src/shared/features/quiz/screens/QuizScreen.jsx`
