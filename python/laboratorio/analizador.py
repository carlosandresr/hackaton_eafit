"""Analizador local offline de los datos sintéticos Kenworth."""
from __future__ import annotations

import csv
import json
import sys
from collections import defaultdict, deque
from datetime import datetime, timedelta
from pathlib import Path

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_ROOT = REPOSITORY_ROOT / "data" / "synthetic" / "kenworth"
OUTPUT_DIR = REPOSITORY_ROOT / "outputs" / "kenworth"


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
                alert(e, "Fallos repetidos", f"{len(q)} fallos en ventana móvil; origen, destino y usuario coincidentes")
                triggered[key] = dt
        if e["tipo"] == "autenticacion" and e["resultado"] == "exito" and not cfg["hora_inicio"] <= dt.hour < cfg["hora_fin"]:
            alert(e, "Fuera de horario", "Acceso exitoso fuera de horario de prueba; revisar cambios autorizados")
        if int(e["bytes"]) >= cfg["volumen_revision_bytes"]:
            alert(e, "Volumen para revisión", "Volumen supera el umbral de prueba; no confirma extracción de información")
        if e["regla_id"] == "R01" and not (
            e["destino_ip"] == "10.60.10.10" and int(e["puerto_destino"]) == 443 and e["accion"] == "allow"
        ):
            alert(e, "Inconsistencia de registro", "Destino, servicio o acción no coinciden con la descripción simplificada de R01")
    return out


def run(root):
    root = Path(root)
    with (root / "events/eventos_normalizados.csv").open(encoding="utf-8-sig", newline="") as f:
        events = list(csv.DictReader(f))
    cfg = json.loads((root / "configurations/parametros_alertas.json").read_text(encoding="utf-8"))
    alerts = detectar(events, cfg)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    fields = ["alerta_id", "evento_id", "fecha_hora", "tipo", "motivo", "disposicion"]
    with (OUTPUT_DIR / "alertas.csv").open("w", encoding="utf-8-sig", newline="") as f:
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
    (OUTPUT_DIR / "resumen.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return summary


if __name__ == "__main__":
    root = sys.argv[1] if len(sys.argv) > 1 else str(DEFAULT_ROOT)
    run(root)
