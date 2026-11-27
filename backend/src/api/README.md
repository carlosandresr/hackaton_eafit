# api/
**Responsabilidad futura:** exponer los casos de uso de `application/` por HTTP y traducir petición/respuesta a los contratos de `contracts/`.

- Solo validación de forma (tipos, campos requeridos), no reglas de detección.
- Respuestas siempre en el formato de `contracts/`.
- Hoy: únicamente `plantilla-endpoint-eventos.template.yaml`, que **no** se ejecuta.
- Prohibido: servidor, rutas reales, autenticación real, llamadas a hosts o IP.
