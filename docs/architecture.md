# Arquitectura del MVP Kenworth

## Estado actual

- **Frontend activo:** React/Vite en `frontend/`, con seis vistas: Alertas, Frecuencia, Hardening, Pruebas, Límites y Gráficos y reporte.
- **API local:** `backend/src/api/server.js`, de solo lectura y loopback-only. La allowlist sirve los dos archivos de eventos desde `data/synthetic/kenworth/events/`.
- **Datos sintéticos:** `data/synthetic/kenworth/`, organizados en eventos, datos de referencia, configuraciones y validación.
- **Documentación del laboratorio:** `docs/lab/`, separada en contexto, guías, plantillas y diccionario de datos.
- **Herramientas Python:** `python/laboratorio/` y `python/scripts/`.
- **Salidas generadas:** `outputs/kenworth/`. El frontend conserva en `frontend/public/graficos/` los archivos estáticos que presenta su vista de reporte.

No existe un `MVP_Kenworth.html` en este checkout. La entrada activa es `frontend/index.html`; no se crea ni se asume una página legacy.

## Estructura

```text
kenworth-mvp-lab/
├── frontend/
│   ├── public/graficos/          # vista de reporte estática incluida en el frontend
│   ├── src/
│   └── tests/
├── backend/
│   ├── src/api/server.js
│   └── tests/
├── python/
│   ├── laboratorio/
│   └── scripts/
├── data/synthetic/kenworth/
│   ├── events/
│   ├── reference-data/
│   ├── configurations/
│   └── validation/
├── docs/lab/
│   ├── context/
│   ├── guides/
│   └── templates/
└── outputs/kenworth/
```

## Fuentes de eventos y API

El API entrega exactamente dos alternativas del mismo dataset:

1. `eventos-csv` — `data/synthetic/kenworth/events/eventos_normalizados.csv`
2. `eventos-jsonl` — `data/synthetic/kenworth/events/eventos_normalizados.jsonl`

- `GET /fuentes` publica metadatos sin revelar rutas físicas.
- `GET /fuentes/{fuente_id}/contenido` devuelve el formato original de la fuente allowlisted.
- El servidor escucha en `127.0.0.1:3001`; no acepta rutas del cliente ni modifica datos.
- El frontend solicita y procesa una sola codificación por carga. CSV y JSONL deben producir los mismos 324 eventos y análisis; nunca se suman.
- El procesamiento de alertas permanece en React. No se agrega base de datos, servicio externo ni despliegue.

## Organización de recursos

Los recursos del paquete original se reubicaron sin conservar una copia paralela:

| Contenido | Ubicación actual |
|---|---|
| Eventos CSV/JSONL | `data/synthetic/kenworth/events/` |
| Inventario, hallazgos y cambios autorizados | `data/synthetic/kenworth/reference-data/` |
| Parámetros, políticas y servidores sintéticos | `data/synthetic/kenworth/configurations/` |
| Casos y referencias de validación | `data/synthetic/kenworth/validation/` |
| Contexto y ficha del reto | `docs/lab/context/` |
| Guías y notas de uso | `docs/lab/guides/` |
| Plantillas | `docs/lab/templates/` |
| Analizador anterior preservado | `python/laboratorio/analizador_legacy.py` |
| Resultados generados | `outputs/kenworth/` |

El reporte HTML previo, distinto del reporte generado por la herramienta actual, se conserva como `outputs/kenworth/reporte_legacy.html`. Los recursos de `frontend/public/graficos/` se mantienen porque la sexta vista activa los sirve directamente.

## Reglas y validación

- Los datos son sintéticos y no representan sistemas reales de Kenworth.
- Los timestamps son hora local de Colombia, no UTC.
- Una señal no confirma un incidente; el puntaje es didáctico, no CVSS.
- La auditoría y las pruebas de API/frontend validan estructura, paridad de formatos y rutas canónicas. No sustituyen la revisión humana.
