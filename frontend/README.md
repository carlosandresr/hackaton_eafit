# Frontend

Carpeta objetivo para todo el código de interfaz del MVP.

La migración puede comenzar con el HTML, CSS y JavaScript existentes y puede evolucionar a React/Vite sin introducir un backend obligatorio.

## CSS compartido del Sprint 2

`src/styles/styles.css` contiene los estilos extraídos del `MVP_Kenworth.html` actual.

El HTML raíz carga ese CSS junto con:

- `src/services/data-adapter.js`: valida y normaliza CSV o JSONL.
- `src/features/alerts/alert-engine.js`: detecta señales y agrupa casos.
- `src/features/alerts/evidence-engine.js`: correlaciona evidencia con las fuentes sintéticas existentes.

El frontend solo acepta un archivo por carga. Los formatos CSV y JSONL contienen el mismo conjunto de eventos, por lo que nunca deben combinarse.

Las pruebas de regresión sin dependencias externas se ejecutan desde la raíz:

```text
node --test frontend/tests/sprint3.test.js
```

No debe contener datos sintéticos duplicados ni herramientas Python.
