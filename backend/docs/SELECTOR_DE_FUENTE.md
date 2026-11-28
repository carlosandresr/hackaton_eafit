# Selector local de fuentes — contrato aprobado en Sprint 0

## Experiencia

La pantalla activa de Alertas tendrá un selector con exactamente dos opciones. El evaluador elige una fuente y pulsa **Cargar**; CSV y JSONL nunca se cargan ni se suman juntos.

| Etiqueta | `fuente_id` | Archivo |
|---|---|---|
| Eventos normalizados (CSV) | `eventos-csv` | `eventos_normalizados.csv` |
| Eventos normalizados (JSONL) | `eventos-jsonl` | `eventos_normalizados.jsonl` |

Son dos codificaciones del mismo conjunto de 324 eventos. El catálogo puede ser fijo en el MVP, pero lo entrega el backend, no una lista duplicada en el frontend.

## Flujo API previsto

1. El frontend solicita `GET /fuentes`.
2. El backend devuelve `fuente_id`, etiqueta, formato y URL local de contenido. No devuelve rutas físicas.
3. Al elegir una fuente, el frontend solicita `GET /fuentes/{fuente_id}/contenido`.
4. El backend resuelve el ID contra una allowlist y devuelve el archivo correspondiente como texto UTF-8.
5. El frontend pasa el texto y nombre de archivo al adaptador existente, que valida y normaliza los eventos.

Un ID desconocido devuelve `404`. Si falla el API o la lectura, se muestra un error explícito y no se marca el dataset como cargado. La interfaz nunca acepta una ruta del filesystem enviada por el navegador.

Ejemplo de la respuesta del catálogo:

```json
{
  "conjunto_id": "eventos_normalizados",
  "fuentes": [
    {
      "fuente_id": "eventos-csv",
      "etiqueta": "Eventos normalizados (CSV)",
      "formato": "csv",
      "contenido_url": "/fuentes/eventos-csv/contenido"
    },
    {
      "fuente_id": "eventos-jsonl",
      "etiqueta": "Eventos normalizados (JSONL)",
      "formato": "jsonl",
      "contenido_url": "/fuentes/eventos-jsonl/contenido"
    }
  ]
}
```

## Límites

- El servidor será de loopback y no estará publicado.
- No se añade base de datos ni se copian los archivos al backend.
- La aplicación React requiere el API local para este flujo. No existe un HTML legacy en este checkout.
- Los dos archivos continúan siendo alternativas; no se combinan.

## Estado

API implementada. La allowlist lee los archivos canónicos en `data/synthetic/kenworth/events/`; la migración de Sprint 4 está completada.
