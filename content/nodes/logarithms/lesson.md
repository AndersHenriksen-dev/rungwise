Exponents answer "what does this grow to?" Roots answer "at what rate?" The third question, "how long will it
take?", needs logarithms, because the unknown sits in the exponent. Logarithms also explain the Rule of 72 and why
long-run price charts are drawn on a log scale.

## The definition

A logarithm is an exponent. For a base $b > 0$ with $b \neq 1$,

$$\log_b(x) = y \quad \text{means} \quad b^y = x$$

So $\log_{10}(1{,}000) = 3$ because $10^3 = 1{,}000$, and $\log_2(32) = 5$ because $2^5 = 32$. The logarithm only exists for $x > 0$: no
power of a positive base is zero or negative.

Two bases matter in practice. $\log_{10}$ is the *common logarithm*. $\ln$ is the *natural logarithm*, with base $e \approx 2.71828$,
the base that appears whenever growth is continuous. Calculators and spreadsheets have both, and for solving
equations either works.

## The rules come from exponent rules

Because logarithms are exponents, each exponent rule has a logarithm twin:

| Exponents | Logarithms |
|---|---|
| $b^m \times b^n = b^{m+n}$ | $\log(xy) = \log x + \log y$ |
| $b^m \div b^n = b^{m-n}$ | $\log(x \div y) = \log x - \log y$ |
| $(b^m)^k = b^{mk}$ | $\log(x^k) = k \times \log x$ |

The third rule is the one that does the work: it brings an exponent down to the ground, where ordinary algebra can
reach it.

## Solving for the number of periods

How long does 100,000 kr take to reach 250,000 kr at 6% a year? We need $n$ in

$$1.06^n = 2.5$$

Take the natural log of both sides and use the power rule:

$$\begin{aligned} n \times \ln(1.06) &= \ln(2.5) \\ n &= \frac{\ln(2.5)}{\ln(1.06)} = \frac{0.9163}{0.05827} = 15.7 \text{ years} \end{aligned}$$

In general, for growth from $\mathrm{PV}$ to $\mathrm{FV}$ at rate $r$,

$$n = \frac{\ln(\mathrm{FV} \div \mathrm{PV})}{\ln(1 + r)}$$

The answer is rarely a whole number. With yearly compounding the balance first passes 250,000 kr at the end of year
16, since after 15 years it is only 239,656 kr.

## Doubling time and the Rule of 72

Doubling means $\mathrm{FV} \div \mathrm{PV} = 2$, so the doubling time is

$$n = \frac{\ln 2}{\ln(1 + r)}$$

For small $r$, $\ln(1 + r)$ is close to $r$ (at 5% it is 0.0488). With $\ln 2 = 0.693$, this gives $n \approx 0.693 \div r$, or
$69.3 \div (r \text{ in percent})$. Practitioners use 72 instead of 69.3 for two reasons: 72 divides evenly by 2, 3, 4, 6, 8, 9
and 12, and because ln(1 + r) falls further below r as r grows, the larger numerator is more accurate for the rates
people actually quote. Checking at 8%: $\ln 2 \div \ln 1.08 = 9.01$ years, against $72 \div 8 = 9.0$.

The rule also runs the other way: money that doubles in 10 years has grown at about 7.2% a year. And it works for
costs. At 2.5% inflation, prices double in 28 years (the rule says 28.8).

## Why log scales

On an ordinary chart, a fund that grows 7% a year bends upwards ever more steeply, and a 20% fall early in the chart looks
tiny next to a 20% fall late in it, because the base is larger. On a log scale the vertical distance between two values is
$\log(b) - \log(a) = \log(b \div a)$, which depends only on the ratio. Equal percentage changes then look equal, and steady
compound growth becomes a straight line. Any time you compare growth over decades, ask which scale the chart uses.

## Summary

- log_b(x) is the exponent that turns b into x; it exists only for x > 0.
- $\log(x^k) = k \log x$ brings an unknown exponent down so you can solve for it.
- Time to grow from $\mathrm{PV}$ to $\mathrm{FV}$ at rate $r$: $n = \ln(\mathrm{FV} \div \mathrm{PV}) \div \ln(1 + r)$.
- Doubling time is $\ln 2 \div \ln(1 + r)$, close to $72 \div (\text{rate in percent})$.
- On a log scale, equal vertical steps are equal percentage changes.
