# MVP Ciberseguridad Kenworth

Tablero local y offline para evaluar señales y propuestas de hardening con datos sintéticos.

## Inicio rápido

1. Abra `MVP_Kenworth.html` en un navegador moderno.
2. En la pestaña **Alertas**, elija el CSV o JSONL indicado abajo (solo un archivo por carga).
3. Revise **Frecuencia**, **Plan de hardening**, **Pruebas** y **Límites**.

## Ubicación de los archivos CSV

Los datos exportables para hojas de cálculo y carga manual están en:

```text
hackaton_eafit/Kenworth_Recursos_de_Prueba/02_Datos/
```

- `eventos_normalizados.csv`: conjunto de eventos en formato CSV.
- `eventos_normalizados.jsonl`: el mismo conjunto de eventos en formato JSON Lines.
- `inventario_activos.csv`: inventario sintético de activos.
- `hallazgos_iniciales.csv`: hallazgos iniciales del laboratorio.
- `cambios_autorizados.csv`: cambios autorizados usados como contexto.

La configuración sintética adicional está en:

```text
hackaton_eafit/Kenworth_Recursos_de_Prueba/03_Configuraciones/
```

Los CSV de validación están en:

```text
hackaton_eafit/Kenworth_Recursos_de_Prueba/07_Validacion/
```

El CSV y el JSONL contienen el mismo conjunto de eventos. Cargue solo uno a la vez; no los combine ni sume sus registros.

## Exportación manual

Desde el explorador de archivos:

1. Entre a `hackaton_eafit/Kenworth_Recursos_de_Prueba/02_Datos/`.
2. Copie el CSV requerido fuera del proyecto si necesita conservar una versión de trabajo.
3. Abra el CSV en una hoja de cálculo o selecciónelo en el MVP.
4. Mantenga una copia de los datos originales sin editar para conservar trazabilidad.

Todos los datos son sintéticos y no representan la infraestructura real de Kenworth.