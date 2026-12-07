Once scope is cut to what matters, the next question is order. A team can only do one thing at a time, and the order in which it finishes things decides how much each week of waiting costs. The method here puts a price on waiting, then does the work with the highest price per week of effort first.

## Value against effort, then cost of delay

The simplest picture is a grid. Value per week of the finished work runs up the side and effort along the bottom. High value and short effort go first. Low value and long effort are candidates to stop.

```visual
type: matrix
caption: "Height is cost of delay per week (33,000 kr is the top). Distance is weeks of work."
x: { label: "Effort (weeks)", low: short, high: long }
y: { label: "Value per week", low: low, high: high }
quadrants: ["Do first", "Plan", "Fill gaps", "Stop or cut"]
items:
  - { label: Checkout fix, x: 0.06, y: 0.91 }
  - { label: Pricing page, x: 0.18, y: 0.75 }
  - { label: CRM sync, x: 0.36, y: 0.42 }
  - { label: Reports, x: 0.45, y: 0.21 }
  - { label: Intranet, x: 0.91, y: 0.09, highlight: true }
```

The grid is a first look. It does not say how much waiting costs, and it cannot compare two items in the same corner. For that you need cost of delay.

**Cost of delay** is the value lost for each unit of time a piece of work is not yet in use. It is written as kroner per week. A bug that blocks 30,000 kr of orders a week has a cost of delay of 30,000 kr a week. A tidy-up with no one waiting for it has a cost of delay near zero.

## CD3 and WSJF

When one team has limited capacity, the best order is by **CD3**, cost of delay divided by duration:

$$\text{CD3} = \frac{\text{cost of delay per week}}{\text{duration in weeks}}$$

Higher scores go first. This is one form of Weighted Shortest Job First (WSJF), a name used in the Scaled Agile Framework (SAFe). SAFe defines WSJF as relative cost of delay divided by relative job size, and builds the cost of delay from three parts: user and business value, time criticality, and risk reduction or opportunity enablement. When you cannot put a number in kroner on these, teams give each a relative score, for example 1, 2, 3, 5, 8, 13. An item scoring 8, 13 and 3 has a cost of delay score of 24. With a job size of 3, its WSJF is $24 \div 3 = 8$.

## Worked example: a Danish web shop

A web shop in Aarhus has one team and four candidate jobs. The cost of delay per week is an estimate agreed with the owner.

| Job | Cost of delay (kr/week) | Weeks | CD3 |
|---|---|---|---|
| Checkout fix | 30,000 | 1 | 30,000 |
| Pricing page | 25,000 | 2 | 12,500 |
| CRM sync | 14,000 | 4 | 3,500 |
| Reports | 7,000 | 5 | 1,400 |

Doing them in CD3 order, they finish in weeks 1, 3, 7 and 12. Each job costs its weekly delay cost times the week it finishes:

$$30{,}000 \times 1 + 25{,}000 \times 3 + 14{,}000 \times 7 + 7{,}000 \times 12 = 287{,}000 \text{ kr}$$

In the order they were requested (Reports, Checkout fix, Pricing page, CRM sync) they finish in weeks 5, 6, 8 and 12, and the total is

$$7{,}000 \times 5 + 30{,}000 \times 6 + 25{,}000 \times 8 + 14{,}000 \times 12 = 583{,}000 \text{ kr}$$

The same four jobs, the same twelve weeks of work and the same team. Ordering by CD3 saves 296,000 kr.

```visual
type: bars
format: kr
caption: "CD3 in kroner per week. The running intranet job scores 300."
bars:
  - { label: Checkout fix, value: 30000 }
  - { label: Pricing page, value: 12500 }
  - { label: CRM sync, value: 3500 }
  - { label: Reports, value: 1400 }
  - { label: Intranet, value: 300, highlight: true }
```

## The biggest win is often a stop

The shop is also part-way through an intranet redesign. It has 10 weeks left and a cost of delay of 3,000 kr a week, so its CD3 is $3{,}000 \div 10 = 300$. That is the lowest score on the list.

If the team finishes the intranet first, the four jobs above all start 10 weeks later. That costs $10 \times (30{,}000 + 25{,}000 + 14{,}000 + 7{,}000) = 760{,}000$ kr. If the intranet runs last instead, it is delayed by 12 weeks, which costs $3{,}000 \times 12 = 36{,}000$ kr. Pausing it is worth 724,000 kr.

Teams resist this because the intranet is already started, and the money spent feels lost. SAFe's description of WSJF notes that the method ignores sunk costs, calling this a basic principle of lean economics. What has been spent is spent whether you carry on or not. Only the cost of delay and the remaining duration count.

## Limits

CD3 is only as good as the estimates. Cost of delay is a guess, so test it by asking whether the ranking changes if every estimate moves by a third. If it does not, the order is safe. If it does, spend the time estimating the items that swap places.

Dependencies also matter: a low-scoring job that unlocks a high-scoring one may need to go first. The next lesson covers that.

## Summary

- Cost of delay is the value lost per week while work is not yet in use, written in kroner per week.
- CD3 is cost of delay divided by duration; WSJF is the same idea using relative scores, and higher goes first.
- In the example, CD3 order costs 287,000 kr in delay against 583,000 kr in request order, a saving of 296,000 kr.
- Work already started is judged by its remaining duration and cost of delay, not by what has been spent.
- Pausing a 300-CD3 job instead of finishing it first is worth 724,000 kr in the example.
