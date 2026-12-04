"How much do I need so that I can live off the returns and never touch the capital?" is one of the most common
financial-independence questions. The answer is a stream of payments that never ends, a *perpetuity*, and its formula
is the simplest in the ladder. Its assumptions are also the easiest to forget.

## The formula

Take the present value of a payment stream, $\mathrm{PMT} \times (1 - (1 + r)^{-n}) \div r$, and let $n$ grow without limit. For any $r > 0$,
$(1 + r)^{-n}$ shrinks towards zero, so

$$\mathrm{PV} = \frac{\mathrm{PMT}}{r} \quad \text{or, turned around,} \quad \mathrm{PMT} = \mathrm{PV} \times r$$

The second form is the intuition: if the pot earns $r$ every year and you take out exactly that return, the pot never
shrinks and the payment never stops. An infinite number of payments has a finite value because each later payment is
discounted more; the geometric series converges.

Example: 5,000,000 kr earning 3.5% a year supports 175,000 kr a year forever. To support 400,000 kr a year at 3.5%,
you need $400{,}000 \div 0.035 = 11.4$ million kr.

## Real or nominal? It matters enormously

If $r$ is a *nominal* return and you take all of it out, the pot stays constant in kroner while prices rise. Your
payment and your capital both lose buying power every year. After 30 years at 2.5% inflation, both buy less than half
of what they did at the start.

To keep the payment's buying power constant, use a **real** rate: withdraw $\mathrm{PV} \times r_{\text{real}}$, and let the rest of the nominal
return stay in the pot to keep up with prices. At 6% nominal and 2.5% inflation, the real rate is 3.4%, so a pot of
5 million kr supports about 171,000 kr a year in today's money, not 300,000 kr.

## The growing perpetuity

A payment that starts at $\mathrm{PMT}$ and then grows at a rate $g$ every year, forever, is worth

$$\mathrm{PV} = \frac{\mathrm{PMT}}{r - g} \quad \text{for } r > g$$

Here $\mathrm{PMT}$ is the first payment, one period from now. Growing payments are worth more than level ones, and the value
explodes as $g$ approaches $r$. At $r = 4\%$ and $g = 2\%$, the first 100,000 kr payment of a growing stream is backed by a value
of $100{,}000 \div 0.02 = 5$ million kr: twice the 2.5 million kr of a level stream.

If the payments grow with inflation and $r$ is nominal, the growing perpetuity gives the same answer as a level
perpetuity at the real rate, up to the small difference between $r - \pi$ and the exact real rate.

## How long is "forever"?

A perpetuity's value is mostly in its first decades. At 4%, payments in the first 25 years make up $1 - 1.04^{-25} = 62\%$
of the total value, and the first 50 years 86%. That is why the perpetuity is a useful ceiling for long retirements:
a 40-year spend-down at 4% allows about 26% more spending than living off the growth forever, so leaving the
capital intact costs little extra if the return holds.

## The assumptions to check

1. **A constant return.** Real portfolios swing. A bad year early in retirement, with withdrawals on top, can shrink the pot so much that the "safe" withdrawal no longer is. This is sequence-of-returns risk, in the ladder's last rung.
2. **A return after tax and costs.** Fund costs and yearly taxes come out of r before anything is withdrawable.
3. **The right rate type.** A nominal rate with a target in today's money overstates what you can spend.

## Summary

- Perpetuity: $\mathrm{PV} = \mathrm{PMT} \div r$; withdraw $\mathrm{PV} \times r$ and the pot never shrinks.
- Use a real rate to keep the payment's buying power constant.
- Growing perpetuity: $\mathrm{PV} = \mathrm{PMT} \div (r - g)$, only for $r > g$.
- Most of a perpetuity's value comes from its first few decades, so it is a good ceiling for long spend-downs.
