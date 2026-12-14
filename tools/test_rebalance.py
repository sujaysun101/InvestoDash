from rebalance import drift,trades
def test_no_trade_within_band(): assert trades({"a":620,"b":380},{"a":.6,"b":.4})=={}
def test_trades_restore_target():
 t=trades({"a":800,"b":200},{"a":.6,"b":.4}); assert t=={"a":-200.0,"b":200.0}
def test_drift(): assert abs(drift({"a":50,"b":50},{"a":.6,"b":.4})["a"]+0.1)<1e-9
