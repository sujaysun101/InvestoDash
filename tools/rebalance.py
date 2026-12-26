"""Suggest buys and sells to move a portfolio toward target weights."""
def current_weights(holdings):
    """holdings: {symbol: value}. Return {symbol: weight} or {} when total is zero."""
    total = sum(float(v) for v in holdings.values())
    if total <= 0:
        return {}
    return {k: round(float(v) / total, 6) for k, v in holdings.items()}
def rebalance_suggestions(holdings, targets, min_trade=0.0):
    """targets: {symbol: target weight 0..1}. Return sorted list of {symbol, action, amount}
    where amount is the dollar value to buy (positive action 'buy') or sell ('sell').
    Trades smaller than min_trade are dropped."""
    total = sum(float(v) for v in holdings.values())
    if total <= 0:
        return []
    out = []
    for symbol in sorted(set(holdings) | set(targets)):
        target_value = float(targets.get(symbol, 0.0)) * total
        delta = target_value - float(holdings.get(symbol, 0.0))
        if abs(delta) < float(min_trade) or delta == 0:
            continue
        out.append({"symbol": symbol, "action": "buy" if delta > 0 else "sell", "amount": round(abs(delta), 2)})
    return out
def is_balanced(holdings, targets, tolerance=0.01):
    weights = current_weights(holdings)
    symbols = set(weights) | set(targets)
    return all(abs(weights.get(s, 0.0) - float(targets.get(s, 0.0))) <= tolerance for s in symbols)
def validate_targets(targets):
    """Raise ValueError unless weights are non-negative and sum to ~1.0."""
    total = sum(float(v) for v in targets.values())
    if any(float(v) < 0 for v in targets.values()) or abs(total - 1.0) > 1e-6:
        raise ValueError("target weights must be non-negative and sum to 1.0")
    return True
