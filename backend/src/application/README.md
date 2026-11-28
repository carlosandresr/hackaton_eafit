# application/

**No se implementa en Sprint 0.** Para el catálogo y la lectura local inicial, se mantendrá una orquestación mínima; esta capa solo se añade si reduce duplicación real.

Casos de uso futuros posibles:

1. `ListarFuentes`: prepara el catálogo para la UI.
2. `ObtenerContenidoFuente(fuente_id)`: resuelve un ID permitido y solicita contenido al adaptador local.

Evaluar eventos y generar alertas en backend quedan fuera de esta historia. El HTTP pertenece a `api/`; la lectura de archivos, a `infrastructure/`.
