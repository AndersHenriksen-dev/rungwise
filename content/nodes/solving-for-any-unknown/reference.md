## Master equation

$$\text{FV} = \text{PV}(1 + r)^n + \text{PMT} \times \frac{(1 + r)^n - 1}{r}$$

Any four of $\text{PV}$, $\text{PMT}$, $r$, $n$, $\text{FV}$ fix the fifth. Keep all in the same period.

| Unknown | How |
|---|---|
| Deposit | $\text{PMT} = \frac{(\text{FV} - \text{PV}(1 + r)^n) \times r}{(1 + r)^n - 1}$ |
| Periods, no pot | $n = \frac{\ln(1 + \text{FV} \times r \div \text{PMT})}{\ln(1 + r)}$ |
| Rate, lump sum | $r = (\text{FV} \div \text{PV})^{1/n} - 1$ |
| Rate, with deposits | Bisection: bracket the answer and halve the gap |

Round $n$ up. Put the answer back into the master equation to check it.
