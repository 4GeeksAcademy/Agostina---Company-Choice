import csv
import hashlib
import re
import secrets
import sys
from datetime import date


FIELDS = (
    "incident_id", "date", "country", "customer_type", "tracking_number",
    "carrier", "category", "description", "status", "customer_email",
    "satisfaction_score",
)
CATEGORIES = ("LOST_PARCEL", "DELAYED_DELIVERY", "WRONG_ADDRESS", "RETURN_REQUEST", "DAMAGE")
STATUSES = ("OPEN", "CLOSED", "DISCARDED")
COUNTRIES = ("US", "ES")
CARRIERS = {
    "US": frozenset(("UPS", "FEDEX", "DHL_US")),
    "ES": frozenset(("MRW", "SEUR", "DHL_ES", "LOCAL_ES")),
}
ALL_CARRIERS = CARRIERS["US"] | CARRIERS["ES"]
RULES = (
    "incident_id_missing", "incident_id_invalid", "incident_id_duplicate",
    "date_missing", "date_invalid", "country_missing", "country_invalid",
    "customer_type_missing", "customer_type_invalid", "tracking_number_missing",
    "tracking_number_invalid", "carrier_missing", "carrier_unknown",
    "carrier_country_mismatch", "category_missing", "category_invalid",
    "description_missing", "description_too_short", "status_missing",
    "status_invalid", "customer_email_missing", "customer_email_invalid",
    "satisfaction_score_missing_closed", "satisfaction_score_invalid_integer",
    "satisfaction_score_out_of_range",
)


class InvalidFileError(Exception):
    pass


class SeenIdentifiers:
    def __init__(self):
        self.valid = bytearray(125_000)
        self.invalid = set()
        self.key = secrets.token_bytes(32)

    def add(self, identifier):
        if re.fullmatch(r"TRF-[0-9]{6}", identifier):
            index = int(identifier[4:])
            byte_index, bit_index = divmod(index, 8)
            mask = 1 << bit_index
            duplicate = bool(self.valid[byte_index] & mask)
            self.valid[byte_index] |= mask
            return duplicate
        digest = hashlib.blake2b(identifier.encode("utf-8"), key=self.key, digest_size=32).digest()
        duplicate = digest in self.invalid
        self.invalid.add(digest)
        return duplicate


def validate_row(row, seen):
    issues = []
    identifier = row["incident_id"]
    if not identifier:
        issues.append("incident_id_missing")
    else:
        if not re.fullmatch(r"TRF-[0-9]{6}", identifier):
            issues.append("incident_id_invalid")
        if seen.add(identifier):
            issues.append("incident_id_duplicate")

    date_value = row["date"]
    if not date_value:
        issues.append("date_missing")
    else:
        try:
            if not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", date_value):
                raise ValueError
            date.fromisoformat(date_value)
        except ValueError:
            issues.append("date_invalid")

    for field, allowed in (("country", COUNTRIES), ("customer_type", ("B2B", "B2C")),
                           ("category", CATEGORIES), ("status", STATUSES)):
        if not row[field]:
            issues.append(f"{field}_missing")
        elif row[field] not in allowed:
            issues.append(f"{field}_invalid")

    if not row["tracking_number"]:
        issues.append("tracking_number_missing")
    elif len(row["tracking_number"]) < 8:
        issues.append("tracking_number_invalid")

    carrier = row["carrier"]
    if not carrier:
        issues.append("carrier_missing")
    elif carrier not in ALL_CARRIERS:
        issues.append("carrier_unknown")
    elif row["country"] in CARRIERS and carrier not in CARRIERS[row["country"]]:
        issues.append("carrier_country_mismatch")

    if not row["description"]:
        issues.append("description_missing")
    elif len(row["description"]) < 5:
        issues.append("description_too_short")

    if not row["customer_email"]:
        issues.append("customer_email_missing")
    elif "@" not in row["customer_email"]:
        issues.append("customer_email_invalid")

    score = row["satisfaction_score"]
    if not score:
        if row["status"] == "CLOSED":
            issues.append("satisfaction_score_missing_closed")
    elif not re.fullmatch(r"[+-]?[0-9]+", score):
        issues.append("satisfaction_score_invalid_integer")
    elif score.startswith("-") or score.lstrip("+").lstrip("0") not in ("1", "2", "3", "4", "5"):
        issues.append("satisfaction_score_out_of_range")
    return issues


def analyze_stream(stream):
    csv.field_size_limit(sys.maxsize)
    reader = csv.reader(stream, strict=True)
    try:
        header = next(reader)
    except StopIteration:
        raise InvalidFileError("El archivo está vacío o no contiene encabezados.") from None
    header = [field.strip() for field in header]
    if len(header) != len(set(header)) or any(field not in header for field in FIELDS):
        raise InvalidFileError("Los encabezados son incompletos o están duplicados.")
    indexes = {field: header.index(field) for field in FIELDS}
    summary = {
        "total": 0, "valid": 0, "invalid": 0,
        "invalid_by_rule": dict.fromkeys(RULES, 0),
        "by_category": dict.fromkeys(CATEGORIES, 0),
        "by_status": dict.fromkeys(STATUSES, 0),
        "by_country": dict.fromkeys(COUNTRIES, 0),
        "satisfaction": {"closed": 0, "scored": 0, "average": None,
                         "distribution": {str(score): 0 for score in range(1, 6)}},
    }
    seen = SeenIdentifiers()
    score_sum = 0
    for values in reader:
        if len(values) != len(header):
            raise InvalidFileError("El archivo tiene una estructura CSV incorrecta.")
        row = {field: values[index].strip() for field, index in indexes.items()}
        summary["total"] += 1
        issues = validate_row(row, seen)
        if issues:
            summary["invalid"] += 1
            for issue in issues:
                summary["invalid_by_rule"][issue] += 1
            continue
        summary["valid"] += 1
        summary["by_category"][row["category"]] += 1
        summary["by_status"][row["status"]] += 1
        summary["by_country"][row["country"]] += 1
        if row["status"] == "CLOSED":
            score = int(row["satisfaction_score"].lstrip("+").lstrip("0"))
            score_sum += score
            summary["satisfaction"]["closed"] += 1
            summary["satisfaction"]["scored"] += 1
            summary["satisfaction"]["distribution"][str(score)] += 1
    if summary["total"] == 0:
        raise InvalidFileError("El archivo no contiene registros.")
    scored = summary["satisfaction"]["scored"]
    if scored:
        summary["satisfaction"]["average"] = round(score_sum / scored, 2)
    for section in ("by_category", "by_status", "by_country"):
        summary[section] = {
            key: {"count": count, "percentage": round(count * 100 / summary["valid"], 1)
                  if summary["valid"] else 0.0}
            for key, count in summary[section].items()
        }
    return summary


