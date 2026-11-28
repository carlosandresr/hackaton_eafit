# infrastructure/

La allowlist y lectura de Sprint 2 están implementadas en `../api/server.js` usando `node:fs/promises`.

- Los IDs `eventos-csv` y `eventos-jsonl` resuelven exclusivamente a `eventos_normalizados.csv` y `eventos_normalizados.jsonl`.
- El backend devuelve el texto UTF-8 original; la normalización continúa en `frontend/src/services/data-adapter.js`.
- La ruta canónica es `data/synthetic/kenworth/events/`; el valor predeterminado del API resuelve allí desde `backend/src/api/server.js`.

No se copian archivos al backend ni se exponen rutas físicas. Ninguna ruta del cliente se utiliza para leer disco. Lectores de inventario, políticas, cambios y reglas de alertas quedan fuera del API.
