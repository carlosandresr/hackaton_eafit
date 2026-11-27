# Sustitución futura del procesamiento local

## Situación actual (no cambia)
| Pieza | Dónde vive hoy |
|---|---|
| Lectura del CSV | `MVP_Kenworth.html` + `frontend/src/services/data-adapter.js` (CSV o JSONL, un archivo por carga) |
| Reglas, correlación, puntaje | `frontend/src/features/alerts/alert-engine.js` y `evidence-engine.js` |
| Copia de referencia en Python | `Kenworth_Recursos_de_Prueba/06_Laboratorio/analizador.py` (no es el motor del tablero) |
| Datos | `hackaton_eafit/Kenworth_Recursos_de_Prueba/02_Datos/` (única ubicación) |

## Equivalencia futura (qué reemplazaría a qué)
| Hoy (HTML) | Futuro (`backend/`) | Contrato |
|---|---|---|
| Selección/lectura del archivo | `src/infrastructure/` lector CSV/JSONL + catálogo | `fuente-datos`, `evento` |
| Funciones de reglas y correlación | `src/domain/` | `alerta` |
| Enriquecer con activos, políticas, CH01 | `src/application/` + lectores en `src/infrastructure/` | `evidencia` |
| Botón «Recalcular» | `src/api/` `POST /alertas` | `alerta` |
| Listado de fuentes | `src/api/` `GET /fuentes` | `fuente-datos` |

## Pasos de migración (cada uno pequeño y reversible; requieren aprobación)
1. Mantener el HTML offline como respaldo siempre funcional.
2. Elegir un solo origen de verdad para las reglas (hoy hay duplicación HTML/Python).
3. Escribir primero pruebas: los 324 eventos y las 6 alertas de `07_Validacion/` son el resultado esperado.
4. Implementar `src/domain/` y comprobar que reproduce las 6 alertas.
5. Implementar `src/infrastructure/` sin copiar datos.
6. Solo entonces `src/application/` y `src/api/`.
7. Conectar el HTML al endpoint **opcionalmente**; si no hay backend, el HTML cae al modo local.

## Criterios de sustitución (equivalencia)
- Mismos 324 eventos, IDs únicos, CSV y JSONL nunca sumados.
- Mismas 6 alertas de referencia; dos señales en E0324 no son dos incidentes.
- CH01 sigue requiriendo cierre manual; fechas en hora de Colombia; puntaje didáctico, no CVSS.

## Comprobaciones de esta fase (ejecutadas)
- Sin archivos `.csv`, `.jsonl`, `.py`, `.js`, `.json` de datos, `package.json`, `requirements.txt` ni Dockerfile dentro de `backend/`.
- Todos los `.schema.json` son JSON válido.
- El HTML no referencia `backend/`.
