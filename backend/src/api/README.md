# api/

Implementación de Sprint 2 en `server.js`. Ejecutar desde `backend/` con `npm start`; importar `createServer` o `startServer` desde este módulo para pruebas o integración local.

- `GET /fuentes` sirve el catálogo definido por el contrato, sin rutas del filesystem.
- `GET /fuentes/{fuente_id}/contenido` sirve solo los dos archivos allowlisted como UTF-8.
- `startServer` escucha en `127.0.0.1:3001`; no hay CORS, escritura, autenticación, procesamiento de alertas ni llamadas externas.
- IDs desconocidos devuelven `404`; fallos de lectura devuelven `500` sin revelar detalles físicos.
