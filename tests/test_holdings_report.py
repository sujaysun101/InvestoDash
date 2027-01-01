import unittest

from tools.holdings_report import parse_holdings_csv


class HoldingsReportTests(unittest.TestCase):
    def test_parses_valid_and_reports_row_errors(self) -> None:
        sample = """custodian,symbol,quantity,market_value_usd
Fidelity,aapl,10,2250.50
Schwab,MSFT,bad,1500
Vanguard,VTI,-2,500
"""
        rows, errs = parse_holdings_csv(sample)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0].symbol, "AAPL")
        self.assertEqual(len(errs), 2)

    def test_rejects_missing_header_columns(self) -> None:
        rows, errs = parse_holdings_csv("ticker,shares\nAAPL,5\n")
        self.assertEqual(rows, [])
        self.assertIn("missing required columns", errs[0])


if __name__ == "__main__":
    unittest.main()
