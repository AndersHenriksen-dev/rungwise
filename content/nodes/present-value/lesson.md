Compounding answers "what will this be worth later?" Discounting answers the reverse: "what is a future amount worth
today?" It is the tool for every choice between money now and money later, from a bonus paid out in instalments to
whether a pension payment in 30 years is worth giving up spending today.

## Running the formula backwards

From $\mathrm{FV} = \mathrm{PV}(1 + r)^n$, divide both sides by $(1 + r)^n$:

$$\mathrm{PV} = \frac{\mathrm{FV}}{(1 + r)^n} = \mathrm{FV} \times (1 + r)^{-n}$$

The factor $(1 + r)^{-n}$ is the *discount factor*. It is the negative exponent from the maths foundation, put to work:
growth run backwards.

Example: you will receive 100,000 kr in 10 years. If you could earn 5% a year on money you hold today, the payment is
worth

$$\frac{100{,}000}{1.05^{10}} = 61{,}391 \text{ kr today}$$

The meaning is concrete: 61,391 kr invested at 5% today grows to exactly 100,000 kr in 10 years. Anyone offering you
the future payment for less than 61,391 kr today is offering a good deal; for more, a bad one.

```visual
type: discount
amount: 100000
rate: 0.05
years: 10
caption: Each step back is one more division by 1.05.
```

## The discount rate is an opportunity cost

The rate $r$ in discounting is the return you give up by waiting: what the money could earn elsewhere at similar risk.
That makes the present value depend on your alternatives.

| Discount rate | PV of 100,000 kr in 10 years |
|---|---|
| 3% | 74,409 kr |
| 5% | 61,391 kr |
| 8% | 46,319 kr |

Higher rates shrink future money faster, and the effect grows with time: at 8%, money 10 years away is worth less than
half its face value. This is why long-dated payments, such as pensions or a bond maturing in 30 years, are so
sensitive to interest rates.

## Comparing offers at different times

Money at different dates cannot be added or compared directly. Move everything to one date first; *today* is the
usual choice.

An employer offers either 105,000 kr now, or 50,000 kr now plus 60,000 kr in 3 years. At 4%:

- Offer A: 105,000 kr.
- Offer B: $50{,}000 + 60{,}000 \div 1.04^3 = 50{,}000 + 53{,}340 = 103{,}340$ kr.

Offer B pays 5,000 kr more in total, yet it is worth 1,660 kr less today. At a discount rate below about 2.9%, B
would win. The total in kroner tells you nothing until the timing is priced in.

## Several payments

A present value is additive: discount each payment by its own number of periods and add the results. Four payments
of 30,000 kr at the end of each of the next four years, at 5%, are worth

$$30{,}000 \times (1.05^{-1} + 1.05^{-2} + 1.05^{-3} + 1.05^{-4}) = 106{,}379 \text{ kr}$$

That is the value today, against 120,000 kr paid in total. Summing a long run of equal payments this way is a geometric series, and the
ladder's next rungs turn it into a closed formula.

## What discounting is not

- It is not inflation. Inflation adjusts for prices; discounting adjusts for the return you could have earned. In a real-terms plan you discount at a real rate, in a nominal plan at a nominal rate, never a mix.
- It is not a forecast. The discount rate is a choice about alternatives and risk, so state it and test what happens if it is higher or lower.

## Summary

- $\mathrm{PV} = \mathrm{FV} \div (1 + r)^n$: the amount that, invested at $r$ today, grows to $\mathrm{FV}$.
- The discount rate is what you could earn elsewhere at similar risk; higher rates and longer waits shrink PV.
- To compare amounts at different dates, move them all to one date first.
- PVs add: discount each payment separately and sum.
