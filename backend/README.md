# backend/ — Arquitectura (solo diseño)

**Estado: INACTIVO. No es una API ejecutable.** No hay código, servidor, dependencias ni datos.
El MVP sigue siendo `MVP_Kenworth.html` abierto localmente y 100 % offline.

## Reglas de esta carpeta
1. Solo carpetas, documentación y contratos declarativos (JSON Schema / plantilla OpenAPI).
2. Sin frameworks, `package.json`, `requirements.txt`, Dockerfile ni scripts.
3. Sin datos sintéticos ni CSV/JSONL. Los datos viven **únicamente** en `hackaton_eafit/Kenworth_Recursos_de_Prueba/02_Datos/` (`data/synthetic/` sigue vacío hasta migrar).
4. Sin conexiones de red, escaneos ni integraciones reales.
5. CSV y JSONL son codificaciones alternativas del **mismo** conjunto de 324 eventos: nunca se suman.

## Capas y responsabilidades
| Carpeta | Responsabilidad | NO debe contener |
|---|---|---|
| `src/api/` | Entrada/salida HTTP futura: rutas, validación del formato de petición, mapeo a contratos. | Reglas de detección, acceso a archivos. |
| `src/application/` | Casos de uso futuros (cargar fuente, evaluar eventos, listar alertas, obtener evidencia). Orquesta dominio + infraestructura. | Detalles de HTTP o de archivos. |
| `src/domain/` | Reglas didácticas (fallos repetidos, fuera de horario, volumen, bloqueos repetidos), correlación y puntaje impacto × exposición (no CVSS). Lógica pura. | Lectura de archivos, red, frameworks. |
| `src/infrastructure/` | Adaptadores futuros: lector CSV, lector JSONL, catálogo de fuentes, lectura de inventario/políticas/cambios. | Reglas de negocio. |
| `src/contracts/` | Contratos compartidos: evento, alerta, evidencia, fuente de datos. Sin implementación. | Código, datos de ejemplo. |

Dependencias permitidas (futuro): `api → application → domain`; `infrastructure → domain`. `domain` no depende de nadie.

## Documentos
- `src/contracts/README.md` — contratos iniciales.
- `src/api/plantilla-endpoint-eventos.template.yaml` — plantilla del futuro endpoint (no ejecutable).
- `docs/SUSTITUCION_PROCESAMIENTO_LOCAL.md` — cómo se reemplazaría el procesamiento del HTML.
- `docs/SELECTOR_DE_FUENTE.md` — diseño de la lista desplegable de fuentes.

## Confirmación de no interferencia con el MVP offline
- El HTML no referencia `backend/`; esta carpeta no se carga ni se ejecuta.
- No hay puertos, procesos ni archivos de arranque.
- Verificación: ver sección «Comprobaciones» de `docs/SUSTITUCION_PROCESAMIENTO_LOCAL.md`.
