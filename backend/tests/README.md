# backend/tests/

Ejecuta `npm test` desde `backend/` (Node.js integrado, sin dependencias). `api.test.js` verifica el catálogo exacto, contenido y MIME, igualdad de eventos CSV/JSONL (324 IDs únicos), 404 para IDs/rutas no permitidos y error de lectura sin filtración de rutas.

Las reglas de alertas y sus pruebas permanecen en el frontend; no se reimplementan en el backend.
