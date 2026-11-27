"""Analizador de laboratorio offline para el MVP Kenworth.

Solo lee archivos locales y genera salidas de prueba bajo Salidas/.
No usa dependencias externas ni realiza conexiones de red.

Por defecto lee del paquete legado
    hackaton_eafit/Kenworth_Recursos_de_Prueba/
(se preserva la ruta legacy durante la migracion) y admite una raiz
alternativa como primer argumento.

Uso desde python/:
    python laboratorio/analizador.py
    python laboratorio/analizador.py ../hackaton_eafit/Kenworth_Recursos_de_Prueba
"""
from __future__ import annotations

import csv
import json
import sys
from collections import defaultdict, deque
from datetime import datetime, timedelta
from pathlib import Path

# Ruta legacy del laboratorio (se preserva durante la migracion).
DEFAULT_ROOT = Path(__file__).resolve().parents[2] / "hackaton_eafit" / "Kenworth_Recursos_de_Prueba"


def detectar(events, cfg):
    out = []
    windows = defaultdict(deque)
    triggered = {}

    def alert(e, t, reason):
        out.append({
            "alerta_id": f"AL{len(out)+1:03}",
            "evento_id": e["evento_id"],
            "fecha_hora": e["fecha_hora"],
            "tipo": t,
            "motivo": reason,
            "disposicion": "Revisar contexto; no confirma incidente",
        })

    for e in sorted(events, key=lambda x: (x["fecha_hora"], x["evento_id"])):
        dt = datetime.fromisoformat(e["fecha_hora"])
        key = (e["origen_ip"], e["destino_ip"], e["usuario_prueba"])
        if e["tipo"] == "autenticacion" and e["resultado"] == "fallo":
            q = windows[key]
            q.append(dt)
            while q and dt - q[0] > timedelta(minutes=cfg["ventana_minutos"]):
                q.popleft()
            if len(q) >= cfg["fallos_umbral"] and (
                key not in triggered or dt - triggered[key] > timedelta(minutes=cfg["ventana_minutos"])
            ):
                alert(e, "Fallos repetidos", f"{len(q)} fallos en ventana movil; origen, destino y usuario coincidentes")
                triggered[key] = dt
        if e["tipo"] == "autenticacion" and e["resultado"] == "exito" and not cfg["hora_inicio"] <= dt.hour < cfg["hora_fin"]:
            alert(e, "Fuera de horario", "Acceso exitoso fuera de horario de prueba; revisar cambios autorizados")
        if int(e["bytes"]) >= cfg["volumen_revision_bytes"]:
            alert(e, "Volumen para revision", "Volumen supera el umbral de prueba; no confirma extraccion de informacion")
        if e["regla_id"] == "R01" and not (
            e["destino_ip"] == "10.60.10.10" and int(e["puerto_destino"]) == 443 and e["accion"] == "allow"
        ):
            alert(e, "Inconsistencia de registro", "Destino, servicio o accion no coinciden con la descripcion simplificada de R01")
    return out


def run(root):
    root = Path(root)
    with (root / "02_Datos/eventos_normalizados.csv").open(encoding="utf-8-sig", newline="") as f:
        events = list(csv.DictReader(f))
    cfg = json.loads((root / "03_Configuraciones/parametros_alertas.json").read_text(encoding="utf-8"))
    alerts = detectar(events, cfg)
    dest = root / "Salidas"
    dest.mkdir(exist_ok=True)
    fields = ["alerta_id", "evento_id", "fecha_hora", "tipo", "motivo", "disposicion"]
    with (dest / "alertas.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(alerts)
    by = defaultdict(int)
    for a in alerts:
        by[a["tipo"]] += 1
    summary = {
        "eventos": len(events),
        "alertas": len(alerts),
        "por_tipo": dict(by),
        "nota": "Datos de prueba. La cantidad de alertas no equivale a incidentes.",
    }
    (dest / "resumen.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return summary


if __name__ == "__main__":
    root = sys.argv[1] if len(sys.argv) > 1 else str(DEFAULT_ROOT)
    run(root)
