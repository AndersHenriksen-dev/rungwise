The project management area covers decision rights in general. An AI system adds decisions that normal software rarely needs, and they arrive at odd hours: a provider retires a model, quality drops overnight, a prompt tweak changes answers. Decide in advance who makes each one.

## Seven decisions need a named owner

| Decision | Accountable | Consulted | Evidence needed |
|---|---|---|---|
| Go-live | Business owner | Second line, AI lead | Evaluation report, oversight plan |
| Move up the autonomy ladder | Business owner | Second line | Gate met, in numbers |
| Swap the model or version | AI lead | Evaluation owner | Full test set rerun |
| Change a prompt or setting | AI lead | Evaluation owner | Test set rerun, no drop |
| Change the threshold | Business owner | AI lead | Error costs at the new threshold |
| Pause | On-call lead (anyone on the rota may trigger it) | None first | A guardrail breached or a suspicion |
| Resume or retire | Business owner | AI lead, second line | Cause found and fixed |

One accountable name per decision, as RACI prescribes: exactly one A.

## Anyone may pause; only the owner may resume

Pausing must be fast and safe, so let anyone on the on-call rota trigger it, with the on-call lead accountable, and make the fallback (people handle the cases) ready to run. Resuming carries the risk, so it belongs to the business owner, with the cause found. A pause that needs a meeting will not happen at 2 AM.

## Small changes still need the test set

A one-word prompt change can shift answers on hundreds of cases. Treat every prompt, setting or model change as a release: rerun the test set, and ship only if no tracked metric drops beyond the agreed tolerance. The AI lead can approve these without a committee, which keeps the team fast.

## Thresholds belong to the business

Moving the threshold trades false alarms for misses, so it is a business choice made with the error costs, not a tuning detail. The AI lead proposes; the business owner decides.

## The board stays ultimately responsible

DORA Article 5(2) puts the ultimate responsibility for managing ICT risk on the management body. Delegating these decisions does not remove it, so report them upward: a quarterly list of pauses, model swaps and autonomy changes is enough.

```visual
type: flow
caption: "Fast to pause, careful to resume."
nodes:
  - { id: alert, label: Guardrail breached, kind: data }
  - { id: pause, label: On-call pauses, kind: human }
  - { id: fb, label: People handle cases, kind: tool }
  - { id: fix, label: "Cause fixed?", kind: gate }
  - { id: res, label: Owner resumes, kind: end }
edges:
  - { from: alert, to: pause }
  - { from: pause, to: fb }
  - { from: fb, to: fix }
  - { from: fix, to: res, label: yes }
```
