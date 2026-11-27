# Arquitectura objetivo — MVP Kenworth

Estado: aprobado para Sprint 1.

## Objetivo

Separar las responsabilidades de interfaz, API, herramientas Python y datos sintéticos. La separación permite introducir React/Vite o un backend sin mezclar su código con el laboratorio actual.

## Mapa de carpetas

```text
kenworth-mvp-lab/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── features/
│   │   │   ├── alerts/
│   │   │   ├── frequency/
│   │   │   ├── hardening/
│   │   │   ├── tests/
│   │   │   └── limitations/
│   │   ├── shared/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   ├── contracts/
│   │   │   └── utils/
│   │   └── styles/
│   └── README.md
├── backend/
│   ├── src/
│   │   ├── api/
│   │   ├── application/
│   │   ├── domain/
│   │   ├── infrastructure/
│   │   └── contracts/
│   ├── tests/
│   └── README.md
├── python/
│   ├── laboratorio/
│   ├── scripts/
│   ├── validation/
│   ├── tests/
│   └── README.md
├── shared/
│   ├── contracts/
│   └── schemas/
├── data/
│   └── synthetic/
│       └── Kenworth_Recursos_de_Prueba/
├── docs/
│   └── architecture.md
├── MVP_Kenworth.html
└── hackaton_eafit/
```

## Responsabilidades

### `frontend/`

Contiene los módulos del frontend actual y, cuando se autorice, React/Vite. El `MVP_Kenworth.html` de la raíz actúa como entrada legacy y carga CSS y JavaScript desde `frontend/src/`. Puede consumir datos locales y debe evitar cualquier llamada a servicios reales.

### `backend/`

Reservado para una futura API. Esta carpeta no contiene datos sintéticos ni recursos del laboratorio. Solo se implementará si una necesidad demostrable exige persistencia o procesamiento centralizado.

### `python/`

Contiene el analizador, la auditoría automatizada, las pruebas y las herramientas de validación de datos.

### `shared/`

Contendrá contratos y esquemas reutilizables entre frontend, backend y Python.

### `data/synthetic/`

La ubicación objetivo de los recursos sintéticos. No debe duplicarse dentro de frontend ni backend.

### `MVP_Kenworth.html` y `hackaton_eafit/`

El HTML de la raíz es el punto de entrada local. `hackaton_eafit/` conserva el paquete sintético, incluyendo el CSV y JSONL equivalentes en `Kenworth_Recursos_de_Prueba/02_Datos/`.

El adaptador admite cargar un solo archivo por vez. Normaliza ambos formatos al mismo contrato de evento y rechaza registros inválidos o IDs duplicados.

## Estrategia de migración

1. Conservar `MVP_Kenworth.html` sin cambios funcionales.
2. Extraer primero CSS y módulos JavaScript.
3. Separar el motor de alertas de la interfaz.
4. Crear una fuente única de datos sintéticos.
5. Migrar el frontend a React/Vite únicamente después de estabilidad.
6. Implementar backend solo si el MVP demuestra una necesidad medible.

## Dependencias permitidas

```text
frontend -> shared/contracts
backend  -> shared/contracts
python   -> shared/contracts
backend  -> data/synthetic
python   -> data/synthetic
frontend -> data/synthetic o selección local de archivo
```

## Reglas

- No mezclar datos sintéticos con lógica de producción.
- No conectar con dispositivos, direcciones IP reales o sistemas externos.
- No sumar CSV y JSONL como conjuntos diferentes.
- Mantener el puntaje didáctico como concepto separado de CVSS.
- Mantener el procesamiento offline disponible.
- Hacer cambios pequeños y reversibles.

## Criterios de aceptación del Sprint 1

| Criterio | Estado |
|---|---|
| Carpetas padre frontend, backend y Python definidas | Cumplido |
| Backend creado sin datos sintéticos | Cumplido |
| Python separado del frontend | Cumplido |
| Contratos compartidos previstos | Cumplido |
| Datos sintéticos aislados | Cumplido |
| Compatibilidad con el MVP actual preservada | Cumplido |
| Preparación para React/Vite sin reconstrucción obligatoria | Cumplido |
| Sin backend, framework o dependencia externa activa | Cumplido |
| Arquitectura documentada | Cumplido |
