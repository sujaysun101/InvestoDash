"""Row-level holdings CSV import validator for InvestoDash."""

from __future__ import annotations

import csv
from dataclasses import dataclass
from datetime import date
import io
from typing import Any

REQUIRED_COLUMNS = ("symbol", "shares", "cost_basis", "acquired_date")


@dataclass(frozen=True)
class RowError:
    row: int
    field: str
    message: str


@dataclass(frozen=True)
class ValidationReport:
    accepted: list[dict[str, Any]]
    errors: list[RowError]


def validate_holdings_csv(csv_text: str) -> ValidationReport:
    """Parse holdings CSV and return accepted rows plus row-level errors."""
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    if not reader.fieldnames:
        return ValidationReport(accepted=[], errors=[RowError(row=1, field="header", message="CSV header is missing")])

    normalized_fields = {f.strip().lower() for f in reader.fieldnames if f}
    missing = [col for col in REQUIRED_COLUMNS if col not in normalized_fields]
    if missing:
        return ValidationReport(
            accepted=[],
            errors=[RowError(row=1, field=col, message=f"Missing required column '{col}'") for col in missing],
        )

    accepted: list[dict[str, Any]] = []
    errors: list[RowError] = []
    seen_symbols: set[str] = set()

    for idx, raw in enumerate(reader, start=2):
        row = {k.strip().lower(): (v or "").strip() for k, v in raw.items() if k}
        row_errors: list[RowError] = []

        symbol = row.get("symbol", "").upper()
        if not symbol:
            row_errors.append(RowError(row=idx, field="symbol", message="Symbol is required"))
        elif symbol in seen_symbols:
            row_errors.append(RowError(row=idx, field="symbol", message=f"Duplicate symbol '{symbol}'"))

        shares = 0.0
        try:
            shares = float(row.get("shares", ""))
            if shares <= 0:
                row_errors.append(RowError(row=idx, field="shares", message="Shares must be greater than zero"))
        except ValueError:
            row_errors.append(RowError(row=idx, field="shares", message="Shares must be a valid number"))

        cost_basis = 0.0
        try:
            cost_basis = float(row.get("cost_basis", ""))
            if cost_basis < 0:
                row_errors.append(RowError(row=idx, field="cost_basis", message="Cost basis cannot be negative"))
        except ValueError:
            row_errors.append(RowError(row=idx, field="cost_basis", message="Cost basis must be a valid number"))

        acquired_raw = row.get("acquired_date", "")
        acquired_iso = ""
        try:
            acquired_iso = date.fromisoformat(acquired_raw).isoformat()
        except ValueError:
            row_errors.append(RowError(row=idx, field="acquired_date", message="Date must be YYYY-MM-DD"))

        if row_errors:
            errors.extend(row_errors)
            continue

        seen_symbols.add(symbol)
        accepted.append(
            {
                "symbol": symbol,
                "shares": shares,
                "cost_basis": cost_basis,
                "acquired_date": acquired_iso,
            }
        )

    return ValidationReport(accepted=accepted, errors=errors)
