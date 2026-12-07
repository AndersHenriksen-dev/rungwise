Most risk registers are a list written in week 2 and never opened again. A useful one does three things: it prices each risk in kroner, it names a person and an action for each, and it sets the size of the contingency reserve. If it does none of these, it is paperwork. GAO's cost guide describes a risk register as a document with all identified risks and, for each, the handling actions taken or planned and the estimated effect on cost and schedule if the risk happens.

## Probability times impact

Give each risk two numbers:

- **Probability** $p$: how likely it is to happen, as a percentage.
- **Impact** $I$: the extra cost in kr if it does.

The expected cost, also called the expected monetary value, is

$$E = p \times I$$

A 45% chance of a 600,000 kr problem has an expected cost of 270,000 kr. That figure never happens exactly: the problem costs 600,000 kr or nothing. But across many projects, or many risks on one project, the expected costs add up to something real.

The planning fallacy lesson explains why the probabilities are the weak spot. People rate the risks on their own project as lower than on similar past projects. Anchor each probability to how often it happened on comparable projects, not to how confident the team feels.

## An example register

A Danish region replaces a case-handling system. The baseline is 4,000,000 kr. Five risks are on the register:

| Risk | Probability | Impact | Expected cost |
|---|---|---|---|
| Data migration from the old system fails | 45% | 600,000 kr | 270,000 kr |
| Key developer leaves | 20% | 400,000 kr | 80,000 kr |
| Security review demands rework | 30% | 250,000 kr | 75,000 kr |
| Users reject the design | 10% | 700,000 kr | 70,000 kr |
| Supplier API is late | 50% | 100,000 kr | 50,000 kr |

The expected costs add up to 270,000 + 80,000 + 75,000 + 70,000 + 50,000 = 545,000 kr.

```visual
type: matrix
caption: "Probability (0 to 60%) against impact (0 to 800,000 kr). Data migration stands out."
x: { label: Probability, low: low, high: high }
y: { label: Impact, low: low, high: high }
quadrants: ["Watch", "Act now", "Accept", "Track"]
items:
  - { label: Migration, x: 0.75, y: 0.75, highlight: true }
  - { label: Key person, x: 0.33, y: 0.5 }
  - { label: Security fix, x: 0.5, y: 0.31 }
  - { label: Users reject, x: 0.17, y: 0.875 }
  - { label: API delay, x: 0.83, y: 0.125 }
```

The matrix shows where to look. The numbers show what it is worth. One risk, migration, holds 270,000 of the 545,000 kr, about 50% of the total. Time spent on the other four should be small.

## Sizing the contingency

The contingency reserve is money held for risks that are in the register. A simple first size is the sum of the expected costs: 545,000 kr, or 13.6% of the 4,000,000 kr baseline.

Treat this as a starting point with known limits. It covers the average outcome, not the bad one. If migration fails alone, it costs 600,000 kr, which is more than the whole reserve. So a reserve sized this way needs an owner who releases it only for register risks, and an agreed way to ask for more. GAO notes that cost risk and uncertainty techniques capture general future uncertainty, not rare catastrophes, so name the big ones separately.

## Four responses

For a threat, there are four responses:

1. **Avoid:** remove the cause, for instance by dropping the feature.
2. **Reduce** (also called mitigate): lower the probability or the impact.
3. **Transfer:** shift the impact to someone else, for instance through insurance or a fixed-price contract clause.
4. **Accept:** do nothing now, and set money aside in case it happens.

Choose by comparing what the response costs with the expected cost it removes. For migration, a test migration of a copy of the data in month 2 costs 60,000 kr and cuts the probability from 45% to 15%. The expected cost falls from 270,000 to 0.15 × 600,000 = 90,000 kr, a saving of 180,000 kr. Net of the 60,000 kr, the response is worth 120,000 kr, so reduce. For the API delay, with an expected cost of only 50,000 kr, accept it.

After the response, the reserve is 545,000 - 180,000 = 365,000 kr, and the 60,000 kr is added to the baseline as a planned task.

## Owners and triggers

Each risk needs an **owner**: one named person who can act on it. The project manager cannot own all five. The key person risk belongs to the line manager who controls staffing. Each risk also needs a **trigger**, a visible sign it is about to happen, such as "first test load of old data fails more than 2% of rows".

## Why a register nobody acts on is waste

A register of 40 rows with no owners costs hours to build and review, and gives false comfort. Use a simple test every month:

- Does every top risk have an owner and a dated action?
- Did any probability change since last month?
- Did a closed risk leave the list, and its reserve return to the pool?
- Did the register change a decision, such as a response bought or a scope item cut?

If the answer to the last question is always no, the register is not working. Five to ten live risks with prices beat 40 undated ones.

## Summary

- Expected cost is probability × impact; the example's five risks add up to 545,000 kr.
- A matrix shows where to look, and the kroner show how much each risk is worth.
- A first contingency is the sum of the expected costs, 13.6% of the baseline here, and it does not cover one large risk hitting alone.
- Respond by avoiding, reducing, transferring or accepting, and choose by comparing cost with the expected cost removed.
- Every live risk needs a named owner, a trigger and a dated action, or the register is waste.
