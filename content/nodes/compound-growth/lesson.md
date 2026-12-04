This is the first rung of the personal finance ladder, and every later rung is a variation of the formula you meet
here. The maths foundation already showed why repeated growth is a power; this lesson turns that into the tool you
will use for savings, debt and pensions, and shows how far apart the two kinds of interest drift.

## Simple interest

With *simple* interest, only the original amount earns. A deposit $\mathrm{PV}$ at rate $r$ for $n$ years earns $\mathrm{PV} \times r$ every year,
so

$$\mathrm{FV} = \mathrm{PV} \times (1 + r \times n)$$

Simple interest is rare for savings, but it appears in short loans, in some bond conventions, and, most often, in
people's heads: "5% a year for 10 years is 50%" is a simple interest thought.

## Compound interest

With *compound* interest, each year's interest is added to the balance and earns interest itself. After one year you
hold $\mathrm{PV}(1 + r)$; after two, $\mathrm{PV}(1 + r)(1 + r)$; after $n$ years

$$\mathrm{FV} = \mathrm{PV} \times (1 + r)^n$$

The four symbols are the whole vocabulary of the ladder: $\mathrm{PV}$ is the *present value* (what you have or pay now), $\mathrm{FV}$ the
*future value*, $r$ the rate per period, and $n$ the number of periods. The formula holds whenever the rate is the same
every period and nothing is added or taken out.

## How far apart they drift

Put 50,000 kr away at 6% for 30 years.

- Simple: $50{,}000 \times (1 + 0.06 \times 30) = 140{,}000$ kr.
- Compound: $50{,}000 \times 1.06^{30} = 287{,}175$ kr.

The compound balance is more than twice the simple one. The gap is the interest earned on interest, and it grows
faster every year: in year 1 both earn 3,000 kr, but in year 30 the compound balance earns 16,255 kr while the simple
one still earns 3,000 kr.

The split is worth seeing in the numbers. Of the 237,175 kr of compound growth, 90,000 kr is the simple interest
(3,000 kr a year for 30 years). The other 147,175 kr, almost two thirds, is interest on earlier interest. That share is why
starting early matters so much: the last decade of a long plan does most of the earning.

```visual
type: growth
principal: 50000
rate: 0.06
years: 30
```

## The Rule of 72 in practice

From the logarithms lesson, money doubles in about $72 \div (\text{rate in percent})$ periods. At 6% that is 12 years, so 30
years is two and a half doublings: $2^{2.5} = 5.66$, against the exact $1.06^{30} = 5.74$. The rule gives you a sanity check
in your head before you trust a spreadsheet.

It also shows what a small difference in rate does over long periods. At 4% money doubles every 18 years, at 8% every
9 years. Over 36 years the first doubles twice (4 times the money) and the second four times (16 times), so doubling the rate
quadruples the result.

## Compounding works against you too

Debt compounds the same way. Unpaid interest on a consumer loan at 18% a year doubles the debt in about 4 years. A
price index growing at 2.5% a year doubles prices in 28 years. Whenever a rate applies to a balance that includes past
rate effects, the exponent is at work.

## Checklist before using the compound formula

1. **Is the rate constant?** If returns vary, multiply the actual yearly factors instead.
2. **Do $r$ and $n$ use the same period?** A monthly balance needs a monthly rate; the next rungs show how to convert.
3. **Is the rate after tax and costs?** Taxes and fees taken out every year lower $r$ itself, which compounds. This is the subject of the next lesson.
4. **Are there deposits or withdrawals?** Then you need the deposit formulas later in the ladder.

## Summary

- Simple: $\mathrm{FV} = \mathrm{PV}(1 + rn)$, interest only on the original amount.
- Compound: $\mathrm{FV} = \mathrm{PV}(1 + r)^n$, interest on interest; the gap widens every year.
- Over long horizons, most compound growth is interest on interest, so time and rate dominate.
- Use the Rule of 72 to check results in your head.
