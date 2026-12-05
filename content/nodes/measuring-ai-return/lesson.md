The business case predicted a value. After launch, the question is whether that value arrived. Few companies check: the project team has moved on, the numbers are hard to separate from everything else that changed, and nobody wants to report a miss. Yet measured return is what decides where the next budget goes, and which systems should be fixed, scaled or stopped.

## Measure the same factors you predicted

The business case sized value as volume times net saving times adoption times capture times hourly cost:

$$V = N \times s \times a \times c \times w$$

Measure each factor after launch, the same way as the baseline:

- Volume: how many cases the tool actually handled, not how many exist.
- Net saving: time on the task before and after, including checking and fixing.
- Adoption: the share of intended users and cases where the tool is used.
- Capture: what happened to the freed time. Was hiring avoided, a backlog cleared, growth absorbed?
- Run cost: model usage, licences, support and the owners' time.

When a factor misses, the business case shows where to act. Low adoption calls for change work; low net saving for product fixes; low capture for a management decision.

## Separating the tool's effect

Other things change at the same time: volumes, staffing, prices, seasons. Three ways to isolate the tool's effect, from strongest to weakest:

- A comparison group: teams or regions not yet on the tool during a staged rollout, measured over the same weeks.
- Before and after on the same team, with the same measure, over a long enough window to cover normal swings.
- Estimates from users. Useful for direction, weak for size: people often over- or underestimate time saved.

A staged rollout gives a comparison group for free. It is worth planning the rollout order with measurement in mind.

## Quality and risk, not only time

Return includes what got worse. Track error rates and rework, complaints, incidents and override rates next to the time saved. NIST's AI Risk Management Framework places ongoing monitoring and response under its Manage function: a system can save time while quietly degrading outcomes, and that is a loss, not a gain.

## Reviewing and deciding

```visual
type: flow
caption: "Each review ends in one of four decisions."
nodes:
  - { id: rev, label: Quarterly review, kind: gate }
  - { id: scale, label: Scale, kind: end }
  - { id: keep, label: Keep and tune, kind: end }
  - { id: fix, label: Fix with deadline, kind: human }
  - { id: stop, label: Stop, kind: end }
edges:
  - { from: rev, to: scale }
  - { from: rev, to: keep }
  - { from: rev, to: fix }
  - { from: rev, to: stop }
  - { from: fix, to: rev, label: recheck }
```

Review each production system on a schedule, often quarterly in its first year. Compare measured value with run cost and with the business case, and end with one decision:

- Scale: value beats cost with margin, and more volume is available.
- Keep and tune: value beats cost, with room to improve.
- Fix with a deadline: a named factor misses, a fix is planned, and the next review checks it.
- Stop: value stays below run cost after a fix, or a better option now exists, such as a vendor feature.

Set the stop rule when the system launches, not when it is failing. A system that misses its fix deadline is stopped and the people and budget move on. Stopping is not failure; keeping a system that costs more than it returns is.

## Summary

- Measure volume, net saving, adoption, capture and run cost after launch, as you predicted them.
- A comparison group from a staged rollout gives the cleanest read of the tool's effect.
- Count quality, incidents and rework, not only time saved.
- End every review with scale, keep, fix with a deadline, or stop, and set the stop rule at launch.
