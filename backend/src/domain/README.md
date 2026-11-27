# domain/
**Responsabilidad futura:** lógica pura y sin dependencias. Hoy esta lógica vive en `frontend/src/features/alerts/` y en el analizador Python.

Conceptos: Evento, Alerta (señal), Evidencia, Parámetros didácticos, Cambio autorizado, Activo.
Reglas didácticas: fallos repetidos en ventana, acceso fuera de horario, volumen por revisar, bloqueos repetidos, inconsistencia R01.
Puntaje: impacto × exposición, **no CVSS**.

Principios: una alerta no confirma un incidente; un cambio autorizado (p. ej. CH01) puede disparar señal fuera de horario y se cierra por revisión manual; fechas = hora local de Colombia, sin reinterpretar como UTC.
Prohibido: archivos, red, frameworks, datos.
