Most saving is not one lump sum but a steady stream: a monthly transfer to a fund, a pension contribution with every
pay cheque. This lesson builds the formula for what such a stream grows to, straight from the geometric series, and
shows how much of a long-run balance is growth rather than deposits.

## The set-up

You deposit the same amount $\mathrm{PMT}$ at the end of each period for $n$ periods, and the balance earns $r$ per period. The
deposit made at the end of the last period has not grown; the one before it has grown once; the first has grown
$n - 1$ times. Reading from the newest to the oldest,

$$\mathrm{FV} = \mathrm{PMT} + \mathrm{PMT}(1 + r) + \mathrm{PMT}(1 + r)^2 + \cdots + \mathrm{PMT}(1 + r)^{n-1}$$

## The derivation

This is a geometric series with first term $a = \mathrm{PMT}$, ratio $q = 1 + r$ and $n$ terms. Its sum is $a(q^n - 1) \div (q - 1)$, and
$q - 1 = r$, so

$$\mathrm{FV} = \mathrm{PMT} \times \frac{(1 + r)^n - 1}{r}$$

The fraction $((1 + r)^n - 1) \div r$ is the *annuity factor*: the value at the end of $n$ periods of 1 krone deposited every
period. At 5% for 10 years it is 12.578, so 1,000 kr a year grows to 12,578 kr.

If $r = 0$, the formula divides by zero, but the series is simply $n \times \mathrm{PMT}$: no growth, just the deposits.

## Deposits at the start of each period

If each deposit is made at the *start* of the period, every deposit grows for one more period. The whole series is
multiplied by $1 + r$:

$$\mathrm{FV}_{\text{start}} = \mathrm{PMT} \times \frac{(1 + r)^n - 1}{r} \times (1 + r)$$

At 5% for 10 years, 1,000 kr at the start of each year gives 13,207 kr instead of 12,578 kr. Note what does *not*
change: the number of deposits is still $n$. The difference is timing, not count.

## A realistic example

You save 2,000 kr a month for 30 years in a fund returning 6% a year. The deposits are monthly, so everything must be
monthly (the matching-periods lesson):

- $r = 1.06^{1/12} - 1 = 0.4868\%$ a month,
- $n = 30 \times 12 = 360$.

$$\mathrm{FV} = 2{,}000 \times \frac{1.004868^{360} - 1}{0.004868} = 1{,}949{,}026 \text{ kr}$$

You paid in 720,000 kr. The other 1,229,026 kr, 63% of the balance, is growth. Using the nominal reading
(0.5% a month) instead gives 2,009,030 kr: the 60,000 kr difference comes entirely from how the 6% was converted.

## How the balance is built

Two features of the formula drive almost every savings decision:

- **Time is the strongest lever.** The annuity factor grows faster than $n$ because each extra period adds a deposit *and* a period of growth on everything already there. Saving 2,000 kr a month for 40 years instead of 30 at the same 6% gives about 3.8 million kr instead of 1.9 million: a third more deposits, twice the balance.
- **The rate matters more the longer you save.** Over 5 years the deposits dominate and the rate barely matters. Over 30 years, 1 percentage point more a year raises the result by roughly a fifth.

## Where the formula stops

The formula assumes a constant deposit, a constant rate and no withdrawals. Deposits that rise with your salary, taxes
that depend on the balance, or yearly limits on how much may be deposited all break the geometric series. For those
you add the periods up one by one in a simulation, the subject of a later rung.

## Summary

- Deposits at the end of each period: $\mathrm{FV} = \mathrm{PMT} \times ((1 + r)^n - 1) \div r$, a geometric series with ratio $1 + r$.
- Deposits at the start: multiply by 1 + r. The count of deposits stays n.
- Match the period to the deposits: monthly deposits need a monthly rate and n in months.
- Over long horizons most of the balance is growth, so time and rate dominate.
