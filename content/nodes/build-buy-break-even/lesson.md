The adoption area's build, buy or configure lesson says to compare routes on total cost over three years, and that building usually wins only at high volume. This lesson turns that into numbers: a simple model of each route's yearly cost, and the volume at which they cross. With it, a build or buy debate becomes a calculation with stated assumptions.

## A simple cost model

**Buy** (or configure) usually costs per seat or per case:

$$\text{Buy per year} = \text{seats} \times \text{price per seat per month} \times 12 + \text{integration and vendor management}$$

**Build** has a large fixed part and a small variable part:

$$\text{Build per year} = \frac{\text{build cost}}{3} + \text{maintenance} + \text{cases} \times \text{run cost per case}$$

Spreading the build cost over 3 years matches the usual horizon. Maintenance covers model migrations, evaluation upkeep, fixes and the share of a platform team. It is often 20% to 50% of the build cost every year, and it is the line most business cases leave out.

## A worked example

A bank wants AI help for drafting customer letters.

- Buy: 400 kr per seat a month.
- Build: 1,800,000 kr to build, 600,000 kr a year to maintain, and 0.50 kr in model cost per letter. Each user writes about 2,000 letters a year.

For 300 users:

- Buy: 300 × 400 × 12 = 1,440,000 kr a year.
- Build: 1,800,000 / 3 + 600,000 + 300 × 2,000 × 0.50 = 600,000 + 600,000 + 300,000 = 1,500,000 kr a year.

They are almost equal. The break-even, worked out below, is about 316 users: below it buying is cheaper, above it building is. For 1,000 users, buying costs 4,800,000 kr and building 2,200,000 kr.

## The break-even

Set the two equal and solve for seats:

$$\text{seats} = \frac{\text{build cost}/3 + \text{maintenance}}{12 \times \text{price per seat} - \text{cases per seat} \times \text{run cost}}$$

With the numbers above: 1,200,000 / (4,800 − 1,000) ≈ 316 seats.

```visual
type: flow
caption: "Fixed cost decides where build overtakes buy."
nodes:
  - { id: seats, label: Number of users, kind: data }
  - { id: buy, label: Buy cost grows fast, kind: tool }
  - { id: build, label: Build cost grows slowly, kind: tool }
  - { id: cross, label: Break-even, kind: gate }
edges:
  - { from: seats, to: buy }
  - { from: seats, to: build }
  - { from: buy, to: cross }
  - { from: build, to: cross }
```

## What the numbers leave out

- **Fit:** a bought product that does 70% of the job may leave staff doing the rest by hand.
- **Time:** buying can go live in a quarter; building often takes two or three.
- **Risk and control:** building makes you responsible, and possibly the AI Act provider.
- **Price moves:** model prices have tended to fall, which favours build over time; licence prices may rise.
- **Team:** a build needs a team that stays to maintain it; without one, the maintenance line is not real.
- **Uncertainty:** run the calculation with low and high values for users and maintenance, and see whether the answer flips. If it flips on adoption, a short bought pilot can show real adoption before you commit.

## Toolkit: build or buy worksheet

| Line | Buy | Build |
|---|---|---|
| One-off cost | Integration, setup | Build cost |
| Yearly fixed | Vendor management | Maintenance (20% to 50% of build) |
| Yearly variable | Seats × price × 12 | Cases × run cost |
| Time to live | Months | Months |
| Fit gap | Manual work for what it cannot do | None if built well |
| Break-even users | Calculated | Calculated |
| Does the answer flip at low or high values? | | |

## Summary

- Buy costs grow with seats; build has high fixed cost and low cost per case.
- Spread build cost over 3 years and include 20% to 50% of it each year for maintenance.
- Break-even seats = (build cost / 3 + maintenance) / (12 × seat price − cases per seat × run cost).
- Add fit, time, risk, price trends and a low-high range before deciding.
