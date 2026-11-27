# contracts/ — Contratos compartidos (sin implementación)
Son JSON Schema (declarativos). No contienen datos ni código.

| Archivo | Qué define |
|---|---|
| `evento.schema.json` | Un evento normalizado (12 columnas de `eventos_normalizados.csv`). |
| `alerta.schema.json` | Una señal para revisión; nunca un incidente confirmado. |
| `evidencia.schema.json` | Evidencia rastreable: IDs de evento + fuentes de corroboración. |
| `fuente-datos.schema.json` | Catálogo de fuentes para la lista desplegable (CSV/JSONL, mismo conjunto). |

Regla: cambiar un contrato exige actualizar HTML, analizador y esta documentación juntos.
