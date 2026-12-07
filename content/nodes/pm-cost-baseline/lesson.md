A cost baseline is the approved budget you will measure the project against: what it costs, by cost type, by month. It is built from estimates (lesson 1), adjusted for the overrun record (lesson 2), and it is the "plan" in every status report. This lesson builds one for a 12-month Danish IT project.

## What goes in

- **Labour.** Hours times a loaded hourly rate.
- **Non-labour.** Licences, hardware or cloud, external services, travel.
- **Contingency.** Money for named risks, inside the baseline.
- **Management reserve.** Money for events nobody has named, outside the baseline.

### Loaded cost, not salary

A person costs the company more than their salary. The loaded cost adds overhead: office, IT equipment, management, HR, and time that cannot be billed to the project. All numbers in this lesson are example rates, not Danish statistics.

- Salary, with pension and employer costs: 850,000 kr a year.
- Overhead at 40%: 340,000 kr.
- Loaded cost: 1,190,000 kr a year.
- Productive hours on the project: 1,400 a year (the rest is holidays, sickness, training and meetings).

$$\text{loaded rate} = \frac{1{,}190{,}000}{1{,}400} = 850 \text{ kr per hour}$$

Pricing with the salary alone (850,000 / 1,400 = 607 kr an hour) underbudgets labour by 29%. In the Danish state model, internal salary costs must be included in project expenses when the expected total cost is 15 mio. kr. or more.

## Contingency against management reserve

The two pots answer different questions.

**Contingency** covers known risks. Build it from the risk register, as probability times impact. The Danish state IT project model says its risk reserve ("risikopulje") is sized from concrete risks and is not a general buffer. The GAO cost guide adds that a three-point method gives a recommended contingency covering quantified risks and some uncertainty. It also shows the choice of confidence level: in its example, the 50% level is 140 million USD above the point estimate, and the 80% level about 320 million USD above.

**Management reserve** is held back by management and not assigned to any task. NASA's glossary says it is not part of the performance measurement baseline, and its handbook says unquantifiable risks should be considered when sizing it. It covers the events nobody listed. The project manager cannot spend it without the steering group's approval. Names differ between organisations, so write down which pot the project manager may spend and which needs approval.

## Worked example

The project needs 5,600 hours of work (48 person-months). Risks on the register:

| Risk | Chance | Impact | Expected |
|---|---|---|---|
| Bank interface changes late | 30% | 800,000 kr | 240,000 kr |
| Key developer leaves | 20% | 500,000 kr | 100,000 kr |
| Data migration needs rework | 10% | 800,000 kr | 80,000 kr |

The baseline then adds up as:

- Labour: 5,600 × 850 = 4,760,000 kr
- Non-labour: licences 360,000, cloud 240,000, external security test 150,000 = 750,000 kr
- Base estimate: 5,510,000 kr
- Contingency: 240,000 + 100,000 + 80,000 = 420,000 kr
- **Baseline (budget at completion): 5,930,000 kr**
- Management reserve, held by the steering group: 300,000 kr (about 5% of the baseline)
- Total funding requested: 6,230,000 kr

The budget at completion (BAC) is the sum of all budgets allocated to the project. Management reserve sits above it, so it is not in the BAC.

## Phasing: the time-phased budget

The baseline must say when money is spent, because you will compare actual cost with the plan each month. NASA describes the performance measurement baseline as the time-phased budget for all authorised work, and planned value as the budget for work scheduled in a period.

Spend follows the work, so it starts slowly, peaks mid-project and tapers off. Here the team grows from 2 people to a peak of 6 and shrinks again. Share of the baseline by month, M1 to M12: 3, 4, 6, 8, 10, 12, 13, 12, 10, 8, 8 and 6 per cent (100% in total). The running total is the S-curve:

```visual
type: lines
format: kr
caption: "Cumulative planned spend over 12 months against the 5,930,000 kr baseline."
xLabels: [M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12]
series:
  - { label: Planned, values: [177900, 415100, 770900, 1245300, 1838300, 2549900, 3320800, 4032400, 4625400, 5099800, 5574200, 5930000], highlight: true }
  - { label: BAC, values: [5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000, 5930000], dashed: true }
```

After month 6 the plan says 43% of the baseline, or 0.43 × 5,930,000 = 2,549,900 kr, should be spent. That number is the planned value at month 6, which the earned value lessons use.

## Why it matters

A baseline with salary-only rates is too low from day one. A baseline with a flat 20% added to everything hides which risks you are paying for. And a baseline with no time phasing cannot tell you in March whether you are on plan. Keep contingency visible, keep reserve separate, and update both only through change control.

## Summary

- Build the baseline from labour at a loaded rate, non-labour costs, contingency and, outside it, a management reserve.
- Loaded rate is loaded cost over productive hours: 1,190,000 / 1,400 = 850 kr an hour in the example.
- Contingency is sized from named risks (probability times impact); management reserve is for events nobody has named.
- The baseline (BAC) in the example is 5,930,000 kr; with reserve the funding is 6,230,000 kr.
- Phasing spend by month gives the S-curve, and the planned value at any month to compare against.
