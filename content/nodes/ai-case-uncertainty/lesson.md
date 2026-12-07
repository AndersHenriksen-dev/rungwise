In most AI cases, 1 or 2 assumptions carry almost all the uncertainty, and they are rarely the ones the team argues about. Find them, test them first, and stop arguing about the rest.

## Adoption and time saved are the usual suspects

| Assumption | Why it is uncertain in AI |
|---|---|
| Adoption | People may not trust or use the tool |
| Share of cases handled | Quality on live data is unknown until tested |
| Net time saved per case | Review and correction eat into the saving |
| Run cost per case | Prompt length, retries and model tier change it |
| Volume | Usually known well; rarely the problem |

## Swing one assumption at a time

Set every assumption to its base value. Then move one at a time to its low and its high value and record the result. The assumption with the widest swing decides the case.

Worked example, yearly net value = cases × adoption × minutes saved × cost per minute − yearly cost.

- Base: 60,000 cases, 60% adoption, 4 minutes saved, 6 kr a minute, yearly cost 500,000 kr.
- Base value: 60,000 × 0.6 × 4 × 6 − 500,000 = 364,000 kr.

| Assumption | Low | High | Value at low | Value at high | Swing |
|---|---|---|---|---|---|
| Adoption | 30% | 80% | −68,000 | 652,000 | 720,000 |
| Minutes saved | 2 | 5 | −68,000 | 580,000 | 648,000 |
| Yearly cost | 650,000 | 400,000 | 214,000 | 464,000 | 250,000 |

Adoption and minutes saved decide this case. Each can turn it negative on its own. Yearly cost cannot.

Drawn as bars sorted by swing, the widest on top, this is a tornado chart.

## A switching value turns the model into a question

HM Treasury's Green Book calls it the switching value: the value a key assumption would need to reach for the option to stop being value for money. Find it for the deciding assumption. Here, break-even adoption = yearly cost / (cases × minutes × cost per minute) = 500,000 / (60,000 × 4 × 6) = 34.7%. If the sponsor believes adoption will clear 35%, the case holds. That is a question a sponsor can answer; "is the NPV right?" is not. If the best evidence sits close to the switching value, such as 40% against 35%, treat the case as unproven and test before building.

## Test the deciding assumption first

The cheapest way to reduce uncertainty is a test aimed at the assumption that decides the case. If adoption decides, run a 4 week suggest-mode pilot with 20 users and measure use, before building integration. If minutes saved decides, time 100 real cases with and without the tool. Spending on the assumptions that cannot flip the case buys nothing.

Uncertain cases can still be funded: fund the test, then the build, as separate gates.

```visual
type: flow
caption: "Find the assumption that decides, then test that one."
nodes:
  - { id: base, label: Base case, kind: data }
  - { id: swing, label: Swing each assumption, kind: tool }
  - { id: decide, label: "Can it flip the case?", kind: gate }
  - { id: test, label: Test it first, kind: human }
  - { id: leave, label: Leave at base value, kind: end }
edges:
  - { from: base, to: swing }
  - { from: swing, to: decide }
  - { from: decide, to: test, label: yes }
  - { from: decide, to: leave, label: no }
```
