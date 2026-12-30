import csv
import os
import sys
from pathlib import Path

from incidents_analysis.analysis import InvalidFileError, analyze_stream
from incidents_analysis.export import export_results


def display_results(summary, known_source=False):
    print("=" * 60)
    print("  TRACKFLOW — INCIDENT REPORT ANALYSIS")
    if known_source:
        print("  Source file: incidents-trackflow.csv")
    print("=" * 60)
    print(f"\nTOTAL RECORDS IN FILE .......... {summary['total']}")
    print(f"  Valid records ................ {summary['valid']}")
    print(f"  Invalid / incomplete ......... {summary['invalid']}")
    print("\nINVALID RECORDS BREAKDOWN")
    for rule, count in summary["invalid_by_rule"].items():
        print(f"  {rule}: {count}")
    for section, heading in (("by_category", "CATEGORY"), ("by_status", "STATUS"),
                             ("by_country", "COUNTRY")):
        print(f"\nBREAKDOWN BY {heading} (valid records)")
        for label, values in summary[section].items():
            print(f"  {label:<20} {values['count']:>5}  ({values['percentage']:.1f}%)")
    satisfaction = summary["satisfaction"]
    print("\nSATISFACTION INDEX (closed incidents)")
    print(f"  Scored incidents: {satisfaction['scored']} of {satisfaction['closed']}")
    average = satisfaction["average"]
    print("  Average score: " + ("N/A" if average is None else f"{average:.2f} / 5.00"))
    for score, count in satisfaction["distribution"].items():
        print(f"  Score {score}: {count}")
    print("=" * 60)


def main(arguments):
    if len(arguments) != 1:
        print("Uso: python analyze.py <ruta-del-csv>", file=sys.stderr)
        return 2
    try:
        with open(arguments[0], encoding="utf-8-sig", newline="") as source:
            summary = analyze_stream(source)
    except (OSError, UnicodeError, csv.Error, InvalidFileError):
        print("Error: no se pudo leer o validar el archivo CSV.", file=sys.stderr)
        return 1
    display_results(summary, os.path.basename(arguments[0]) == "incidents-trackflow.csv")
    while True:
        try:
            choice = input("¿Deseas exportar los resultados a CSV? [s / n]: ").strip().lower()
        except EOFError:
            print("No se recibió una respuesta; no se exportaron resultados.", file=sys.stderr)
            return 1
        if choice in ("n",):
            return 0
        if choice in ("s", "y"):
            break
        print("Selecciona s, y o n.")
    destination = Path(__file__).resolve().parent / "results.csv"
    try:
        with destination.open("x", encoding="utf-8", newline="") as output:
            export_results(summary, output)
    except OSError:
        print("Error: no se pudieron exportar los resultados; comprueba el destino.", file=sys.stderr)
        return 1
    print("Resultados agregados exportados a results.csv.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))