## Formulas

$$P = p^n$$

$P$ is the run success rate, $p$ the success rate of one step, $n$ the number of steps.

$$p = T^{1/n}$$

This is the per-step rate needed for a target run success $T$.

$$1 - p_\text{eff} = (1 - p)((1 - c) + c(1 - p))$$

This is the step failure rate with one check that catches a share $c$ of errors and one retry.

## Quick numbers

| Per step $p$ | 5 steps | 20 steps | 100 steps |
|---|---|---|---|
| 0.99 | 95.1% | 81.8% | 36.6% |
| 0.95 | 77.4% | 35.8% | 0.6% |
| 0.90 | 59.0% | 12.2% | 0.003% |

## Rules

- For $p$ near 1, $p^n \approx e^{-n(1 - p)}$.
- Fewer steps and louder errors beat better prompts on long paths.
