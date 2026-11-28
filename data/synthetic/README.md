# Datos sintéticos

El paquete canónico del MVP está en `data/synthetic/kenworth/`, separado del código backend, las herramientas Python y los documentos de capacitación. Su estructura es `events/`, `reference-data/`, `configurations/` y `validation/`.

## Contrato de lectura

El backend local mantiene un catálogo allowlisted de dos IDs (`eventos-csv` y `eventos-jsonl`) y sirve el contenido de la fuente elegida. No guarda copias ni acepta rutas aportadas por el cliente.

## Reglas de los datos

- `eventos_normalizados.csv` y `eventos_normalizados.jsonl` son codificaciones alternativas del mismo conjunto: 324 eventos con IDs únicos. Nunca cargar ambos como poblaciones diferentes.
- Los CSV usan UTF-8 y coma como separador.
- Los timestamps son hora local de Colombia, sin sufijo UTC.
- Todo el contenido es sintético y no representa la infraestructura real de Kenworth.
