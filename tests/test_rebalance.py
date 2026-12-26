import sys; sys.path.insert(0, "tools")
import pytest
from rebalance import current_weights, rebalance_suggestions, is_balanced, validate_targets
H = {"A": 800.0, "B": 200.0}
T = {"A": 0.5, "B": 0.5}
def test_weights():
    assert current_weights(H) == {"A": 0.8, "B": 0.2}
    assert current_weights({}) == {}
def test_suggestions():
    s = rebalance_suggestions(H, T)
    assert s == [{"symbol": "A", "action": "sell", "amount": 300.0},
                 {"symbol": "B", "action": "buy", "amount": 300.0}]
    assert rebalance_suggestions(H, T, min_trade=400) == []
    assert rebalance_suggestions({"A": 500.0, "B": 500.0}, T) == []
def test_balanced_and_validation():
    assert is_balanced({"A": 500.0, "B": 500.0}, T) is True
    assert is_balanced(H, T) is False
    assert validate_targets(T) is True
    with pytest.raises(ValueError):
        validate_targets({"A": 0.5})
