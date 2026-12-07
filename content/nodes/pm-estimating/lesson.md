Every plan rests on estimates, and an estimate is a range, not a number. This lesson covers the four ways to estimate work, and the three-point method that turns a guess into an expected value with a spread. You need it before you can budget (a later lesson), because a budget is a sum of estimates.

## Four ways to estimate

The GAO Cost Estimating and Assessment Guide compares three methods in one table. A fourth, the three-point estimate, is a way of handling uncertainty in any of them.

- **Analogous (top-down).** Take a finished, similar project and scale it. If the last customer portal cost 3,200,000 kr, a portal with about 20% more screens is roughly 3,840,000 kr. Fast and cheap, but only as good as the match.
- **Parametric.** Link cost to a measurable driver, such as hours per screen or per integration. The GAO guide says parametric tools suit cases where the system lacks detailed technical definition and cost data.
- **Bottom-up (engineering build-up).** Break the work into small tasks, estimate each, and add them up. Slowest, most accurate, and only possible once the scope is defined.
- **Three-point.** For one task, ask for three numbers: a minimum, a most likely and a maximum. The GAO guide describes three-point estimates as exactly that.

Use analogous early, when little is known. Move to parametric and bottom-up as the scope firms up, and compare them: if the bottom-up total is far below the analogous one, ask why.

```visual
type: bars
format: kr
caption: "One task at 850 kr an hour: the expected cost sits above the likely cost."
bars:
  - { label: Optimistic, value: 102000 }
  - { label: Likely, value: 170000 }
  - { label: Pessimistic, value: 374000 }
  - { label: Expected, value: 192667, highlight: true }
```

## The three-point formula

Take optimistic $O$ (everything goes well), most likely $M$ and pessimistic $P$ (a bad but possible outcome, not a disaster). The PERT weighting gives an expected value and a standard deviation:

$$E = \frac{O + 4M + P}{6}, \quad \sigma = \frac{P - O}{6}$$

The most likely value gets four times the weight of each end. Because the pessimistic end is usually further from $M$ than the optimistic end, $E$ lands above $M$. That gap is the point: the single most likely number is too hopeful on average.

## Worked example

A Danish insurance company asks a developer to build an export of invoices to its accounting system. The developer estimates 120 hours if the accounting API behaves, 200 hours most likely, and 440 hours if the API is poorly documented and the data needs cleaning.

$$E = \frac{120 + 4 \times 200 + 440}{6} = 226.7 \text{ hours}, \quad \sigma = \frac{440 - 120}{6} = 53.3 \text{ hours}$$

At a loaded rate of 850 kr an hour (rate and overhead are covered in the cost baseline lesson):

- Optimistic: 120 × 850 = 102,000 kr
- Most likely: 200 × 850 = 170,000 kr
- Pessimistic: 440 × 850 = 374,000 kr
- Expected: 226.67 × 850 = 192,667 kr

The "likely" figure of 170,000 kr is 22,667 kr (26.7 hours) below the expected one. If you budget the likely value for ten tasks like this, you should expect to run over.

One standard deviation either side of $E$ is 173.3 to 280.0 hours. For a bell-shaped outcome, about two thirds of results fall in such a band. Treat it as a rough guide: real task durations are skewed.

### Adding tasks

Expected values add. Standard deviations do not: add the variances $\sigma^2$, then take the square root. A second task has $O = 40$, $M = 60$, $P = 140$ hours, so $E = 70$ and $\sigma = 16.7$. The two tasks together have $E = 296.7$ hours and

$$\sigma_{total} = \sqrt{53.3^2 + 16.7^2} = 55.9 \text{ hours}$$

The total spread (55.9) is far less than the sum of the spreads (70.0), because the tasks are unlikely to all go wrong together. That holds only if the tasks are independent. If both depend on the same API, they are not, and the true spread is wider.

## Why it matters

The method forces three habits. You write down what could go wrong (the pessimistic case). You see how wide the uncertainty is before you commit. And you can say "about 227 hours, probably between 173 and 280" instead of a single number that will be wrong. Ask the person who will do the work, and ask for the three numbers separately, so the likely case is not dragged toward the answer they think you want.

The next lesson shows the limit of this method: estimators who think hard about the details of one project are still too hopeful, on average.

## Summary

- Analogous, parametric and bottom-up estimates trade speed for detail; use the cheap ones early and the detailed ones as scope firms up.
- A three-point estimate asks for optimistic, most likely and pessimistic values.
- Expected value is $(O + 4M + P)/6$ and the standard deviation is $(P - O)/6$.
- Expected values add across tasks; for independent tasks, variances add, not standard deviations.
- The expected value sits above the most likely value when the bad case is further away than the good case.
