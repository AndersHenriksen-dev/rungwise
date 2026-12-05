Offline evals test a system on a fixed set before release. Production is where the real cases arrive: new products, new customer phrasing, new kinds of documents, and inputs nobody thought to include. Online evaluation measures the system while it runs, finds what the offline set missed, and feeds it back.

## Sample and grade production

Take a random sample of live interactions every day or week and grade it with the same graders used offline: code checks where possible, a calibrated model judge for judgement, and expert review on a smaller sample. A random sample gives an honest rate; adding complaint cases on top is useful for finding failures but must be kept separate, or it skews the rate.

Mind the data: production samples hold personal data. Grade them under the same access rules as the source system, and keep only what is needed.

## Signals from use

Users tell you how the system performs without being asked:

- Overrides and edits: how often staff change or reject the output, and how much.
- Escalations: how often the system hands off, or customers ask for a person.
- Repeat contacts: a customer asking the same question again soon after.
- Explicit feedback: thumbs up or down, comments.

These signals are cheap and constant, but biased. Few users give feedback, unhappy ones more often. Use them to spot trends and find cases to grade, not as the quality score itself.

## Monitoring for drift

```visual
type: flow
caption: "Production samples and signals feed dashboards, alerts and new eval tasks."
nodes:
  - { id: live, label: Live traffic, kind: data }
  - { id: sample, label: Graded sample, kind: tool }
  - { id: sig, label: User signals, kind: data }
  - { id: dash, label: Trend and alerts, kind: gate }
  - { id: evals, label: New eval tasks, kind: end }
edges:
  - { from: live, to: sample }
  - { from: live, to: sig }
  - { from: sample, to: dash }
  - { from: sig, to: dash }
  - { from: dash, to: evals }
```

Track the graded pass rate, the signals and the mix of inputs over time. Inputs drift: a new product launches, a regulation changes, a seasonal peak brings unusual claims. When the input mix shifts, the offline eval set may no longer represent production. Set alerts on drops beyond normal variation, and on shifts in the input mix, and add new kinds of cases to the eval set.

## A/B tests

To compare two versions on real traffic, split users or cases at random between them and compare outcomes such as resolution rate, handling time or override rate. The same statistics apply as offline: decide the metric and the size in advance with a power analysis, randomise, and do not stop the test early because one side looks ahead. Peeking and stopping when the result looks good makes noise look like a win.

A/B tests are slower than offline evals and expose real users to the weaker version, so use them for changes that offline evals cannot judge, such as tone or effect on customer behaviour, and only after offline evals pass. In regulated processes, check that both versions meet the requirements before any customer sees them.

## Closing the loop

Each production failure that is understood becomes an eval task. Over months, the eval set moves from what the team imagined to what customers actually send. That loop is what keeps offline scores meaningful.

## Summary

- Grade a random sample of production with the same graders as offline, kept separate from complaint cases.
- Overrides, escalations, repeats and feedback are cheap signals, but biased; use them to find cases.
- Watch for drift in quality and in the input mix, with alerts beyond normal variation.
- A/B tests need random splits, a pre-set metric and size, and no early stopping.
- Turn every understood production failure into an eval task.
