"The fund averaged 3.6% a year" sounds like a single fact. It is not: there are two averages of a return series, they
answer different questions, and the gap between them grows with how much the returns swing. This lesson ties the
growth factors of the first lesson to the roots of the second and gives the gap a size.

## Two averages

Take five yearly returns: +10%, −5%, +20%, −15%, +8%.

The **arithmetic mean** adds them and divides by the count:

$$A = \frac{0.10 - 0.05 + 0.20 - 0.15 + 0.08}{5} = 3.60\%$$

The **geometric mean** asks which steady return, repeated every year, would give the same end result. The total
growth factor is

$$1.10 \times 0.95 \times 1.20 \times 0.85 \times 1.08 = 1.1512$$

so 100,000 kr became 115,117 kr. The steady yearly factor is the fifth root of that total:

$$G = 1.1512^{1/5} - 1 = 2.86\%$$

In general, for $n$ returns $r_1, \ldots, r_n$,

$$A = \frac{r_1 + \cdots + r_n}{n}, \quad G = \left((1 + r_1) \times \cdots \times (1 + r_n)\right)^{1/n} - 1$$

The geometric mean is the *compound annual growth rate*: invest at 2.86% for five years and you also end at 115,117
kr. Investing at the arithmetic 3.60% would give 119,344 kr, money nobody actually had.

## Why G is never above A

The two are equal only when every return is the same. Otherwise G is smaller, and the cleanest way to see why is the
extreme case: +50% then −50%. The arithmetic mean is 0%. The factors are $1.5 \times 0.5 = 0.75$, so you lost a quarter, and
the geometric mean is $\sqrt{0.75} - 1 = -13.4\%$ a year.

The loss comes from the asymmetry you met in the first lesson: the fall acts on the larger base the rise created.
Swings in either direction always cost something, which is a special case of a general result (the inequality of
arithmetic and geometric means) that holds for any set of positive numbers.

## The size of the gap: volatility drag

How much lower is G? For returns that are not too large, a good approximation is

$$G \approx A - \frac{\sigma^2}{2}$$

where $\sigma$ is the standard deviation of the returns: the square root of the average squared distance from $A$. For the
five returns above, $\sigma = 12.2\%$, so $\sigma^2 \div 2 = 0.0075$ and

$$G \approx 3.60\% - 0.75\% = 2.85\%$$

close to the exact 2.86%. The term $\sigma^2 \div 2$ is called *volatility drag*. It explains two things that surprise people:

- Two funds with the same arithmetic average do not end with the same money. The steadier one ends ahead.
- Drag grows with the *square* of volatility. Doubling $\sigma$ from 15% to 30% raises the drag from about 1.1 to 4.5 percentage points a year.

The approximation comes from the logarithm: $\ln(1 + r) \approx r - r^2 \div 2$ for small $r$, and $G$ is built from the average of
$\ln(1 + r_i)$. For large swings, such as ±50%, use the exact formula.

## Which average to use

- **Describing what happened.** Use G. It is the only one that reproduces the actual end balance, and it is what fund reports call annualised return.
- **One year ahead.** If each year's return is drawn from the same spread of outcomes, the expected return of next year is the arithmetic mean. That is why the arithmetic mean appears in models of a single period.
- **Planning long-term wealth.** A typical (median) outcome over many years grows at roughly G, not A. A plan built on the arithmetic average overstates what a typical investor ends with, and the error compounds.

The last point returns in the ladder's final node, where the formulas give way to simulation and the whole spread of
outcomes matters, not just one number.

## Summary

- Arithmetic mean A: add the returns and divide. Geometric mean G: multiply the factors, take the n-th root, subtract 1.
- $G$ reproduces the real end balance; $A$ does not. $G \le A$, with equality only for constant returns.
- $G \approx A - \sigma^2 \div 2$: volatility drag grows with the square of the swings.
- Report and plan with G; use A only for a single period ahead.
