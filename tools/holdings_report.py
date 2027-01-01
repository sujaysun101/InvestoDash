"""Credential-free multi-custodian brokerage CSV validator and normalizer for Kestrel."""

from __future__ import annotations

import csv
import io
from dataclasses import dataclass


@dataclass(frozen=True)
class HoldingRow:
    custodian: str
    symbol: str
    quantity: float
    market_value_usd: float


def parse_holdings_csv(csv_text: str) -> tuple[list[HoldingRow], list[str]]:
    """Parse CSV with columns custodian,symbol,quantity,market_value_usd and report row errors."""
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    required = {"custodian", "symbol", "quantity", "market_value_usd"}
    if not reader.fieldnames or not required.issubset({f.strip() for f in reader.fieldnames}):
        missing = sorted(required - set(reader.fieldnames or []))
        return [], [f"header: missing required columns {missing}"]

    holdings: list[HoldingRow] = []
    errors: list[str] = []
    for line_no, raw in enumerate(reader, start=2):
        custodian = (raw.get("custodian") or "").strip()
        symbol = (raw.get("symbol") or "").strip().upper()
        if not custodian or not symbol:
            errors.append(f"line {line_no}: missing custodian or symbol")
            continue
        try:
            qty = float((raw.get("quantity") or "").strip())
            mv = float((raw.get("market_value_usd") or "").strip())
        except ValueError:
            errors.append(f"line {line_no}: non-numeric quantity or market_value_usd")
            continue
        if qty < 0 or mv < 0:
            errors.append(f"line {line_no}: negative values not supported")
            continue
        holdings.append(HoldingRow(custodian=custodian, symbol=symbol, quantity=qty, market_value_usd=mv))
    return holdings, errors
