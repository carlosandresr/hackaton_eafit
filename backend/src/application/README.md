# application/
**Responsabilidad futura:** casos de uso. Cada uno hace una sola cosa y orquesta `domain/` + puertos de `infrastructure/`.

Casos de uso previstos (sin implementar):
1. `ListarFuentes` — devuelve el catálogo para la lista desplegable.
2. `CargarEventos(fuente_id)` — obtiene eventos de **una** fuente.
3. `EvaluarEventos(eventos, parametros)` — aplica reglas del dominio y devuelve alertas.
4. `ObtenerEvidencia(alerta_id)` — arma la evidencia con IDs de evento y fuentes cruzadas.

Prohibido: HTTP, lectura directa de archivos, reglas de detección propias.
