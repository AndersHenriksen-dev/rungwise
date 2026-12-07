The business case depends less on how often a model is wrong than on what each kind of error costs. A false flag on 5% of transactions may cost a few analyst minutes; missing 1% of fraud may cost millions.

## Every error is a false alarm or a miss

For any yes or no decision, such as "is this complaint urgent?", the model can be wrong in two directions.

| | Truly yes | Truly no |
|---|---|---|
| Model says yes | Right (true positive) | False alarm (false positive) |
| Model says no | Miss (false negative) | Right (true negative) |

- A **false alarm** usually costs review time, friction or an annoyed customer.
- A **miss** usually costs more: a late answer to an urgent case, fraud paid out, a breach not reported.

The two costs are almost never equal. Treating them as equal, by reporting only accuracy, hides the case.

## Weight each error rate by its cost

Expected error cost per case = false alarm rate × cost of a false alarm + miss rate × cost of a miss.

Here the rates are shares of all cases. Worked example, complaint triage with 40,000 complaints a year:

- The model raises false alarms on 4% of complaints. Each costs 10 minutes of a handler at 6 kr a minute: 60 kr.
- It misses an urgent complaint on 0.5% of all complaints. Each miss costs about 3,000 kr in compensation, rework and supervisory exposure.
- Per case: 0.04 × 60 + 0.005 × 3,000 = 2.40 + 15 = 17.40 kr.
- Per year: 40,000 × 17.40 = 696,000 kr.

The misses are 1 in 9 of all errors but 86% of the cost. That tells you where to spend effort.

## Compare with today's errors, not with zero

People make errors too. Price today's errors the same way. If handlers today miss an urgent complaint on 1% of all complaints and raise false alarms on 2%, the human cost is 0.02 × 60 + 0.01 × 3,000 = 31.20 kr per case. The model at 17.40 kr is better, even though it raises twice as many false alarms.

## The business sets the threshold

Most models give a score, and someone chooses the threshold above which the answer is yes. A lower threshold catches more true cases but raises more false alarms. The right threshold is the one with the lowest expected cost, and it moves when the costs move. Engineers can draw the curve; the business owner must supply the two costs. When a miss costs 50 times a false alarm, the threshold should sit low.

## Customer harm counts even when it is cheap

Some errors cost the bank; others cost the customer, such as a wrong rejection. A case that is cheap for the bank but harms customers fails fairness tests and, for decisions about people, may breach GDPR Article 22 or consumer rules. Record who bears each error, not only its price. NIST's AI RMF asks teams to weigh harms to people, organisations and ecosystems, not only the organisation's own losses.

```visual
type: flow
caption: "Price each error, then choose the threshold with the lowest total."
nodes:
  - { id: rates, label: Error rates from tests, kind: data }
  - { id: costs, label: Cost of each error, kind: data }
  - { id: calc, label: Expected cost per case, kind: tool }
  - { id: base, label: Compare with today, kind: gate }
  - { id: set, label: Set the threshold, kind: end }
edges:
  - { from: rates, to: calc }
  - { from: costs, to: calc }
  - { from: calc, to: base }
  - { from: base, to: set }
```
