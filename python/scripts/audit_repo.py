#!/usr/bin/env python3
"""Comprobacion local de solo lectura del repositorio Kenworth MVP.

Copia revisada de SKILL/scripts/audit_repo.py adaptada al diseno actual del
repositorio: los datos del laboratorio viven bajo
hackaton_eafit/Kenworth_Recursos_de_Prueba/ y este script vive en python/scripts/.

Valida estructura, conteos, IDs unicos y paridad CSV/JSONL. No modifica
archivos ni realiza conexiones de red. No sustituye probar el HTML en el
navegador ni una revision humana.

Uso desde python/:
    python scripts/audit_repo.py
    python scripts/audit_repo.py <raiz-del-repositorio>
"""
from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

EXPECTED_EVENTS = 324
EXPECTED_REFERENCE_ALERTS = 6
LAB = "hackaton_eafit/Kenworth_Recursos_de_Prueba"

REQUIRED = [
    f"{LAB}/LEEME.md",
    f"{LAB}/01_Contexto/Alcance_y_supuestos.md",
    f"{LAB}/02_Datos/eventos_normalizados.csv",
    f"{LAB}/02_Datos/eventos_normalizados.jsonl",
    f"{LAB}/02_Datos/inventario_activos.csv",
    f"{LAB}/02_Datos/hallazgos_iniciales.csv",
    f"{LAB}/02_Datos/cambios_autorizados.csv",
    f"{LAB}/06_Laboratorio/analizador.py",
    f"{LAB}/07_Validacion/Verificacion.md",
    f"{LAB}/07_Validacion/Referencia_alertas.csv",
    f"{LAB}/07_Validacion/Referencia_resumen.json",
]


def fail(message: str) -> None:
    print(f"FAIL  {message}")


def ok(message: str) -> None:
    print(f"PASS  {message}")


def warn(message: str) -> None:
    print(f"WARN  {message}")


def norm_record(record: dict) -> dict[str, str]:
    return {str(k): str(v).strip() for k, v in record.items()}


