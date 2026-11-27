"""Generador de graficos estáticos para el MVP Kenworth.

Usa matplotlib (offline, backend Agg, sin display ni conexion de red).
Lee Salidas/resumen.json y Salidas/alertas.csv y produce graficos PNG.

Uso desde python/:
    python laboratorio/graficos.py ../hackaton_eafit/Kenworth_Recursos_de_Prueba/Salidas
    python laboratorio/graficos.py <directorio-salidas>
"""
from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")  # backend no interactivo, sin ventana ni red
import matplotlib.pyplot as plt

COLORS = {
    "Fuera de horario": "#e4572e",
    "Volumen para revision": "#2e86ab",
    "Inconsistencia de registro": "#7c3f58",
    "Fallos repetidos": "#c0392b",
}

TITLES = {
    "Fuera de horario": "Fuera de horario",
    "Volumen para revision": "Volumen para revision",
    "Inconsistencia de registro": "Inconsistencia de registro",
    "Fallos repetidos": "Fallos repetidos",
}


def generar(salidas_dir: Path):
    resumen_path = salidas_dir / "resumen.json"
    alertas_path = salidas_dir / "alertas.csv"

    resumen = {}
    if resumen_path.is_file():
        resumen = json.loads(resumen_path.read_text(encoding="utf-8"))

    alertas = []
    if alertas_path.is_file():
        with alertas_path.open("r", encoding="utf-8-sig", newline="") as f:
            alertas = list(csv.DictReader(f))

    # Grafico 1: alertas por tipo (barras).
    por_tipo = resumen.get("por_tipo", {})
    if por_tipo:
        labels = list(por_tipo.keys())
        values = [por_tipo[k] for k in labels]
        colors = [COLORS.get(l, "#555555") for l in labels]

        fig, ax = plt.subplots(figsize=(7, 4.2), dpi=150)
        bars = ax.bar(labels, values, color=colors, edgecolor="#333333", linewidth=0.6)
        ax.set_title("Alertas por tipo (didactico, no son incidentes)", fontsize=13, pad=12)
        ax.set_ylabel("Cantidad de alertas", fontsize=11)
        ax.set_xlabel("Tipo de alerta", fontsize=11)
        ax.tick_params(axis="x", rotation=12, labelsize=10)
        ax.tick_params(axis="y", labelsize=10)
        ax.spines[["top", "right"]].set_visible(False)
        ax.grid(axis="y", alpha=0.3, linestyle="--", linewidth=0.5)
        for bar in bars:
            height = bar.get_height()
            ax.annotate(
                f"{int(height)}",
                xy=(bar.get_x() + bar.get_width() / 2, height),
                xytext=(0, 4),
                textcoords="offset points",
                ha="center",
                va="bottom",
                fontsize=10,
                fontweight="bold",
            )
        fig.tight_layout()
        fig.savefig(salidas_dir / "grafico_alertas_por_tipo.png", bbox_inches="tight")
        plt.close(fig)

    # Grafico 2: alertas por hora del dia (linea simple).
    if alertas:
        por_hora = {}
        for a in alertas:
            try:
                hora = int(a["fecha_hora"][11:13])
            except (ValueError, IndexError, KeyError):
                continue
            por_hora[hora] = por_hora.get(hora, 0) + 1

        if por_hora:
            horas = sorted(por_hora.keys())
            valores = [por_hora[h] for h in horas]

            fig, ax = plt.subplots(figsize=(7, 4.2), dpi=150)
            ax.plot(horas, valores, marker="o", color="#1a3a5c", linewidth=2, markersize=6)
            ax.set_title("Alertas por hora del dia (hora local Colombia)", fontsize=13, pad=12)
            ax.set_xlabel("Hora del dia", fontsize=11)
            ax.set_ylabel("Cantidad de alertas", fontsize=11)
            ax.set_xticks(horas)
            ax.tick_params(labelsize=10)
            ax.spines[["top", "right"]].set_visible(False)
            ax.grid(alpha=0.3, linestyle="--", linewidth=0.5)
            for x, y in zip(horas, valores):
                ax.annotate(
                    f"{int(y)}",
                    xy=(x, y),
                    xytext=(0, 6),
                    textcoords="offset points",
                    ha="center",
                    va="bottom",
                    fontsize=9,
                    fontweight="bold",
                    color="#1a3a5c",
                )
            fig.tight_layout()
            fig.savefig(salidas_dir / "grafico_alertas_por_hora.png", bbox_inches="tight")
            plt.close(fig)

    print(f"Graficos PNG generados en {salidas_dir}")


if __name__ == "__main__":
    salidas = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(
        __file__
    ).resolve().parents[2] / "hackaton_eafit" / "Kenworth_Recursos_de_Prueba" / "Salidas"
    generar(salidas)
