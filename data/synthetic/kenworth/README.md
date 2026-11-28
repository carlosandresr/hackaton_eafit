# Kenworth | Datos sintéticos de prueba
EstudIA Capa 2 - Ciberseguridad básico - 20 de noviembre de 2026.

Este paquete apoya el reto de monitoreo, evaluación de vulnerabilidades y hardening mientras llegan insumos de la empresa. No representa su infraestructura, registros, políticas o vulnerabilidades reales.

## Empezar
1. Leer `docs/lab/guides/Guia_estudiante_Kenworth.pdf`.
2. Revisar contexto y topología en `docs/lab/context/`; el inventario está en `reference-data/`.
3. Abrir eventos y contrastarlos con configuraciones y cambios autorizados.
4. Elegir un MVP y usar las plantillas.
5. Opcional: desde la raíz, ejecutar `python python/laboratorio/analizador.py` con Python 3.10+. No instala paquetes ni usa internet. En Windows pueden usar `py` si está disponible.
6. Probar con otro equipo. Las orientaciones para facilitadores no forman parte de este checkout.

## Contenido
324 eventos, inventario, hallazgos iniciales, cambios, políticas y configuraciones normalizadas; guía PDF y editable; plantillas; analizador local; casos controlados y referencias. Los archivos CSV usan UTF-8 y coma, y se pueden importar a una hoja de cálculo. No se requiere software de pago.

Los registros de prueba están presentes en CSV y JSONL como formatos alternativos del MISMO conjunto: no unir ambos como eventos adicionales. Las configuraciones son descriptivas, no importables a dispositivos.

El analizador escribe resultados en `outputs/kenworth/`. Es una ayuda incompleta para aprender: no identifica todos los riesgos ni confirma incidentes. Las conclusiones requieren revisión humana y validación de supuestos con la empresa.
