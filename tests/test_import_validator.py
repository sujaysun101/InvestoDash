import unittest

from tools.import_validator import validate_holdings_csv


class ImportValidatorTests(unittest.TestCase):
    def test_valid_csv_accepts_all_rows(self) -> None:
        sample = """symbol,shares,cost_basis,acquired_date
aapl,10,185.50,2025-01-15
MSFT,5,410.00,2025-02-01
"""
        report = validate_holdings_csv(sample)
        self.assertEqual(len(report.accepted), 2)
        self.assertEqual(report.accepted[0]["symbol"], "AAPL")
        self.assertEqual(report.errors, [])

    def test_reports_row_level_errors_without_dropping_good_rows(self) -> None:
        sample = """symbol,shares,cost_basis,acquired_date
AAPL,10,185.50,2025-01-15
AAPL,2,190.00,2025-01-20
TSLA,-3,250.00,bad-date
,4,100.00,2025-03-01
"""
        report = validate_holdings_csv(sample)
        self.assertEqual([r["symbol"] for r in report.accepted], ["AAPL"])
        error_pairs = {(e.row, e.field) for e in report.errors}
        self.assertIn((3, "symbol"), error_pairs)
        self.assertIn((4, "shares"), error_pairs)
        self.assertIn((4, "acquired_date"), error_pairs)
        self.assertIn((5, "symbol"), error_pairs)

    def test_missing_required_column_reported(self) -> None:
        report = validate_holdings_csv("symbol,shares\nAAPL,10\n")
        self.assertEqual(report.accepted, [])
        self.assertEqual({e.field for e in report.errors}, {"cost_basis", "acquired_date"})


if __name__ == "__main__":
    unittest.main()
