Set the metrics before launch, so the numbers exist when the adoption area's return review comes. An AI product needs more layers than normal software, because a model can be fast, cheap and used, and still be wrong.

## Measure five layers, at most 8 metrics

| Layer | Question | Example: complaint triage |
|---|---|---|
| Business outcome | Did the number the sponsor cares about move? | Time to first response, misrouting rate |
| Adoption | Do people use it? | Share of complaints where the suggestion was shown and used |
| Quality | Is it right? | Precision and recall of urgent, from weekly reviewed samples |
| Guardrails | Is it causing harm? | Severe misses, customer complaints about handling, override reasons |
| Cost | What does each task cost? | Model and review cost per complaint |

Pick 1 outcome, 1 or 2 per other layer, and no more than 8 in total. More than that and nobody reads them.

## Act on leading metrics; the outcome lags

The business outcome is lagging: it moves weeks or months after launch and is affected by many things. Adoption and quality are leading: they move in days and you can act on them. Watch the leading metrics weekly and the outcome monthly. If adoption is low after 4 weeks, the outcome will not move, whatever the model's quality.

## Four traps fool most AI dashboards

- **Acceptance rate as quality.** A high acceptance rate can mean the model is good, or that people stopped checking. Measure quality separately on a reviewed sample, and plant known errors now and then to see whether reviewers catch them.
- **Usage as value.** People can use a tool a lot and get nothing from it. Tie usage to the outcome.
- **One number targeted.** When a measure becomes a target, people optimise it (Goodhart's law). Pair each target with a guardrail: speed with error rate, deflection with complaints.
- **No baseline.** Measure every metric for at least 4 weeks before launch, or on a control group.

## Every target needs a date and a consequence

For each metric, write the baseline, the target, the date, and what happens if it is missed. A target without a consequence is a wish. Name an owner who reads the dashboard on a set rhythm and who can pause the system. Tie the consequences to the kill criteria from the project management area: for example, "if misrouting has not fallen by 2 points after 3 months, we stop".

NIST's AI RMF Measure function asks for the same: metrics chosen for the system's risks, tracked over its life, with the results feeding decisions.

```visual
type: flow
caption: "Leading metrics move first; act on them before the outcome lags."
nodes:
  - { id: adopt, label: Adoption, kind: human }
  - { id: qual, label: Quality, kind: tool }
  - { id: guard, label: Guardrails, kind: gate }
  - { id: out, label: Business outcome, kind: end }
edges:
  - { from: adopt, to: out }
  - { from: qual, to: out }
  - { from: guard, to: out }
```
