# T26 · Validación de ID de curso

## Contrato disponible

La app usa `https://backend-virtu.onrender.com/api` y el registro existente llama a `POST /auth/register` con `rol: "ESTUDIANTE"`, `colegioId` y `cursoId` numéricos, además de nombre, usuario y contraseña. El cliente solo puede confirmar un registro cuando ese endpoint responde correctamente; no existe en el contrato documentado una consulta previa de disponibilidad o validación independiente del ID.

La documentación de T09 registra estos endpoints de cursos:

- `GET /docente/cursos`: cursos para el flujo docente, con `id`, `nombre`, `colegio` y `totalEstudiantes`.
- `GET /docente/cursos/{cursoId}/estudiantes`: detalle de estudiantes para un curso seleccionado por docente.

No son un catálogo para estudiantes ni documentan qué representa exactamente `cursoId` en el registro (por ejemplo, si es la clave interna o un código público). El caso QA-AUTH-07 menciona `colegioId=12` y `cursoId=35` como datos de prueba, pero está pendiente de ejecución y no confirma que sean IDs reales o válidos.

## Estado de verificación y bloqueo de backend

El 7 de diciembre de 2026, Swagger (`/docs/swagger-ui-init.js`, `/docs/` y `/openapi.json`) respondió HTTP 503. No se pudo confirmar en vivo la definición ni los códigos/mensajes de error de `POST /auth/register`. Los documentos del repositorio tampoco especifican las respuestas para ID vacío, formato inválido o curso inexistente.

Para completar la identificación de cursos reales, Backend debe proporcionar:

1. Un endpoint accesible al flujo de estudiante para listar cursos disponibles/inscribibles, incluyendo el identificador/código oficial, nombre y colegio al que pertenece.
2. La definición de `cursoId` aceptado por `POST /auth/register` y sus respuestas documentadas para ID inválido/inexistente, datos de registro inválidos y errores temporales del servidor.

Hasta contar con ese contrato, no se añaden cursos, IDs ni resultados simulados a producción. La app valida localmente que el ID de curso sea un entero positivo y usa el resultado de `POST /auth/register` para aceptar o rechazar el alta. Los errores HTTP 400/404/422 o de curso no encontrado se muestran como `Verifica tu código de ID`; los errores de red y 5xx se distinguen. La app sigue siendo exclusiva de Cálculo y no añade selector de materias.
