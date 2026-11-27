# infrastructure/
**Responsabilidad futura:** adaptadores que leen del disco local y entregan objetos conformes a `contracts/`.

Adaptadores previstos (sin implementar):
- Lector CSV y lector JSONL de eventos (alternativas del mismo conjunto).
- Catálogo de fuentes: apunta por ruta a los archivos existentes; **no copia datos**.
- Lectores de `inventario_activos.csv`, `cambios_autorizados.csv`, `politicas_firewall_prueba.csv` y `parametros_alertas.json`.

Reglas: solo lectura, solo archivos locales de `Kenworth_Recursos_de_Prueba/`, sin red, sin credenciales reales, sin duplicar datos.
