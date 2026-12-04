A pension projection that says "4.2 million kr at 67" is not useful until you know what 4.2 million kr will buy.
Inflation shrinks money's buying power at a compounding rate of its own, so the growth that matters for planning is
growth *after* inflation: the real return. Getting it exactly right takes one division.

## The exact real rate

Let $r$ be the nominal return and $\pi$ (pi) the inflation rate, both per year. After one year, 1 krone has grown to
$1 + r$ kroner, while the price of a basket of goods has grown from 1 to $1 + \pi$. The number of baskets you can buy has
grown by the factor $(1 + r) \div (1 + \pi)$, so the real return is

$$r_{\text{real}} = \frac{1 + r}{1 + \pi} - 1$$

At $r = 7\%$ and $\pi = 2.5\%$: $1.07 \div 1.025 - 1 = 4.39\%$. This is the percentages lesson again: undoing a factor means
dividing by it.

## The approximation and its error

Subtracting gives $r - \pi = 4.5\%$, which is close but too high. The exact formula can be written as

$$r_{\text{real}} = \frac{r - \pi}{1 + \pi}$$

So the subtraction overstates the real rate by the factor $1 + \pi$. At low inflation the error is small; at 10% inflation
and 12% nominal, subtraction says 2% and the truth is 1.82%. Use the exact form in any calculation that compounds.

## Two ways to the same answer

Grow 100,000 kr at 7% for 30 years: 761,226 kr. That is in future kroner. To express it in today's kroner, divide by
30 years of inflation, $1.025^{30} = 2.098$:

$$761{,}226 \div 2.098 = 362{,}909 \text{ kr in today's money}$$

Or grow the 100,000 kr at the real rate directly: $100{,}000 \times 1.0439^{30} = 362{,}909$ kr. Both routes agree exactly, which
is the point of the exact formula. Planning in real terms lets you think in prices you know: a target of "400,000 kr
a year in today's money" stays meaningful.

## Negative real rates

When a deposit pays less than inflation, its real return is negative, even though the balance grows in kroner. A
savings account at 2% with inflation at 3% loses $1.02 \div 1.03 - 1 = -0.97\%$ of buying power a year. Cash that earns
nothing loses the full inflation rate: at 2.5% a year, 1 krone kept for 20 years buys only $1 \div 1.025^{20} = 0.61$ of what
it buys today.

## Tax falls on the nominal return

Tax is charged on the nominal return, including the part that only keeps up with inflation. With a 27% tax taken every
year, 7% nominal becomes $0.07 \times 0.73 = 5.11\%$ after tax, and then

$$\frac{1.0511}{1.025} - 1 = 2.55\% \text{ real after tax}$$

Compare that with taxing only the real return: $4.39\% \times 0.73 = 3.20\%$. The difference, 0.65 percentage points a year,
is a tax on inflation. It is why the order matters: first tax the nominal return, then deflate. The higher inflation
is, the larger the share of a nominal return that is taxed without adding any buying power.

## Which rate goes in which formula

- Nominal amounts (a loan balance, a fixed payment in kroner) compound at nominal rates.
- Amounts meant to keep their buying power (living costs, a pension target in today's money) compound at real rates.
- Mixing the two, for example a nominal return with a target in today's kroner, overstates the outcome by the whole inflation factor.

## Summary

- Real return: $(1 + r) \div (1 + \pi) - 1$, and $r - \pi$ overstates it by the factor $1 + \pi$.
- Deflate a future amount by $(1 + \pi)^n$, or grow today's amount at the real rate; both agree.
- Cash and low-rate deposits can have negative real returns.
- Tax applies to the nominal return: tax first, then deflate.
