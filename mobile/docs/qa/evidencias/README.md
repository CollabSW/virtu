# Evidencias de T22

## Evidencia automatizada ya generada

- `npm-test.txt`: salida completa de `npm test -- --runInBand`.
- `typecheck.txt`: salida completa de `npm run typecheck`.
- `lint.txt`: salida completa de `npm run lint`.

Estas salidas son evidencia automatizada en Windows/Jest/Expo; no son capturas de Android ni verifican respuestas reales del backend.

## Capturas manuales pendientes

En dispositivo/emulador Android 12+ a 360 dp, guardar cada captura con este nombre exacto en esta carpeta:

- `QA-AUTH-01.png`
- `QA-AUTH-02.png`
- `QA-AUTH-04.png`
- `QA-AUTH-05.png`
- `QA-AUTH-06.png`
- `QA-AUTH-07.png`
- `QA-NAV-02.png`
- `QA-GLOS-04.png`
- `QA-LATEX-01.png`
- `QA-LATEX-02.png`
- `QA-LATEX-03.png`
- `QA-GRAF-08.png`
- `QA-NET-01.png`
- `QA-NET-02.png`
- `QA-A11Y-01.png`
- `QA-A11Y-02.png`
- `QA-A11Y-03.png`
- `QA-REG-02.png`
- `QA-REG-03.png`

`QA-GLOS-05` no tiene captura pendiente válida hasta que T18 se integre; su estado es **Bloqueado**. Nunca incluir credenciales, contraseñas, JWT ni datos personales no autorizados en una captura. Para evidencia de red, usar logs redactados.
