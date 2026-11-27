# Datos sintéticos — ubicación objetivo

`data/synthetic/` es la ubicacion destino de los recursos sintéticos del MVP Kenworth
según `docs/architecture.md`. Actualmente está vacía: es el punto de migración y no
debe duplicar datos dentro de `frontend/` ni `backend/`.

## Cómo leer los archivos bajo data/synthetic/

Hasta que se complete la migración, el conjunto sintético canonical de lectura está en:

```
hackaton_eafit/Kenworth_Recursos_de_Prueba/02_Datos/
```

Los scripts migrados en `python/` resuelven por defecto la ruta legacy
`hackaton_eafit/Kenworth_Recursos_de_Prueba/` y admiten una raíz alternativa como
argumento, por lo que funcionan sin mover nada:

```sh
# Desde python/
python laboratorio/analizador.py
python scripts/audit_repo.py
```

Cuando los recursos se muevan a `data/synthetic/`, actualizar la ruta predeterminada
en `python/laboratorio/analizador.py` (`DEFAULT_ROOT`) y en
`python/scripts/audit_repo.py` (`LAB`).

## Reglas de los datos

- `eventos_normalizados.csv` y `eventos_normalizados.jsonl` son formatos alternativos
  del MISMO conjunto (324 eventos, IDs únicos). Nunca cargar ambos ni sumar sus filas.
- Los CSV usan UTF-8 y coma como separador; se pueden importar a una hoja de cálculo.
- Los timestamps son hora local de Colombia, sin sufijo UTC: no reinterpretar como UTC.
- Todo el contenido es sintético; no representa la infraestructura real de Kenworth.
