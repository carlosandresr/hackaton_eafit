"""Generador de reporte HTML estático para el MVP Kenworth.

Une alertas con evidencia, score didactico (no CVSS), limites explicitos y
las tres mejoras de hardening priorizadas (propuestas, no aplicadas).
Incluye los graficos SVG del Sprint 2. No usa red ni dependencias externas.

Uso desde python/:
    python laboratorio/reporte.py ../hackaton_eafit/Kenworth_Recursos_de_Prueba/Salidas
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
        "validacion": "Comparar alertas 'Fuera de horario' antes y despues del ajuste; confirmar con lista de cambios autorizados.",
        "rollback": "Restaurar horario anterior y reagendar accesos fuera de ventana con cambio autorizado.",
    },
    {
        "id": "H2",
        "titulo": "Investigar eventos de volumen para revision (umbral 50 MB)",
        "evidencia": "1 alerta tipo 'Volumen para revision': bytes >= umbral de revision configurado.",
        "razon_rank": "Volumen elevado puede indicar transferencia no intencionada; requiere revision de destino y accion.",
        "propuesto": "Revisar registro del evento vinculado, confirmar origen/destino y accion; descartar transferencia autorizada.",
        "rol_owner": "Analista de operaciones de seguridad.",
        "impacto_operativo": "Bajo; revision puntual de un evento.",
        "validacion": "Verificar que el evento de volumen tenga accion 'allow' y destino esperado; documentar hallazgo.",
        "rollback": "No se aplica cambio de configuracion; solo archivo de evidencia del analisis.",
    },
    {
        "id": "H3",
        "titulo": "Corregir inconsistencia de registro R01",
        "evidencia": "1 alerta tipo 'Inconsistencia de registro': regla R01 sin coincidencia en destino/servicio/accion esperados.",
        "razon_rank": "Dato de configuracion inconsistente puede ocultar eventos reales si se usa para correlacion.",
        "propuesto": "Validar que R01 apunte a destino 10.60.10.10:puerto 443:accion allow; actualizar descripcion simplificada si el dispositivo cambió.",
        "rol_owner": "Equipo de red / Administrador de firewall.",
        "impacto_operativo": "Bajo; cambio de descripcion/documentacion, no de dispositivo real.",
        "validacion": "Reejecutar analizador y confirmar que la alerta R01 desaparece tras correccion del registro.",
        "rollback": "Volver a la descripcion original de R01 y reejecutar para comparar.",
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
<title>Reporte MVP Kenworth — Analisis de seguridad (sintetico)</title>
<style>
body{{font-family:sans-serif;margin:24px;color:#222;}}
h1,h2{{color:#1a3a5c;}}
table{{border-collapse:collapse;width:100%;margin-top:12px;}}
th,td{{border:1px solid #ccc;padding:6px 8px;font-size:12px;text-align:left;vertical-align:top;}}
th{{background:#eef3f7;}}
.alert-badge{{display:inline-block;padding:2px 6px;border-radius:8px;font-size:11px;color:#fff;}}
.badge-fuera{{background:#e4572e;}}.badge-volumen{{background:#2e86ab;}}.badge-inconsistencia{{background:#7c3f58;}}.badge-fallos{{background:#c0392b;}}
.warn{{background:#fdf3e3;border:1px solid #e3c28a;padding:12px;border-radius:6px;margin:16px 0;}}
.ok{{background:#e7f4ea;border:1px solid #b7dfc6;padding:12px;border-radius:6px;margin:16px 0;}}
.grafico{{margin:20px 0;border:1px solid #ddd;}}
.small{{font-size:11px;color:#555;}}
</style>
</head>
<body>

<h1>Reporte de analisis — MVP Ciberseguridad Kenworth</h1>

<div class="warn">
<strong>AVISO DE DATOS SINTETICOS:</strong> Todos los eventos, alertas, direcciones IP, usuarios, politicas y configuraciones de este reporte son sinteticos.
No representan la infraestructura, registros, politicas ni vulnerabilidades reales de Kenworth. Las alertas son senales de monitoreo, no incidentes confirmados.
La puntuacion utilizada es didactica y <strong>no es CVSS</strong>. La cantidad de alertas no equivale a incidentes.
</div>

<h2>1. Resumen ejecutivo</h2>
<ul>
<li><strong>Eventos analizados:</strong> {_esc(resumen.get('eventos', 'N/A'))}</li>
<li><strong>Alertas generadas:</strong> {_esc(resumen.get('alertas', 'N/A'))}</li>
<li><strong>Fuente:</strong> archivo de eventos del laboratorio (CSV/JSONL, formatos alternativos del mismo conjunto).</li>
<li><strong>Nota:</strong> {_esc(resumen.get('nota',''))}</li>
</ul>
<p class="small">Distribucion por tipo de alerta:</p>
<ul>{por_tipo_html}</ul>

<h2>2. Graficas (Sprint 2 — sin conexion de red)</h2>
<div class="grafico">
<img src="grafico_alertas_por_tipo.png" alt="Alertas por tipo" style="max-width:100%;height:auto;">
<p class="small">Figura 1: Cantidad de alertas por tipo (score didactico, no son incidentes).</p>
</div>
<div class="grafico">
<img src="grafico_alertas_por_hora.png" alt="Alertas por hora" style="max-width:100%;height:auto;">
<p class="small">Figura 2: Cantidad de alertas por hora del dia (hora local Colombia).</p>
</div>

<h2>3. Alertas con evidencia (rastreables a evento_id)</h2>
<p class="small">Cada alerta referencia su evento_id de origen y su disposicion. Ninguna confirma un incidente por si sola.</p>
<table>
<thead><tr><th>Alerta</th><th>Evento ID</th><th>Fecha/Hora</th><th>Tipo</th><th>Motivo</th><th>Disposicion</th></tr></thead>
<tbody>{filas_alertas}</tbody>
</table>

<h2>4. Plan de hardening — propuestas (NO aplicadas)</h2>
<p class="small">Cada item es una propuesta de mejora con evidencia, razon de prioridad, rol, impacto, validacion y reversión. Ninguna se ha aplicado al entorno real.</p>
<table>
<thead><tr>
<th>ID</th><th>Titulo</th><th>Evidencia</th><th>Razon de prioridad</th><th>Propuesto</th><th>Rol / Owner</th><th>Impacto operativo</th><th>Validacion</th><th>Rollback</th><th>Estado</th>
</tr></thead>
<tbody>{filas_hardening}</tbody>
</table>

<h2>5. Limites explicitos</h2>
<ul>
<li>Datos sinteticos: no representan infraestructura real de Kenworth.</li>
<li>Alertas son senales, no incidentes confirmados; se requiere revision humana.</li>
<li>Puntuacion didactica, no CVSS.</li>
<li>Cobertura de reglas limitada; no identifica todos los riesgos.</li>
<li>Procesamiento offline; sin conexion a dispositivos, IPs reales ni sistemas externos.</li>
<li>CSV y JSONL son formatos alternativos del mismo conjunto: nunca sumar sus filas.</li>
<li>Timestamps en hora local Colombia, sin sufijo UTC.</li>
</ul>

<div class="ok">
<strong>Estado del reporte:</strong> generado localmente, solo lectura, sin modificacion de archivos del frontend ni conexion de red.
</div>

</body>
</html>"""
    salida_html.write_text(html_content, encoding="utf-8")
    print(f"Reporte generado: {salida_html}")


if __name__ == "__main__":
    salidas = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
        __file__
    ).resolve().parents[2] / "hackaton_eafit" / "Kenworth_Recursos_de_Prueba" / "Salidas"
    salida_html = Path(sys.argv[2]) if len(sys.argv) > 2 else salidas / "reporte.html"
    generar(salidas, salida_html)
