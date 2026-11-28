# Backend — diseño local del MVP

**Estado:** API local de solo lectura, sin dependencias externas.

## Ejecutar y probar

Desde esta carpeta:

```sh
npm test
npm start
```

El servidor escucha exclusivamente en `127.0.0.1:3001`. Prueba `http://127.0.0.1:3001/fuentes` y luego una de las URL de contenido devueltas por el catálogo. Usa únicamente el módulo HTTP estándar de Node.js; no requiere instalación de dependencias.

## API implementada

- `GET /fuentes`: devuelve exactamente `eventos-csv` y `eventos-jsonl`, con sus etiquetas, formato y URL local.
- `GET /fuentes/{fuente_id}/contenido`: sirve el archivo original UTF-8 como `text/csv; charset=utf-8` o `application/x-ndjson; charset=utf-8`.
- Los métodos que no sean GET responden `405`; fuentes o rutas desconocidas responden `404`.
- Un error de lectura responde `500` con un mensaje explícito sin incluir detalles ni rutas físicas.

- El catálogo en backend asocia IDs conocidos con `data/synthetic/kenworth/events/`. No devuelve rutas físicas ni acepta una ruta del cliente.
- El frontend conserva su adaptador para validar y normalizar el texto de un solo archivo. El motor de alertas también permanece en el frontend.
- Las pruebas ejercitan la ubicación canónica predeterminada y verifican contenido, equivalencia de formatos, errores y allowlist.

## Fuera de alcance

- Procesar alertas en backend o duplicar las reglas de frontend.
- Persistencia, autenticación, despliegue, conexiones externas, telemetría o cambios a sistemas reales.
- Aceptar rutas físicas, nombres de archivo arbitrarios o IDs fuera de la allowlist.

## Contratos de diseño

- `src/contracts/fuente-datos.schema.json`: catálogo entregado a la UI, sin rutas del filesystem.
- `src/api/plantilla-endpoint-eventos.template.yaml`: rutas y respuestas previstas; no ejecutable.
- `docs/SELECTOR_DE_FUENTE.md`: flujo de interacción aprobado.
- `docs/SUSTITUCION_PROCESAMIENTO_LOCAL.md`: separación entre la API de fuentes y el análisis que sigue local.

El contrato público sigue documentado en `src/contracts/fuente-datos.schema.json`; los documentos de Sprint 0 describen el diseño y el flujo del selector.
