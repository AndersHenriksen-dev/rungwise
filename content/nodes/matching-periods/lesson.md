Savings plans run monthly, loans are quoted yearly, and returns are reported per year but credited daily. Every
formula in the ladder assumes that the rate r and the number of periods n use the same unit. Getting that right is
mechanical, but getting it wrong is the most common reason a spreadsheet gives a confident, wrong answer.

## The rule

Pick one period length: a month or a year, usually whatever your deposits use. Then express *both* the rate and the
count in that period. For 10 years of monthly deposits, $n = 120$ months and $r$ must be a monthly rate.

## Yearly to monthly, exactly

A yearly rate $r_y$ and a monthly rate $r_m$ describe the same growth when twelve months of growth equal one year:

$$(1 + r_m)^{12} = 1 + r_y \quad \text{so} \quad r_m = (1 + r_y)^{1/12} - 1$$

At 6% a year, $r_m = 1.06^{1/12} - 1 = 0.4868\%$ a month. Going the other way,

$$r_y = (1 + r_m)^{12} - 1$$

So 0.4% a month is $1.004^{12} - 1 = 4.91\%$ a year, not 4.8%.

The same pattern converts between any two periods: raise the factor to the ratio of the period lengths. A quarterly
rate from a yearly one uses the power 1/4; a two-year factor from a yearly one uses the power 2.

## Nominal rates: the quoting convention

Banks and loan contracts often quote a *nominal* yearly rate with a compounding frequency: "6% a year, compounded
monthly". That means the monthly rate is $6\% \div 12 = 0.5\%$, by definition. The growth over a year is then

$$1.005^{12} - 1 = 6.17\%$$

This is called the *effective* yearly rate. So there are two correct monthly rates for "6%", depending on what the
6% is:

| What 6% means | Monthly rate | Effective yearly rate |
|---|---|---|
| Effective yearly rate | 0.4868% | 6.00% |
| Nominal, compounded monthly | 0.5000% | 6.17% |

The difference looks small, but it compounds. On 250,000 kr over 10 years, the nominal reading gives 454,849 kr and
the effective one 447,712 kr: a gap of over 7,000 kr from reading one word in a contract differently.

In general, a nominal rate $j$ compounded $m$ times a year has an effective rate of $(1 + j \div m)^m - 1$. More frequent
compounding at the same nominal rate always gives a higher effective rate, but with sharply falling increments: daily
compounding of 6% gives 6.18%, barely above monthly.

## Which one do you have?

- **Fund and index returns** ("the fund returned 7% a year") are effective yearly rates. Convert with the root.
- **Loans and deposit accounts** are usually quoted as nominal rates with a frequency. The monthly rate is the quoted rate divided by the frequency. In Denmark, the total yearly cost of a loan, including fees, is shown separately as ÅOP (*årlige omkostninger i procent*).
- **Inflation** is reported as a yearly change, so treat it as effective.

When in doubt, compute the effective yearly rate of both readings and see which matches the documentation.

## Fractional periods

$n$ does not have to be whole. Growth for 18 months at 5% a year is $1.05^{1.5} = 1.0759$, and the formula needs no special
case. This is also why the answer from a logarithm, such as 15.7 years, is meaningful: it is the time at which
continuous growth would hit the target. When interest is credited only at period ends, round up to the next one.

## Summary

- Use one period for r and n; convert the rate, never just the count.
- Effective rates convert with powers: $r_m = (1 + r_y)^{1/12} - 1$ and $r_y = (1 + r_m)^{12} - 1$.
- A nominal rate $j$ compounded $m$ times has period rate $j \div m$ and effective rate $(1 + j \div m)^m - 1$.
- Fund returns are effective; quoted loan and deposit rates are usually nominal.
