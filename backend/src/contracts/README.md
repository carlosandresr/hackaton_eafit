# contracts/ — Contratos compartidos (sin implementación)
Son JSON Schema (declarativos). No contienen datos ni código.

| Archivo | Qué define |
|---|---|
| `evento.schema.json` | Un evento normalizado (12 columnas de `eventos_normalizados.csv`). |
| `alerta.schema.json` | Una señal para revisión; nunca un incidente confirmado. |
| `evidencia.schema.json` | Evidencia rastreable: IDs de evento + fuentes de corroboración. |
| `fuente-datos.schema.json` | Catálogo público del selector: dos IDs, etiquetas, formato y URL local de contenido; no incluye rutas físicas. |

Regla: cambiar el catálogo exige actualizar el frontend React, la API y esta documentación juntos. CSV y JSONL son formatos alternativos del mismo conjunto.
