# Kestrel *(formerly `InvestoDash`)*

Credential-free brokerage CSV validator, normalized holdings tracker, and allocation/rebalance workspace.

## Architecture (V2)

| Layer | Technology | Location |
|---|---|---|
| **CSV Validator & Normalizer** | Python 3.13 (row-level error reports) | `tools/holdings_report.py` |
| **Allocation Utilities** | Python 3.13 (`allocation`, `rebalance`) | `tools/` |
| **Database** | Standalone PostgreSQL 17 / TimescaleDB schema | `db/schema.sql` |
| **Web Frontend** | Next.js + Tailwind CSS | `src/` |
| **Infra & Monitoring** | Terraform, Prometheus config, k6 smoke test | `infra/`, `monitoring/`, `loadtest/` |

## Verification

```bash
python -B -m unittest discover -s tests -p "test_holdings_report.py"
```
