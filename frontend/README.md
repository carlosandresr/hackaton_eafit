# Frontend

Aplicación activa del MVP construida con React, JavaScript y Vite. Carga datasets únicamente desde el catálogo publicado por el backend local.

## Comandos

Ejecuta estos comandos desde `frontend/`:

```text
npm install
npm run dev
npm test
npm run build
```

El backend y el frontend deben ejecutarse por separado. Desde `backend/`:

```text
npm install
npm start
```

Desde `frontend/`:

```text
npm install
npm run dev
```

Vite consulta el catálogo en `/fuentes` mediante el proxy local hacia `http://127.0.0.1:3001`; no usa CORS ni rutas locales de datos.

## Estructura principal

- `index.html`: entrada de Vite.
- `src/main.jsx`: inicializa React y registra los módulos existentes.
- `src/App.jsx`: vistas, controles y carga desde el catálogo local.
- `src/styles/app.css`: tema adaptable a escritorio y móvil.
- `src/data/scenario-data.js`: contexto sintético del escenario.
- `src/services/data-adapter.js`: valida y normaliza CSV o JSONL.
- `src/features/alerts/`: detección de señales y correlación de evidencia.
- `src/features/tests/`: pruebas didácticas mostradas en la interfaz.
- `tests/`: pruebas automatizadas de regresión.

El selector consume el catálogo local de dos fuentes. CSV y JSONL son alternativas del mismo conjunto; nunca se combinan. La vista «Gráficos y reporte» muestra artefactos estáticos incluidos en `public/graficos/`; las herramientas Python generan salidas en `outputs/kenworth/`.

La barra lateral se oculta y se vuelve a mostrar con el botón de flecha junto al nombre «Laboratorio sintético»; al ocultarla, la flecha para restaurarla queda en el borde izquierdo. Las secciones «Hardening» y «Pruebas» solo aparecen después de cargar correctamente una fuente; la ejecución de pruebas también está bloqueada sin un dataset activo. El fondo geométrico usa movimiento 3D ambiental y reduce su intensidad cuando el sistema solicita movimiento reducido.
