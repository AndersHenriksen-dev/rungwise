A year-by-year table with 5% every year gives one answer. Markets do not deliver 5% every year; they deliver +25%, −12%,
+8% in an order no one knows in advance. The previous lesson showed that with money flowing out, that order changes the
result. Monte Carlo simulation turns this from a worry into a number: run the table thousands of times, each with
returns drawn at random, and look at the spread of outcomes.

## The method

1. Choose a model for one year's return. The simplest is a normal distribution with a mean and a standard deviation, for example a real mean of 5% and a standard deviation of 15%, roughly the scale of a global share portfolio.
2. Draw 30 random returns from it and run the year-by-year table with them. That is one *path*.
3. Repeat for 10,000 paths.
4. Summarise: the share of paths that meet the goal, and percentiles of the end balance.

Nothing in the table changes. Only the return column is random, and everything else (deposits, withdrawals, costs,
tax) stays as you built it.

## A retirement example

A pot of 5,000,000 kr pays 200,000 kr a year in today's money (4% of the starting pot) for 30 years, with real returns
drawn from the 5% and 15% model above. The smooth path, 5% every year, ends with 8.3 million kr. It looks comfortable.

10,000 random paths say something different:

| Yearly withdrawal | Paths that last 30 years | 10th percentile end | Median end |
|---|---|---|---|
| 150,000 kr (3%) | 92% | 0.3 million kr | 7.3 million kr |
| 200,000 kr (4%) | 77% | 0 kr | 4.2 million kr |
| 250,000 kr (5%) | 60% | 0 kr | 1.4 million kr |

At 4%, nearly one path in four runs out before year 30, and the typical failure comes in year 23. The median ends at
half the smooth path's result. The figures come from one seeded run and move by about a percentage point between runs.

## Why the median falls short of the smooth path

The mean return is 5%, but a path compounds at its *geometric* return, which is lower when returns vary. A good
approximation is

$$\text{geometric} \approx \text{arithmetic} - \frac{\sigma^2}{2}$$

With $\sigma = 15\%$, that is $5\% - 0.0225 \div 2 = 3.9\%$. This is *volatility drag*: a +15% year followed by a −15% year leaves
$1.15 \times 0.85 = 0.9775$, a loss of 2.25%. Running the smooth table at 3.9% instead of 5% gives 4.7 million kr, close to the
simulated median.

## Sequence risk

Two paths with the same returns in a different order can end far apart when money is withdrawn. Losses early in
retirement force the retiree to sell more units at low prices to fund each withdrawal, and those units miss the
recovery. This is *sequence-of-returns risk*. It is largest in the years just before and after retirement, when the pot
is biggest and the withdrawals begin.

A saver feels it the other way round: a crash early in a 30-year plan hurts little, because little money is invested
and the deposits buy cheaply. A crash in the last five years hits the largest balance. For a saver putting in 24,000 kr
a year for 30 years under the same model, the 10th, 50th and 90th percentiles are 0.73, 1.37 and 2.71 million kr. The
smooth path, 1.59 million kr, sits above the median for the same volatility drag reason.

## Reading the output honestly

- **A success rate is not a guarantee.** "77% of paths last 30 years" is a statement about the model, not the future.
- **The model is a choice.** Real returns have fatter tails than the normal distribution, and years are not independent. Different, defensible assumptions can move success rates by 10 percentage points or more.
- **Simulation noise.** With $N$ paths, the success rate has a standard error of about $\sqrt{p(1 - p) \div N}$. At $p = 0.77$ and $N = 10{,}000$ that is 0.4 percentage points, so 77% and 78% are the same answer.
- **Plans can adapt.** Real retirees cut spending after bad years. A rule that does so in the table, for example withdrawing 4% of the current balance instead of a fixed amount, never runs out but makes income vary.

## Summary

- Monte Carlo runs the year-by-year table many times with random returns and reports the spread.
- Variance lowers the compound growth rate: $\text{geometric} \approx \text{arithmetic} - \sigma^2 \div 2$.
- With withdrawals, bad years early do the most damage: sequence risk.
- Treat success rates as model outputs, check their noise, and test simple spending rules.
