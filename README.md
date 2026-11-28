# MVP Ciberseguridad Kenworth

Tablero local de evaluación con datos sintéticos. La aplicación activa usa React y Vite; no es un producto de producción y no representa la infraestructura real de Kenworth.

## Inicio rápido

Desde la raíz, en PowerShell:

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Abre la dirección local indicada por Vite. Para verificar el frontend:

```powershell
npm test
npm run build
```

El frontend activo es `frontend/index.html`. La API local ya está implementada; iníciala desde `backend/` en otra terminal:

```powershell
Set-Location ..\backend
npm start
```

## Datos actuales

La fuente canónica está en:

```text
data/synthetic/kenworth/
```

Los archivos de eventos están en `events/`:

- `eventos_normalizados.csv`
- `eventos_normalizados.jsonl`

El inventario, hallazgos y cambios autorizados están en `reference-data/`; las configuraciones en `configurations/` y las referencias de validación en `validation/`. Las guías y plantillas están en `docs/lab/`.

CSV y JSONL contienen el mismo conjunto de eventos. Selecciona solo uno; nunca combines ni sumes sus filas.

## Organización y alcance

El catálogo local ofrece `eventos-csv` y `eventos-jsonl`; el servidor solo sirve la opción seleccionada desde la allowlist y escucha en `127.0.0.1:3001`. Las salidas de herramientas Python se escriben en `outputs/kenworth/`. La vista de reporte de frontend mantiene sus artefactos estáticos en `frontend/public/graficos/`.

Todo el procesamiento y los datos del MVP son locales. Los resultados son didácticos y requieren revisión humana. No existe un `MVP_Kenworth.html` en este checkout ni se crea una página legacy ficticia.
