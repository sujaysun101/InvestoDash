
"""Portfolio allocation percentages and yearly dividend totals."""
def allocation_percents(holdings):
    total=sum(h["value"] for h in holdings)
    if total<=0: raise ValueError("total value must be positive")
    by_type={}
    for h in holdings: by_type[h["type"]]=by_type.get(h["type"],0)+h["value"]
    out={k: round(v/total*100,2) for k,v in by_type.items()}
    drift=round(100-sum(out.values()),2)
    if drift and out:
        biggest=max(out, key=lambda k: out[k]); out[biggest]=round(out[biggest]+drift,2)
    return out
def yearly_dividends(entries, year):
    return round(sum(e["amount"] for e in entries if e["date"].startswith(str(year))),2)
