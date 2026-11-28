# Python

Contiene el analizador local, el generador de gráficos y reporte, el script de auditoría y el analizador anterior preservado.

Las herramientas leen `data/synthetic/kenworth/` y escriben en `outputs/kenworth/`. El analizador y el reporte usan la biblioteca estándar; generar gráficos requiere `matplotlib`. No modifican el frontend ni conectan recursos externos.

Ejecuta desde la raíz del repositorio:

```powershell
python python\laboratorio\analizador.py
python python\laboratorio\graficos.py
python python\laboratorio\reporte.py
python python\scripts\audit_repo.py .
```
