"""Drift/rebalance calculator. Threshold-based per Vanguard research."""
def drift(holdings,targets):
 total=sum(holdings.values())
 if total<=0: raise ValueError("total must be positive")
 if abs(sum(targets.values())-1)>1e-6: raise ValueError("targets must sum to 1")
 return {k: holdings.get(k,0)/total-targets[k] for k in targets}
def trades(holdings,targets,threshold=0.05):
 total=sum(holdings.values()); d=drift(holdings,targets)
 if max(abs(v) for v in d.values())<threshold: return {}
 return {k: round(targets[k]*total-holdings.get(k,0),2) for k in targets if abs(targets[k]*total-holdings.get(k,0))>=0.01}
