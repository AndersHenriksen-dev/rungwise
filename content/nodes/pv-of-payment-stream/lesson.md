The last lesson asked what a stream of payments grows to. This one asks what a stream is worth *today*. The answer
gives two of the most useful formulas in personal finance at once: the payment on a loan, and how much you can
withdraw each year from a pot of savings until it runs out.

## The present value of a stream

You receive $\mathrm{PMT}$ at the end of each period for $n$ periods, and money is worth $r$ per period to you. Discount each
payment to today and add them:

$$\mathrm{PV} = \mathrm{PMT}(1 + r)^{-1} + \mathrm{PMT}(1 + r)^{-2} + \cdots + \mathrm{PMT}(1 + r)^{-n}$$

This is a geometric series with first term $\mathrm{PMT}(1 + r)^{-1}$, ratio $(1 + r)^{-1}$ and $n$ terms. Summing it (or, faster,
discounting the future-value formula by $(1 + r)^n$) gives

$$\mathrm{PV} = \mathrm{PMT} \times \frac{1 - (1 + r)^{-n}}{r}$$

At 5%, ten yearly payments of 1,000 kr are worth 7,722 kr today, against 10,000 kr in total. The later payments are
discounted most.

Check the link to the deposit formula: $\mathrm{PMT}((1 + r)^n - 1) \div r$ is the stream's value at the end; divide by $(1 + r)^n$ to
bring it to today, and you get exactly the formula above.

## Rearranged: the loan payment

A loan is a payment stream seen from the lender's side. The bank gives you $\mathrm{PV}$ today in exchange for $n$ equal payments.
The payment that makes the stream worth exactly the loan is

$$\mathrm{PMT} = \frac{\mathrm{PV} \times r}{1 - (1 + r)^{-n}}$$

A car loan of 200,000 kr over 5 years at 6% nominal a year, paid monthly, has $r = 0.5\%$ and $n = 60$:

$$\mathrm{PMT} = \frac{200{,}000 \times 0.005}{1 - 1.005^{-60}} = 3{,}867 \text{ kr a month}$$

You pay 231,994 kr in total, so 31,994 kr is interest. The split shifts over time. In the first month the interest is
$200{,}000 \times 0.005 = 1{,}000$ kr and the rest, 2,867 kr, repays the loan. As the balance falls, the interest part shrinks
and the repayment part grows. Fees are extra, which is why the total cost of a loan is compared through a figure that
includes them (ÅOP for loans).

## Rearranged again: spend-down

Retirement saving runs the same formula in reverse. You have a pot $\mathrm{PV}$, it earns $r$, and you want to withdraw the same
amount each year for $n$ years, leaving nothing. The withdrawal is the same formula as the loan payment: you are lending
the pot to your future self.

With 2,000,000 kr at a real 4% a year over 25 years,

$$\mathrm{PMT} = \frac{2{,}000{,}000 \times 0.04}{1 - 1.04^{-25}} = 128{,}024 \text{ kr a year}$$

That is in today's money.

You withdraw 3.2 million kr in total because the remaining pot keeps earning while you spend it. Using a real rate
keeps the withdrawals constant in buying power.

## Two checks

- **If $r = 0$**, the formula divides by zero; the stream is simply $n \times \mathrm{PMT}$, and the loan payment is $\mathrm{PV} \div n$.
- **As $n$ grows very large**, $(1 + r)^{-n}$ shrinks towards 0 and the payment approaches $\mathrm{PV} \times r$: you can withdraw only the return and never touch the capital. That limit, the perpetuity, is the next rung.

## What the formula assumes

A fixed payment, a fixed rate and a fixed number of periods. A variable-rate loan, withdrawals that adjust to market
returns, or an uncertain lifespan all need more than this formula; the ladder's last rungs deal with them.

## Summary

- PV of $n$ end-of-period payments: $\mathrm{PMT} \times (1 - (1 + r)^{-n}) \div r$.
- Loan payment and spend-down withdrawal: $\mathrm{PMT} = \mathrm{PV} \times r \div (1 - (1 + r)^{-n})$.
- Early loan payments are mostly interest; the split shifts towards repayment over time.
- With a real rate, spend-down withdrawals are constant in today's money.
