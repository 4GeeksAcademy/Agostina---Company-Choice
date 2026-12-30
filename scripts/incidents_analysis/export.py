import csv


def export_results(summary, stream):
    writer = csv.writer(stream, lineterminator="\n")
    writer.writerow(("metric", "dimension", "value"))
    for metric in ("total", "valid", "invalid"):
        writer.writerow((metric, "", summary[metric]))
    for rule, count in summary["invalid_by_rule"].items():
        writer.writerow(("invalid_by_rule", rule, count))
    for section, prefix in (("by_category", "category"), ("by_status", "status"),
                            ("by_country", "country")):
        for dimension, values in summary[section].items():
            writer.writerow((f"{prefix}_count", dimension, values["count"]))
            writer.writerow((f"{prefix}_percentage", dimension, f"{values['percentage']:.1f}"))
    satisfaction = summary["satisfaction"]
    for name in ("closed", "scored"):
        writer.writerow((f"satisfaction_{name}", "", satisfaction[name]))
    average = satisfaction["average"]
    writer.writerow(("satisfaction_average", "", "" if average is None else f"{average:.2f}"))
    for score, count in satisfaction["distribution"].items():
        writer.writerow(("satisfaction_distribution", score, count))


