#!/usr/bin/env python3
"""Comprobación de estructura y paridad de datos del MVP Kenworth."""
from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

EXPECTED_EVENTS = 324
EXPECTED_REFERENCE_ALERTS = 6
REQUIRED = [
    "frontend/index.html",
    "frontend/src/App.jsx",
    "frontend/src/services/source-api.js",
    "frontend/src/services/data-adapter.js",
    "frontend/src/features/alerts/alert-engine.js",
    "frontend/src/features/alerts/evidence-engine.js",
    "backend/src/api/server.js",
    "data/synthetic/kenworth/README.md",
    "data/synthetic/kenworth/events/eventos_normalizados.csv",
    "data/synthetic/kenworth/events/eventos_normalizados.jsonl",
    "data/synthetic/kenworth/reference-data/inventario_activos.csv",
    "data/synthetic/kenworth/reference-data/hallazgos_iniciales.csv",
    "data/synthetic/kenworth/reference-data/cambios_autorizados.csv",
    "data/synthetic/kenworth/configurations/parametros_alertas.json",
    "data/synthetic/kenworth/validation/Referencia_alertas.csv",
    "data/synthetic/kenworth/validation/Referencia_resumen.json",
    "docs/lab/context/Alcance_y_supuestos.md",
    "docs/lab/guides/Guia_estudiante_EDITABLE.md",
    "docs/lab/templates/Canvas_MVP.md",
    "docs/lab/data-dictionary.md",
    "outputs/README.md",
    "outputs/kenworth/alertas.csv",
    "outputs/kenworth/grafico_alertas_por_hora.png",
    "outputs/kenworth/grafico_alertas_por_tipo.png",
    "outputs/kenworth/reporte.html",
    "outputs/kenworth/reporte_legacy.html",
    "outputs/kenworth/resumen.json",
    "frontend/public/graficos/grafico_alertas_por_hora.png",
    "frontend/public/graficos/grafico_alertas_por_tipo.png",
    "frontend/public/graficos/reporte.html",
    "python/laboratorio/analizador.py",
    "python/laboratorio/graficos.py",
    "python/laboratorio/reporte.py",
]


def report(message: str, passed: bool) -> int:
    print(f"{'PASS' if passed else 'FAIL'}  {message}")
    return 0 if passed else 1


def normalized(record: dict) -> dict[str, str]:
    return {str(key): str(value).strip() for key, value in record.items()}


def main() -> int:
    default_root = Path(__file__).resolve().parents[2]
    root = Path(sys.argv[1] if len(sys.argv) > 1 else default_root).expanduser().resolve()
    if not root.is_dir():
        print(f"FAIL  Repository root is not a directory: {root}")
        return 2
    print(f"Read-only audit root: {root}")
    errors = 0

    for relative in REQUIRED:
        errors += report(f"Found {relative}", (root / relative).is_file())

    event_root = root / "data" / "synthetic" / "kenworth" / "events"
    validation_root = root / "data" / "synthetic" / "kenworth" / "validation"
    csv_path = event_root / "eventos_normalizados.csv"
    jsonl_path = event_root / "eventos_normalizados.jsonl"
    alerts_path = validation_root / "Referencia_alertas.csv"
    summary_path = validation_root / "Referencia_resumen.json"
    csv_rows: list[dict[str, str]] = []

    if csv_path.is_file():
        try:
            with csv_path.open(encoding="utf-8-sig", newline="") as stream:
                reader = csv.DictReader(stream)
                headers = reader.fieldnames or []
                csv_rows = [normalized(row) for row in reader]
            errors += report(
                f"CSV has required columns and {EXPECTED_EVENTS} events",
                {"evento_id", "fecha_hora", "origen_ip", "destino_ip"}.issubset(headers)
                and len(csv_rows) == EXPECTED_EVENTS,
            )
            ids = [row.get("evento_id", "") for row in csv_rows]
            errors += report(
                "CSV event IDs are present and unique",
                bool(ids) and all(ids) and len(ids) == len(set(ids)),
            )
        except Exception as exc:
            print(f"FAIL  Could not parse event CSV: {exc}")
            errors += 1

    if jsonl_path.is_file() and csv_rows:
        try:
            jsonl_rows = []
            with jsonl_path.open(encoding="utf-8") as stream:
                for line_number, line in enumerate(stream, start=1):
                    if line.strip():
                        value = json.loads(line)
                        if not isinstance(value, dict):
                            raise ValueError(f"line {line_number} is not a JSON object")
                        jsonl_rows.append(normalized(value))
            equivalent = (
                len(jsonl_rows) == len(csv_rows)
                and sorted(csv_rows, key=lambda row: row.get("evento_id", ""))
                == sorted(jsonl_rows, key=lambda row: row.get("evento_id", ""))
            )
            errors += report(
                "CSV and JSONL are equivalent alternate encodings",
                equivalent,
            )
        except Exception as exc:
            print(f"FAIL  Could not parse/compare event JSONL: {exc}")
            errors += 1

    if alerts_path.is_file() and csv_rows:
        try:
            with alerts_path.open(encoding="utf-8-sig", newline="") as stream:
                alerts = list(csv.DictReader(stream))
            event_ids = {row.get("evento_id", "") for row in csv_rows}
            orphan_ids = {row.get("evento_id", "") for row in alerts} - event_ids
            errors += report(
                f"Reference alerts contain {EXPECTED_REFERENCE_ALERTS} valid rows",
                len(alerts) == EXPECTED_REFERENCE_ALERTS and not orphan_ids,
            )
        except Exception as exc:
            print(f"FAIL  Could not parse reference alerts: {exc}")
            errors += 1

    if summary_path.is_file():
        try:
            summary = json.loads(summary_path.read_text(encoding="utf-8"))
            errors += report(
                "Reference summary reports expected event and alert counts",
                summary.get("eventos") == EXPECTED_EVENTS
                and summary.get("alertas") == EXPECTED_REFERENCE_ALERTS,
            )
        except Exception as exc:
            print(f"FAIL  Could not parse reference summary JSON: {exc}")
            errors += 1

    app_path = root / "frontend" / "src" / "App.jsx"
    if app_path.is_file():
        app = app_path.read_text(encoding="utf-8").casefold()
        sections = ("alertas", "frecuencia", "hardening", "pruebas", "límites", "gráficos y reporte")
        errors += report(
            "Active React app retains all six views",
            all(section in app for section in sections),
        )

    if errors:
        print(f"\nAudit completed with {errors} failure(s). No files were changed.")
        return 1
    print("\nAudit checks passed. No files were changed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
