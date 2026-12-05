A service level objective, SLO, is a target for how well a service should work, measured over a period: for example, 99.5% of requests succeed in a month. Google's site reliability engineering book made SLOs and their partner, the error budget, standard practice. They are just as useful for AI features, as long as you add quality to the things you measure.

## Indicators, objectives and budgets

- **Service level indicator (SLI):** a measured number, such as the share of requests that succeed, or the share answered within 5 seconds.
- **Service level objective (SLO):** the target for that number, such as 99.5% a month.
- **Error budget:** what the target allows you to miss. With a 99.5% target, 0.5% of requests may fail. Google's book describes the budget as 1 minus the SLO.

The budget turns reliability into a shared decision. While budget remains, the team can ship changes and take risks. When it is spent, the team slows releases and fixes reliability. 100% is the wrong target: it is far more expensive than users notice, and it leaves no room to change anything.

## SLIs for an AI feature

| Kind | Example indicator |
|---|---|
| Availability | Share of requests that return a usable answer, including through a fallback |
| Latency | Share of answers whose first words appear within 2 seconds |
| Quality | Share of sampled answers graded correct by a rubric |
| Safety | Share of sampled answers with no policy breach |
| Cost | Average cost per completed task stays under a set amount |

Quality and safety SLIs come from sampling and grading production traffic, which the evaluation area's lesson on online evaluation covers. They are slower to measure than availability, often weekly instead of every minute, but they are what users actually care about. Between grades, watch faster proxies such as complaints, retries and thumbs-down rates, and grade a fresh sample when they move.

## Doing the arithmetic

A feature handles 300,000 requests a month with an availability SLO of 99.5%. The error budget is 0.5% of 300,000, which is 1,500 failed requests. If a provider outage causes 900 failures on one day, 60% of the month's budget is gone. The rule the team agreed in advance decides what happens next, not an argument on the day.

```visual
type: flow
caption: "The budget decides whether the team ships or fixes."
nodes:
  - { id: sli, label: Measure the SLI, kind: data }
  - { id: cmp, label: Compare with SLO, kind: gate }
  - { id: ship, label: Budget left so ship, kind: end }
  - { id: fix, label: Budget spent so fix, kind: human }
edges:
  - { from: sli, to: cmp }
  - { from: cmp, to: ship }
  - { from: cmp, to: fix }
```

## Summary

- An SLI is a measured number, an SLO is its target, and the error budget is 1 minus the SLO.
- The budget lets a team ship while reliability is good and forces focus on fixes when it is spent.
- 100% is the wrong target: too expensive and it blocks all change.
- AI features need quality, safety and cost SLIs alongside availability and latency.
- Agree in advance what happens when the budget runs out.
