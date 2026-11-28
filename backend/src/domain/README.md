# domain/

**Fuera del primer API.** La detección, correlación y puntuación continúan en `frontend/src/features/alerts/`; no se duplican en backend durante la historia del selector.

Una migración futura de reglas requerirá una historia y autorización separadas, junto con pruebas de equivalencia. Las señales no confirman incidentes; el puntaje impacto × exposición es didáctico, no CVSS; timestamps conservan hora local de Colombia.
