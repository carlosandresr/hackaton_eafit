# API local de fuentes — estado y alcance

## Estado actual

| Pieza | Ubicación actual |
|---|---|
| Aplicación React/Vite activa | `frontend/` |
| Adaptador CSV/JSONL | `frontend/src/services/data-adapter.js` |
| Detección y evidencia | `frontend/src/features/alerts/` |
| Datos canónicos | `data/synthetic/kenworth/` |
| API de solo lectura | `backend/src/api/server.js` |

No existe una entrada `MVP_Kenworth.html` en este checkout.

## API implementada

El backend solo sirve un catálogo y el contenido de una fuente seleccionada:

| Ruta | Responsabilidad |
|---|---|
| `GET /fuentes` | Entregar las dos opciones declaradas en `fuente-datos.schema.json`. |
| `GET /fuentes/{fuente_id}/contenido` | Leer por ID allowlisted y devolver el CSV o JSONL original. |

Los archivos allowlisted están en `data/synthetic/kenworth/events/`. La respuesta conserva el formato original; `data-adapter.js` valida y normaliza una sola fuente, y el motor de alertas sigue ejecutándose en React. No se exponen rutas del disco en el catálogo.

## Organización

- Los datos y referencias están bajo `data/synthetic/kenworth/`.
- Guías, contexto y plantillas están bajo `docs/lab/`.
- Las herramientas permanecen en `python/`; generan salidas en `outputs/kenworth/`.
- Los seis paneles React siguen siendo la interfaz activa. Los artefactos estáticos de la vista de reporte se conservan en `frontend/public/graficos/`.

## Criterios de validación

- Cada fuente entrega los mismos 324 eventos normalizados y mantiene IDs únicos.
- Cargar ambos formatos por separado produce análisis equivalentes; nunca se suman.
- Un ID no permitido o archivo ausente genera error visible y no aparenta éxito.
- El backend es local, solo lectura y no acepta rutas arbitrarias del cliente.
- Se conservan hora local de Colombia, revisión humana y puntaje didáctico (no CVSS).
