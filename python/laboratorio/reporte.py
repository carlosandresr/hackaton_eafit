"""Generador de reporte HTML estático para el MVP Kenworth.

Une alertas con evidencia, score didáctico (no CVSS), límites explícitos y
las tres mejoras de hardening priorizadas (propuestas, no aplicadas).
Incluye los gráficos PNG del Sprint 2. No usa red ni dependencias externas.

Uso desde python/:
    python laboratorio/reporte.py
    python laboratorio/reporte.py <directorio-salidas> <reporte-salida.html>
"""
from __future__ import annotations

import csv
import html
import json
import sys
from pathlib import Path

HARDENING = [
    {
        "id": "H1",
        "titulo": "Ajustar horario de acceso y revisar accesos exitosos fuera de ventana",
        "evidencia": "3 alertas tipo 'Fuera de horario' (acceso exitoso fuera de horario de prueba).",
        "razon_rank": "Mayor volumen de alertas (3 de 6); permite validar si son accesos legítimos fuera de prueba o requieren cambio de política.",
        "propuesto": "Restringir accesos exitosos a ventana 07:00-19:00 hora local Colombia; revisar CH01 antes de bloquear.",
        "rol_owner": "Administrador de sistemas / Seguridad.",
        "impacto_operativo": "Bajo-Medio; posible rechazo de accesos legítimos si no se actualiza CH01.",
        "validacion": "Comparar alertas 'Fuera de horario' antes y después del ajuste; confirmar con lista de cambios autorizados.",
        "rollback": "Restaurar horario anterior y reagendar accesos fuera de ventana con cambio autorizado.",
    },
    {
        "id": "H2",
        "titulo": "Investigar eventos de volumen para revisión (umbral 50 MB)",
        "evidencia": "1 alerta tipo 'Volumen para revisión': bytes >= umbral de revisión configurado.",
        "razon_rank": "Volumen elevado puede indicar transferencia no intencionada; requiere revisión de destino y acción.",
        "propuesto": "Revisar registro del evento vinculado, confirmar origen/destino y acción; descartar transferencia autorizada.",
        "rol_owner": "Analista de operaciones de seguridad.",
        "impacto_operativo": "Bajo; revisión puntual de un evento.",
        "validacion": "Verificar que el evento de volumen tenga acción 'allow' y destino esperado; documentar hallazgo.",
        "rollback": "No se aplica cambio de configuración; solo archivo de evidencia del análisis.",
    },
    {
        "id": "H3",
        "titulo": "Corregir inconsistencia de registro R01",
        "evidencia": "1 alerta tipo 'Inconsistencia de registro': regla R01 sin coincidencia en destino/servicio/acción esperados.",
        "razon_rank": "Dato de configuración inconsistente puede ocultar eventos reales si se usa para correlación.",
        "propuesto": "Validar que R01 apunte a destino 10.60.10.10:puerto 443:acción allow; actualizar descripción simplificada si el dispositivo cambió.",
        "rol_owner": "Equipo de red / Administrador de firewall.",
        "impacto_operativo": "Bajo; cambio de descripción/documentación, no de dispositivo real.",
        "validacion": "Reejecutar analizador y confirmar que la alerta R01 desaparece tras corrección del registro.",
        "rollback": "Volver a la descripción original de R01 y reejecutar para comparar.",
    },
]


def _esc(text):
    return html.escape(str(text), quote=True)


