# T22 · Registro de defectos y retest

Fecha de ejecución: 2026-12-03. Rama: `feature/t22-ejecucion-plan-pruebas`.

| BUG-ID | Severidad (P0/P1/P2) | Caso relacionado | Pasos reproducibles | Resultado esperado | Resultado observado | Responsable | Estado | Resultado de Retest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BUG-01 | P2 | T21 / QA-GRAF-10 | Comparar `docs/testing/PLAN_PRUEBAS_SPRINT_3.md` y `mobile/docs/specs/sprint-3/MATRIZ_TRAZABILIDAD.md` con `docs/testing/MATRIZ_CASOS_PRUEBA.csv` en `origin/calculo_virtu` (`cfdc646`). | El total publicado coincide con los IDs de la matriz y cada ID citado existe. | El plan declara 55 casos, pero el CSV contiene 54 IDs; la trazabilidad cita `QA-GRAF-10`, ausente del CSV. La matriz T22 conserva los 54 IDs existentes y no inventa uno. | Responsable de T21 / coordinación QA | Abierto (documentación en origin; T21 no está integrado en la rama T22) | Pendiente: corregir T21 en su rama y volver a comparar plan, CSV y trazabilidad. |

## Resultado de la ejecución

- **Defectos funcionales P0 encontrados:** ninguno en las comprobaciones automatizadas ejecutadas.
- **Defectos funcionales P1 encontrados:** ninguno en las comprobaciones automatizadas ejecutadas.
- **Defecto documental P2:** BUG-01 arriba.
- **Bloqueo de dependencia, no defecto confirmado:** T18 no está integrado en el glosario de la rama/árbol actual; `QA-GLOS-05` queda `Bloqueado`.
- No se reportan defectos de UI o Android a partir de inspección de código. No hubo emulador, dispositivo ni runner E2E disponible para descubrirlos.

## Plantilla para la ronda física

| BUG-ID | Severidad (P0/P1/P2) | Caso relacionado | Pasos reproducibles | Resultado esperado | Resultado observado | Responsable | Estado | Resultado de Retest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BUG-XX | P0/P1/P2 | QA-... | Añadir pasos y condiciones exactos | Describir el comportamiento esperado | Completar solo después de reproducirlo en Android | Asignar | Nuevo | Pendiente |

No cerrar un defecto al aplicar una corrección: volver a ejecutar el caso en el mismo entorno y adjuntar la evidencia de retest.
