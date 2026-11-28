# Verificación ejecutada
324 eventos con IDs únicos; lectura local CSV; 6 alertas de referencia: 1 por fallos repetidos, 3 accesos exitosos fuera de horario, 1 por volumen y 1 por inconsistencia R01. Las dos últimas corresponden al mismo evento y no deben contarse como dos incidentes confirmados.

Pruebas automáticas: cuatro fallos sin alerta, cinco fallos con alerta, cinco fallos dispersos fuera de ventana sin alerta y frontera de diez minutos incluida. Actividad autorizada sigue generando señales horarias: el cierre se hace manualmente usando CH01.

No se han realizado escaneos, conexiones a dispositivos, pruebas de explotación ni cambios en configuraciones. Los hallazgos iniciales se revisan manualmente; el programa no es una evaluación integral de seguridad.

## Sprint 5 — verificación integral (2026-11-27)

Alcance: checkout posterior a la migración Sprint 4; sólo datos sintéticos, herramientas locales y loopback. No se usaron servicios externos ni despliegue. Esta verificación no incluyó participantes humanos.

### Comandos y resultados

| Comando (desde) | Resultado |
|---|---|
| `npm test` (`backend/`) | PASS: 5/5 pruebas; catálogo, contenido allowlisted, rutas/métodos rechazados y fallo de lectura sin revelar ruta física. |
| `npm test` (`frontend/`) | PASS: 10/10 pruebas; contrato y errores de API, CSV/JSONL, IDs, límites, CH01 y análisis de referencia. |
| `npm run build` (`frontend/`) | PASS: build de Vite completado. |
| `python SKILL\scripts\audit_repo.py .` | PASS: estructura canónica, 324 eventos, IDs únicos, paridad de formatos, 6 alertas de referencia, resumen y seis vistas. |
| `python python\scripts\audit_repo.py .` | PASS: mismos controles de estructura y datos. |
| `python python\laboratorio\analizador.py` | PASS: 324 eventos y 6 alertas; nota de que alertas no equivalen a incidentes. |
| `python python\laboratorio\graficos.py` | PASS: gráficos generados localmente. |
| `python python\laboratorio\reporte.py` | PASS: reporte generado localmente. |

Los cinco artefactos generados (`alertas.csv`, `resumen.json`, dos PNG y `reporte.html`) coinciden byte a byte con sus copias publicadas en `frontend/public/graficos/` (SHA-256).

### Datos y API

- `GET http://127.0.0.1:3001/fuentes` devolvió sólo `eventos-csv` y `eventos-jsonl`, con sus formatos y URLs locales.
- Cada endpoint de contenido se pidió por separado: ambos respondieron HTTP 200; CSV `text/csv`, JSONL `application/x-ndjson`. Cada fuente produjo 324 eventos e IDs únicos. La auditoría y pruebas del frontend confirman paridad normalizada; son codificaciones alternativas y no se suman.
- En el navegador, Vite sirvió la UI en `http://127.0.0.1:5173/`; las solicitudes de catálogo y contenido observadas usaron ese mismo origen y el proxy local a `127.0.0.1:3001`.
- Controles observados: fuente desconocida HTTP 404; POST HTTP 405; catálogo sin API mostró error visible, selector deshabilitado y Hardening cerrado. Con catálogo disponible pero lectura simulada fallida HTTP 500, la UI mostró el error, no marcó datos cargados y mantuvo Hardening deshabilitado. Las pruebas backend verifican el fallo de lectura sin ruta física.

### Comprobación funcional del UI

Comprobación automatizada mediante navegador Brave conectado, no evaluación de una persona. Viewport inicial 1440×900. Se cargaron CSV y JSONL en acciones separadas; cada una mostró 324 eventos, 7 señales, 6 casos correlacionados y 1 revisión prioritaria. Se navegaron las seis vistas: Alertas, Frecuencia, Hardening, Pruebas, Límites y Gráficos y reporte.

- Antes de cargar datos, el control Hardening estuvo deshabilitado, mostró la explicación del gate y el contenido de la vista no estaba montado. Después de una carga válida se observaron tres tarjetas marcadas “Propuesta”, con evidencia, responsable, impacto, validación y reversión; el score se identifica como didáctico y no CVSS.
- La vista Pruebas mostró 5/5 casos correctos. Límites indicó datos sintéticos, ausencia de conexión a infraestructura real y que una señal no confirma incidente.
- En Alertas se abrió el caso de fallos repetidos: E0301–E0305 y el acceso posterior E0308, junto con contexto de R02 e información de configuración. También se abrió E0324: volumen de 85 MB y discrepancia frente a R01, correlacionados con CH01, cuyo alcance no autoriza envío externo. Ambos casos incluyen disposición cautelosa y advertencia de revisión humana. Las dos señales de E0324 corresponden a un mismo evento, no a dos incidentes.
- El reporte respondió HTTP 200; los dos PNG cargaron al mostrarlos (1035×615). La página mantuvo el viewport móvil de 390 px sin desbordamiento horizontal en la comprobación realizada.

### Matriz de aceptación

| Criterio | Estado | Evidencia |
|---|---|---|
| Dos alertas justificadas y una corroborada | `pass` | E0301–E0305/E0308 con contexto R02; E0324 correlacionado con CH01 y la discrepancia de R01. |
| Tres mejoras priorizadas | `pass` | Tres propuestas visibles con puntaje/orden, evidencia, rol, impacto, validación y reversión. |
| Prueba documentada | `pass` | Umbrales y CH01 registrados arriba; suites frontend/backend y panel UI ejecutados. |
| Límite explícito | `pass` | Datos sintéticos, no conexión real, revisión humana; señal y score no son confirmación/CVSS. |
| Selector, carga y paridad | `pass` | CSV y JSONL cargados por separado; 324 eventos, IDs únicos y mismas métricas/casos. |
| Gate, errores y seis vistas | `pass` | Gate antes/después de carga; catálogo/lectura fallidos conservan estado seguro; navegación y contenido comprobados. |
| Prueba autónoma con persona nueva | `not tested` | La automatización de navegador no mide comprensión sin ayuda ni confusión de una persona. |
| Contraste y lectura percibida | `not tested` | Se observó el render en 1440×900 y ausencia de desbordamiento a 390 px; no se hizo medición de contraste ni evaluación humana. |

Caso documentado de umbral: con `fallos=5`, `vent=10` y cinco fallos del mismo par origen/destino en los minutos 0–4, se esperaba una señal de fallos repetidos; la prueba automatizada observó una señal (PASS). Cuatro fallos no generan señal y la ventana que llega exactamente a 10 minutos sí se incluye. Para CH01, tres accesos sintéticos exitosos entre 02:00–02:02 desde el origen autorizado se comparan con el cambio 02:00–02:30; el resultado esperado y observado es cierre justificado con CH01 para los tres eventos (PASS).

### Estado y pendientes

Los cuatro mínimos del reto tienen evidencia local: dos casos explicados (uno corroborado con fuentes de contexto), tres mejoras priorizadas y propuestas, pruebas registradas y límites explícitos. Veredicto: **listo para evaluación humana**, no “validado con evaluadores”.

Pendiente: una persona que no conozca el proyecto debe completar el protocolo de primer uso sin guía; por ello, comprensión autónoma, confusión, preferencias visuales y contraste no se declaran comprobados. No hay una suite automatizada Python independiente en este checkout; se ejecutaron el analizador, generadores y auditorías disponibles. No se encontraron defectos funcionales que requirieran cambios de código en este sprint. El procesamiento y la evidencia siguen siendo sintéticos y no confirman incidentes reales.