def generar(salidas_dir: Path, salida_html: Path):
    resumen_path = salidas_dir / "resumen.json"
    alertas_path = salidas_dir / "alertas.csv"

    resumen = {}
    if resumen_path.is_file():
        resumen = json.loads(resumen_path.read_text(encoding="utf-8"))

    alertas = []
    if alertas_path.is_file():
        with alertas_path.open("r", encoding="utf-8-sig", newline="") as f:
            alertas = list(csv.DictReader(f))

    # Filas de alertas para el reporte.
    filas_alertas = ""
    for a in alertas:
        filas_alertas += (
            f"<tr>"
            f"<td>{_esc(a.get('alerta_id',''))}</td>"
            f"<td>{_esc(a.get('evento_id',''))}</td>"
            f"<td>{_esc(a.get('fecha_hora',''))}</td>"
            f"<td>{_esc(a.get('tipo',''))}</td>"
            f"<td>{_esc(a.get('motivo',''))}</td>"
            f"<td>{_esc(a.get('disposicion',''))}</td>"
            f"</tr>"
        )

    filas_hardening = ""
    for h in HARDENING:
        filas_hardening += (
            f"<tr>"
            f"<td><strong>{_esc(h['id'])}</strong></td>"
            f"<td>{_esc(h['titulo'])}</td>"
            f"<td>{_esc(h['evidencia'])}</td>"
            f"<td>{_esc(h['razon_rank'])}</td>"
            f"<td>{_esc(h['propuesto'])}</td>"
            f"<td>{_esc(h['rol_owner'])}</td>"
            f"<td>{_esc(h['impacto_operativo'])}</td>"
            f"<td>{_esc(h['validacion'])}</td>"
            f"<td>{_esc(h['rollback'])}</td>"
            f"<td style='font-style:italic;color:#777'>Propuesto, no aplicado</td>"
            f"</tr>"
        )

    por_tipo = resumen.get("por_tipo", {})
    por_tipo_html = "".join(
        f"<li>{_esc(k)}: {_esc(v)}</li>" for k, v in sorted(por_tipo.items(), key=lambda x: x[1], reverse=True)
    )

    html_content = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Reporte MVP Kenworth — Análisis de seguridad (sintético)</title>
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<style>
body{{font-family:"Segoe UI",sans-serif;margin:32px;color:#222;font-size:20px;line-height:1.7;max-width:1200px;margin-left:auto;margin-right:auto;}}
h1{{color:#1a3a5c;font-size:34px;margin-bottom:12px;}}
h2{{color:#1a3a5c;font-size:26px;margin-top:28px;margin-bottom:10px;}}
h3{{color:#2a4a6c;font-size:22px;margin-top:20px;}}
p,li{{font-size:20px;line-height:1.7;}}
table{{border-collapse:collapse;width:100%;margin-top:16px;font-size:18px;}}
th,td{{border:1px solid #ccc;padding:10px 12px;text-align:left;vertical-align:top;}}
th{{background:#eef3f7;font-size:18px;}}
.alert-badge{{display:inline-block;padding:4px 8px;border-radius:8px;font-size:16px;color:#fff;}}
.badge-fuera{{background:#e4572e;}}.badge-volumen{{background:#2e86ab;}}.badge-inconsistencia{{background:#7c3f58;}}.badge-fallos{{background:#c0392b;}}
.warn{{background:#fdf3e3;border:1px solid #e3c28a;padding:16px;border-radius:8px;margin:20px 0;font-size:18px;}}
.ok{{background:#e7f4ea;border:1px solid #b7dfc6;padding:16px;border-radius:8px;margin:20px 0;font-size:18px;}}
.intro{{background:#f0f6fa;border:1px solid #c8d9e6;padding:18px;border-radius:8px;margin:20px 0;font-size:19px;}}
.graph-grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:24px;margin:24px 0;}}
.graph-card{{border:1px solid #ccc;padding:16px;border-radius:8px;background:#fafafa;text-align:center;}}
.graph-card img{{width:100%;height:auto;border-radius:6px;max-height:420px;object-fit:contain;}}
.graph-card figcaption{{font-size:16px;color:#555;margin-top:10px;}}
.section-intro{{color:#444;font-size:19px;margin:8px 0 16px;}}
</style>
</head>
<body>

<h1>Reporte expositivo — MVP Ciberseguridad Kenworth</h1>

<div class="intro">
<strong>Introducción:</strong> Este reporte presenta de forma visual y ordenada los resultados del análisis de eventos sintéticos del laboratorio.
Incluye un resumen ejecutivo, gráficos por tipo y por hora, la lista de alertas con evidencia rastreable a evento_id,
un plan de hardening con mejoras propuestas (no aplicadas) y los límites explícitos del MVP.
Los datos son sintéticos y las alertas son señales, no incidentes confirmados.
</div>

<div class="warn">
<strong>AVISO DE DATOS SINTÉTICOS:</strong> Todos los eventos, alertas, direcciones IP, usuarios, políticas y configuraciones de este reporte son sintéticos.
No representan la infraestructura, registros, políticas ni vulnerabilidades reales de Kenworth. Las alertas son señales de monitoreo, no incidentes confirmados.
La puntuación utilizada es didáctica y <strong>no es CVSS</strong>. La cantidad de alertas no equivale a incidentes.
</div>

<h2>1. Resumen ejecutivo</h2>
<p class="section-intro">Vista rápida de los resultados del análisis. Los gráficos siguientes amplían cada ítem para facilitar la lectura en presentación.</p>
<ul>
<li><strong>Eventos analizados:</strong> {_esc(resumen.get('eventos', 'N/A'))}</li>
<li><strong>Alertas generadas:</strong> {_esc(resumen.get('alertas', 'N/A'))}</li>
<li><strong>Fuente analizada:</strong> eventos_normalizados.csv (archivo normalizado del laboratorio; CSV y JSONL son codificaciones equivalentes seleccionables en el selector).</li>
<li><strong>Nota:</strong> {_esc(resumen.get('nota',''))}</li>
</ul>
<p class="section-intro">Distribución por tipo de alerta:</p>
<ul>{por_tipo_html}</ul>

<h2>2. Gráficos del análisis</h2>
<p class="section-intro">Cada gráfico se presenta en un tamaño adecuado para exposición. El primero resume las alertas por tipo y el segundo muestra su distribución por hora (hora local Colombia).</p>
<div class="graph-grid">
  <figure class="graph-card">
    <img src="grafico_alertas_por_tipo.png" alt="Alertas por tipo">
    <figcaption>Figura 1: Cantidad de alertas por tipo (score didáctico, no son incidentes).</figcaption>
  </figure>
  <figure class="graph-card">
    <img src="grafico_alertas_por_hora.png" alt="Alertas por hora">
    <figcaption>Figura 2: Cantidad de alertas por hora del día (hora local Colombia).</figcaption>
  </figure>
</div>

<h2>3. Alertas con evidencia (rastreables a evento_id)</h2>
<p class="section-intro">Cada alerta referencia su evento_id de origen y su disposición. Ninguna confirma un incidente por sí sola; requiere revisión humana.</p>
<table>
<thead><tr><th>Alerta</th><th>Evento ID</th><th>Fecha/Hora</th><th>Tipo</th><th>Motivo</th><th>Disposición</th></tr></thead>
<tbody>{filas_alertas}</tbody>
</table>

<h2>4. Plan de hardening — propuestas (NO aplicadas)</h2>
<p class="section-intro">Cada ítem es una propuesta de mejora con evidencia, razón de prioridad, rol, impacto, validación y reversión. Ninguna se ha aplicado al entorno real.</p>
<table>
<thead><tr>
<th>ID</th><th>Título</th><th>Evidencia</th><th>Razón de prioridad</th><th>Propuesto</th><th>Rol / Owner</th><th>Impacto operativo</th><th>Validación</th><th>Rollback</th><th>Estado</th>
</tr></thead>
<tbody>{filas_hardening}</tbody>
</table>

<h2>5. Límites explícitos</h2>
<ul>
<li>Datos sintéticos: no representan infraestructura real de Kenworth.</li>
<li>Alertas son señales, no incidentes confirmados; se requiere revisión humana.</li>
<li>Puntuación didáctica, no CVSS.</li>
<li>Cobertura de reglas limitada; no identifica todos los riesgos.</li>
<li>Procesamiento offline; sin conexión a dispositivos, IPs reales ni sistemas externos.</li>
<li>CSV y JSONL son formatos alternativos del mismo conjunto: nunca sumar sus filas.</li>
<li>Timestamps en hora local Colombia, sin sufijo UTC.</li>
</ul>

<div class="ok">
<strong>Estado del reporte:</strong> generado localmente, solo lectura, sin modificación de archivos del frontend ni conexión de red.
</div>

</body>
</html>"""
    salida_html.write_text(html_content, encoding="utf-8")
    print(f"Reporte generado: {salida_html}")


if __name__ == "__main__":
    salidas = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
        __file__
    ).resolve().parents[2] / "outputs" / "kenworth"
    salida_html = Path(sys.argv[2]) if len(sys.argv) > 2 else salidas / "reporte.html"
    generar(salidas, salida_html)