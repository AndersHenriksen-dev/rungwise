The rate in $\mathrm{FV} = \mathrm{PV}(1 + r)^n$ must be the rate you actually keep. Tax is the largest thing that comes between the
return an investment earns and the return you keep, and *when* the tax is paid matters almost as much as how high it
is. This lesson sets up the maths; the Danish layer later fills in the real rates and rules.

## Tax taken every year

Suppose a return $r$ is taxed at rate $t$ every year, and the tax is paid out of the balance. Of each krone of return you
keep $1 - t$, so your balance grows by $r(1 - t)$ each year, and after $n$ years

$$\mathrm{FV} = \mathrm{PV} \times \left(1 + r(1 - t)\right)^n$$

The after-tax rate $r(1 - t)$ simply replaces $r$ in the formula. At 7% before tax and a 27% tax rate, you keep
$0.07 \times 0.73 = 5.11\%$ a year.

## Tax taken once, at the end

Now suppose the same return is taxed only when you sell, after $n$ years, at the same rate $t$. The balance compounds at
the full $r$, and then tax is charged on the gain:

$$\mathrm{FV} = \mathrm{PV}(1 + r)^n - t \times \left(\mathrm{PV}(1 + r)^n - \mathrm{PV}\right)$$

Compare the two for 100,000 kr at 7% for 30 years with $t = 27\%$:

| | End value after tax |
|---|---|
| Taxed every year | 445,986 kr |
| Taxed once at the end | 582,695 kr |
| No tax at all | 761,226 kr |

The tax rate is the same in both rows, yet deferring the tax leaves 136,709 kr more. The reason is that the money
that would have gone to tax each year stays invested and compounds. In effect the tax authority lends you the tax
interest-free until you sell.

Turned into a yearly rate, deferral gives $(582{,}695 \div 100{,}000)^{1/30} - 1 = 6.05\%$ a year, against 5.11% when taxed
yearly. The gap between the two grows with the return, the tax rate and above all the horizon.

## Why the yearly-tax drag compounds

It is tempting to think a 27% tax simply takes 27% of the final gain. That is exactly true only when tax is paid once,
at the end. With yearly tax, the 27% is taken from every year's return, and each lost krone would have compounded for
the rest of the period. Over 30 years the yearly-taxed investor keeps 52% of the pre-tax gain, not 73%:

$$\frac{445{,}986 - 100{,}000}{761{,}226 - 100{,}000} = 0.52$$

## Losses, deductions and debts

The same logic runs in reverse:

- If interest you *pay* is deductible at rate t, its after-tax cost is r(1 − t). A loan at 5% with a 25% deduction costs 3.75% after tax.
- If a loss can be offset against gains, the tax saving shrinks the loss by the factor $(1 - t)$.

Always compare like with like: an after-tax saving rate against an after-tax borrowing cost.

## What the Danish rules decide

In Denmark the two tax patterns above are called *lagerbeskatning* (tax every year on the change in value, whether or
not you sell) and *realisationsbeskatning* (tax when you sell). Which one applies depends on what you hold and where
you hold it, and the rate depends on the kind of income. Those rules, with official sources, are the subject of the
Danish nodes. The maths you need for all of them is in this lesson.

## Summary

- Yearly tax at rate $t$: grow at $r(1 - t)$, so $\mathrm{FV} = \mathrm{PV}(1 + r(1 - t))^n$.
- Tax once at the end: $\mathrm{FV} = \mathrm{PV}(1 + r)^n - t \times \text{gain}$. Deferral keeps the tax invested and wins at the same rate.
- The drag of yearly tax compounds, so it takes more than $t$ of the final gain.
- Deductible costs are r(1 − t) after tax; compare after-tax rates on both sides.