def main() -> int:
    default_root = Path(__file__).resolve().parents[2]  # repositorio raiz
    root = Path(sys.argv[1] if len(sys.argv) > 1 else default_root).expanduser().resolve()
    errors = 0
    if not root.is_dir():
        fail(f"Repository root is not a directory: {root}")
        return 2
    print(f"Read-only audit root: {root}")

    for rel in REQUIRED:
        if (root / rel).is_file():
            ok(f"Found {rel}")
        else:
            fail(f"Missing required file: {rel}")
            errors += 1

    csv_path = root / f"{LAB}/02_Datos/eventos_normalizados.csv"
    jsonl_path = root / f"{LAB}/02_Datos/eventos_normalizados.jsonl"
    ref_alerts_path = root / f"{LAB}/07_Validacion/Referencia_alertas.csv"
    ref_summary_path = root / f"{LAB}/07_Validacion/Referencia_resumen.json"

    csv_rows: list[dict[str, str]] = []
    if csv_path.is_file():
        try:
            with csv_path.open("r", encoding="utf-8-sig", newline="") as stream:
                reader = csv.DictReader(stream)
                headers = reader.fieldnames or []
                csv_rows = [norm_record(row) for row in reader]
            if not {"evento_id", "fecha_hora", "origen_ip", "destino_ip"}.issubset(headers):
                fail(f"Event CSV is missing expected columns; found {headers}")
                errors += 1
            else:
                ok(f"CSV has expected core columns and {len(csv_rows)} rows")
            ids = [row.get("evento_id", "") for row in csv_rows]
            if len(set(ids)) == len(ids) and all(ids):
                ok("CSV event IDs are present and unique")
            else:
                fail("CSV event IDs are missing or duplicated")
                errors += 1
            if len(csv_rows) != EXPECTED_EVENTS:
                fail(f"Expected {EXPECTED_EVENTS} CSV events; found {len(csv_rows)}")
                errors += 1
        except Exception as exc:
            fail(f"Could not parse event CSV: {exc}")
            errors += 1

    if jsonl_path.is_file() and csv_rows:
        try:
            jsonl_rows = []
            with jsonl_path.open("r", encoding="utf-8") as stream:
                for line_no, line in enumerate(stream, start=1):
                    if line.strip():
                        obj = json.loads(line)
                        if not isinstance(obj, dict):
                            raise ValueError(f"line {line_no} is not a JSON object")
                        jsonl_rows.append(norm_record(obj))
            if len(jsonl_rows) != len(csv_rows):
                fail(f"CSV/JSONL row counts differ ({len(csv_rows)} vs {len(jsonl_rows)})")
                errors += 1
            elif sorted(csv_rows, key=lambda x: x.get("evento_id", "")) == sorted(jsonl_rows, key=lambda x: x.get("evento_id", "")):
                ok("CSV and JSONL contain equivalent normalized records (alternate encodings, not additive data)")
            else:
                fail("CSV and JSONL records do not match after string normalization")
                errors += 1
        except Exception as exc:
            fail(f"Could not parse/compare event JSONL: {exc}")
            errors += 1

    if ref_alerts_path.is_file():
        try:
            with ref_alerts_path.open("r", encoding="utf-8-sig", newline="") as stream:
                reference_alerts = list(csv.DictReader(stream))
            if len(reference_alerts) == EXPECTED_REFERENCE_ALERTS:
                ok(f"Reference alert CSV has {len(reference_alerts)} rows")
            else:
                fail(f"Expected {EXPECTED_REFERENCE_ALERTS} reference alert rows; found {len(reference_alerts)}")
                errors += 1
            known_ids = {row.get("evento_id", "") for row in csv_rows}
            orphaned = sorted({r.get("evento_id", "") for r in reference_alerts} - known_ids)
            if orphaned:
                fail(f"Reference alert event IDs missing from event CSV: {orphaned}")
                errors += 1
            else:
                ok("Reference alerts point to event IDs present in the event CSV")
        except Exception as exc:
            fail(f"Could not parse reference alerts: {exc}")
            errors += 1

    if ref_summary_path.is_file():
        try:
            summary = json.loads(ref_summary_path.read_text(encoding="utf-8"))
            if summary.get("eventos") == EXPECTED_EVENTS and summary.get("alertas") == EXPECTED_REFERENCE_ALERTS:
                ok("Reference summary reports the expected event and alert counts")
            else:
                fail(f"Reference summary counts differ: eventos={summary.get('eventos')}, alertas={summary.get('alertas')}")
                errors += 1
        except Exception as exc:
            fail(f"Could not parse reference summary JSON: {exc}")
            errors += 1

    html_path = root / "MVP_Kenworth.html"
    if html_path.is_file():
        html = html_path.read_text(encoding="utf-8", errors="replace")
        for label, needle in [("Alertas", 'data-t="a"'), ("Frecuencia", 'data-t="f"'), ("Plan de hardening", 'data-t="h"'), ("Pruebas", 'data-t="p"'), ("Límites", 'data-t="l"')]:
            if needle in html:
                ok(f"HTML contains the {label} section control")
            else:
                fail(f"HTML missing expected section control: {label}")
                errors += 1
        if 'FileReader' in html and 'eventos_normalizados.csv' in html:
            ok("HTML includes a local file-loading path for the event CSV")
        else:
            fail("Could not find the expected local CSV loading path in HTML")
            errors += 1
        remote_refs = [token for token in ('src="http://', 'src="https://', 'href="http://', 'href="https://') if token in html]
        if remote_refs:
            warn("Static scan found external URL references; inspect them manually before claiming fully offline operation")
        else:
            ok("No literal external script/stylesheet href/src URL found in HTML (static check only)")

    if (root / f"{LAB}/08_Facilitadores").exists():
        ok("Facilitators folder exists")
    else:
        warn("No 08_Facilitadores folder found in this checkout; verify whether documentation refers to a separate distribution")
    if errors:
        print(f"\nAudit completed with {errors} failure(s). No files were changed.")
        return 1
    print("\nAudit checks passed. This does not replace browser, usability, or human review. No files were changed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
