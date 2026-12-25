
import unittest,sys; sys.path.insert(0,"tools")
from allocation import allocation_percents, yearly_dividends
class T(unittest.TestCase):
 def test_percents_sum_100(self):
  out=allocation_percents([{"type":"stock","value":600},{"type":"fund","value":300},{"type":"cash","value":100}])
  self.assertEqual(sum(out.values()),100.0); self.assertEqual(out["stock"],60.0)
 def test_dividends(self):
  es=[{"amount":25.0,"date":"2026-03-01"},{"amount":30.0,"date":"2026-11-01"},{"amount":99.0,"date":"2025-05-01"}]
  self.assertEqual(yearly_dividends(es,2026),55.0)
if __name__=="__main__": unittest.main()
