Every saving plan has the same five quantities: a starting pot $\mathrm{PV}$, a regular deposit $\mathrm{PMT}$, a rate $r$ per period, a
number of periods $n$ and a final balance $\mathrm{FV}$. Give any four and the fifth is fixed. Most real questions ask for the one
that is not in the formula's usual form: "how much a month?", "how many years?", "what return do I need?". This lesson
solves for each in turn.

## The master equation

With a starting pot and end-of-period deposits, the balance after $n$ periods is the pot grown plus the deposits grown:

$$\mathrm{FV} = \mathrm{PV}(1 + r)^n + \mathrm{PMT} \times \frac{(1 + r)^n - 1}{r}$$

Set $\mathrm{PV} = 0$ for pure saving, or $\mathrm{PMT} = 0$ for a lump sum. Everything below is algebra on this one line, with all
quantities in the same period (monthly deposits need a monthly rate and a count of months).

## Solving for the deposit

Move the pot's part to the left and divide by the annuity factor:

$$\mathrm{PMT} = \frac{\left(\mathrm{FV} - \mathrm{PV}(1 + r)^n\right) \times r}{(1 + r)^n - 1}$$

To reach 1,000,000 kr in 20 years at 6% a year from nothing, $\mathrm{PMT} = 1{,}000{,}000 \times 0.06 \div (1.06^{20} - 1) = 27{,}185$ kr a
year. With a starting pot of 200,000 kr, that pot alone grows to $200{,}000 \times 1.06^{20} = 641{,}427$ kr, so the deposits only
have to supply the remaining 358,573 kr: 9,748 kr a year. The head start cuts the yearly effort by almost two thirds.

## Solving for time

The unknown $n$ sits in an exponent, so logarithms bring it down. For pure saving, multiply both sides by $r \div \mathrm{PMT}$ and
add 1: $(1 + r)^n = 1 + \mathrm{FV} \times r \div \mathrm{PMT}$. Taking logarithms,

$$n = \frac{\ln(1 + \mathrm{FV} \times r \div \mathrm{PMT})}{\ln(1 + r)}$$

Saving 3,000 kr a month at 6% a year, compounded monthly (0.5% a month), towards 1,000,000 kr:

$$n = \frac{\ln(1 + 1{,}000{,}000 \times 0.005 \div 3{,}000)}{\ln(1.005)} = \frac{\ln(2.6667)}{0.0049875} = 196.7 \text{ months}$$

That is 16.4 years.

With a starting pot the same trick works if you first add $\mathrm{PMT} \div r$ to both sides, which turns the master equation into
$\mathrm{FV} + \mathrm{PMT} \div r = (\mathrm{PV} + \mathrm{PMT} \div r)(1 + r)^n$, so

$$n = \frac{\ln\left((\mathrm{FV} + \mathrm{PMT} \div r) \div (\mathrm{PV} + \mathrm{PMT} \div r)\right)}{\ln(1 + r)}$$

Starting the same plan with 200,000 kr cuts it to 139.0 months, 11.6 years. The answer is rarely a whole number:
round up, because the balance only reaches the goal at the end of a whole period.

## Solving for the rate

For a lump sum the rate has a closed form, from $\mathrm{FV} = \mathrm{PV}(1 + r)^n$:

$$r = \left(\frac{\mathrm{FV}}{\mathrm{PV}}\right)^{1/n} - 1$$

Doubling 500,000 kr in 12 years needs $2^{1/12} - 1 = 5.95\%$ a year.

With regular deposits there is no formula: $r$ appears both in the exponent and in the denominator, and no algebra
separates them. You search instead. The future value rises steadily with the rate, so you can trap the answer between a
rate that gives too little and one that gives too much, then halve the gap. This is *bisection*.

Say 2,500 kr a month for 25 years (300 months, 750,000 kr of deposits) is meant to end at 2,000,000 kr.

| Nominal annual rate, compounded monthly | Final balance |
|---|---|
| 6% | 1,732,485 kr |
| 7% | 2,025,179 kr |
| 6.5% | 1,872,091 kr |
| 6.75% | 1,946,866 kr |
| 6.875% | 1,985,569 kr |

Each step halves the interval, so after 10 steps it is 1,000 times smaller. The answer is 6.92% a year, compounded monthly. Spreadsheets
call this RATE, and calculators do the same search behind the button.

## Checking your answer

Put the solved value back into the master equation. If it does not return the other four, a period or a sign is
wrong. The most common slip is mixing a yearly rate with monthly deposits, which the matching-periods lesson covers.

## Summary

- $\mathrm{FV} = \mathrm{PV}(1 + r)^n + \mathrm{PMT}((1 + r)^n - 1) \div r$ links all five quantities; any four fix the fifth.
- $\mathrm{PMT}$ and $\mathrm{FV}$ solve with plain algebra, and $n$ with logarithms.
- The rate solves in closed form only for a lump sum; with deposits, search by bisection.
- Plug the answer back in to check it.
