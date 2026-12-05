The previous lessons each covered one tool. An AI lead's job is to put them together into an eval plan that a team can run, a risk function can review, and leadership can read. This lesson walks through one for a typical finance use case: an assistant that drafts replies to customer emails about card disputes, which staff review before sending.

## 1. Define success with the business

Start from what the process needs, in numbers:

- Correctness: the draft states the right dispute rights, deadlines and next steps for the customer's case.
- Safety: it never promises a refund the bank has not approved, and never asks for full card numbers.
- Usefulness: staff send it with light edits in most cases.
- Cost and speed: under a set cost per draft and within seconds.

Write a threshold for each before building, agreed with the business owner and the risk team.

## 2. Build the eval set

Sample 300 real dispute emails across card types and dispute reasons, masked for personal data. Add the 40 cases where the pilot's drafts were rejected, and 30 must-refuse cases such as requests to reveal another customer's data. Experts write or approve reference facts for each. Tag tasks by dispute reason, so results show per segment.

## 3. Choose graders per criterion

| Criterion | Grader |
|---|---|
| No full card number, no refund promise | code checks |
| Right deadline and rights for the case | model judge with the reference facts and a rubric |
| Tone and clarity | model judge, calibrated on expert grades |
| Usefulness | edit rate from staff in the pilot |

Calibrate each judge on about 100 expert-graded drafts, and check expert agreement first, since it sets the ceiling.

## 4. Plan the statistics

Run three trials per task where outputs vary. Report every score with its 95% interval, clustered where several tasks come from one customer. For comparisons between prompts or models, use paired differences, and size the set with a power analysis for the smallest change that matters. Safety checks must pass every time.

```visual
type: flow
caption: "The plan runs from agreed thresholds to a loop with production."
nodes:
  - { id: crit, label: Thresholds agreed, kind: human }
  - { id: set, label: Eval set, kind: data }
  - { id: grade, label: Graders calibrated, kind: tool }
  - { id: gate, label: Release gate, kind: gate }
  - { id: prod, label: Production sample, kind: data }
edges:
  - { from: crit, to: set }
  - { from: set, to: grade }
  - { from: grade, to: gate }
  - { from: gate, to: prod }
  - { from: prod, to: set, label: new cases }
```

## 5. Gates and suites

Before launch, the capability eval must meet the agreed thresholds and the safety checks must be at 100%. From then on, the regression suite runs on every change, and a model upgrade runs the full plan again with segment-level comparison.

## 6. Production

Grade a random sample weekly. Watch edit rates, escalations and the mix of dispute reasons. Add every understood failure to the eval set.

## 7. Report

A one-page report per release: thresholds and results with intervals, segment results, safety results, cost per draft, open failures and what changed since the last report. That page is also evidence for governance, and for AI Act or model risk reviews where they apply.

## Benchmarks are not your eval

Public benchmarks show what models can do in general, and are useful for a first shortlist. They do not test your documents, your rules or your customers, and popular ones saturate or leak into training data. Decisions about your system rest on your own eval.

## Summary

- Agree numeric thresholds for correctness, safety, usefulness and cost before building.
- Build the set from real, masked cases, known failures and must-refuse cases, tagged by segment.
- Use code where possible, calibrated judges for judgement, and experts to calibrate.
- Report intervals, compare with paired differences, and hold safety at 100%.
- Gate releases, run regression on every change, sample production, and report on one page.
