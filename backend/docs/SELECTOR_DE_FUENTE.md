# Lista desplegable de fuentes (diseño)

## Requisito
El usuario ve **una sola lista desplegable** con las dos fuentes y elige una; no busca ni arrastra archivos.

| Etiqueta | `fuente_id` | Archivo (en `02_Datos/`, sin copia) |
|---|---|---|
| Eventos normalizados (CSV) | `eventos-csv` | `eventos_normalizados.csv` |
| Eventos normalizados (JSONL) | `eventos-jsonl` | `eventos_normalizados.jsonl` |

Son **el mismo conjunto de 324 eventos**: el usuario elige una codificación y nunca se suman. El catálogo (`contracts/fuente-datos.schema.json`) guarda solo rutas.

## Estado actual del frontend
`MVP_Kenworth.html` ya acepta `.csv` y `.jsonl` (un solo archivo por carga) mediante un botón y arrastrar; el adaptador `frontend/src/services/data-adapter.js` normaliza ambos al mismo contrato. Falta la lista desplegable que evite buscar el archivo.

## Límite técnico importante
Una página abierta como `file://` **no puede leer archivos del disco por sí sola**: el navegador lo bloquea por seguridad. Cargar sin ningún gesto del usuario exige (a) incrustar los datos en el HTML (duplicación, descartado), o (b) un servidor local (sería un backend activo, descartado).

## Opciones que respetan «offline», «sin duplicar» y «sin backend»
| Opción | Experiencia | Limitación |
|---|---|---|
| **A (recomendada)** Lista desplegable + permiso de carpeta una sola vez (`showDirectoryPicker`) | Se autoriza la carpeta del repositorio una vez; luego la lista carga cualquiera de las dos fuentes sin buscarlas | Solo navegadores Chromium; un clic de permiso por sesión |
| **B (respaldo)** Lista desplegable que, al elegir, abre el selector ya filtrado a ese formato | Siempre funciona | Sigue siendo una selección manual |

## Estado
**No implementado.** Tocaría `MVP_Kenworth.html` y `frontend/src/services/`, fuera de `backend/`. Según el flujo del proyecto requiere plan, prueba previa y aprobación explícita. Pruebas propuestas: elegir CSV → 324 eventos; elegir JSONL → los mismos 324 y las mismas 6 alertas; sin permiso → mensaje claro y respaldo B.
