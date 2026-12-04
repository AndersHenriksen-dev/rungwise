Every formula in personal finance starts here. The habit this lesson builds is simple: **turn every percentage change
into a number you multiply by.** Once you do that, chains of changes, reversals and "how much do I need to get back"
questions all become one line of arithmetic.

## A percent is a fraction

"Per cent" means "per hundred", so 7% is $7 \div 100 = 0.07$. In formulas, a rate is always written as the decimal: $r = 0.07$,
never $r = 7$. Most spreadsheet mistakes come from mixing the two.

## The growth factor

If a value $V$ grows by $r$, the new value is

$$V + V \times r = V \times (1 + r)$$

The number $(1 + r)$ is the *growth factor*. A 7% rise is a factor of 1.07; a 7% fall is a factor of 0.93, because
$r = -0.07$. The factor says what fraction of the old value you end up with: 1.07 means 107% of what you had.

The payoff is that **successive changes multiply.** A fund that gains 20% and then loses 20% has a combined factor of

$$1.20 \times 0.80 = 0.96$$

so it is down 4%, not flat. Changes do not add, because the second change acts on a different base: the 20% loss is
taken from 120, not from 100. This is the single most useful fact in the whole maths foundation, and the reason a
volatile investment can lose money even when its "average" return looks positive.

## Percentage change between two values

Going from $A$ to $B$, the factor is $B \div A$, so the change is

$$r = \frac{B}{A} - 1$$

Worked example: a share goes from 250 kr to 285 kr. The factor is $285 \div 250 = 1.14$, so the change is +14%. Going back
from 285 kr to 250 kr, the factor is $250 \div 285 = 0.877$, a change of −12.3%. The size differs because the base differs.

## Reversing a change

If a price after a 25% markup is 1,000 kr, the price before it is not $1{,}000 \times 0.75 = 750$ kr. Undo a factor by dividing:

$$1{,}000 \div 1.25 = 800 \text{ kr}$$

Check: $800 \times 1.25 = 1{,}000$. Taking 25% off the final price removes 25% of 1,000, which is too much.

## Recovering from a loss

After a loss of $l$, you hold $(1 - l)$ of what you had. To get back to where you started you need a factor of
$1 \div (1 - l)$, which is a gain of

$$g = \frac{1}{1 - l} - 1$$

| Loss | Gain needed to recover |
|---|---|
| 10% | 11.1% |
| 25% | 33.3% |
| 50% | 100% |
| 80% | 400% |

The table is lopsided because every loss shrinks the base the recovery must work on. This asymmetry is why losses
matter more than gains of the same size, and it returns later as *sequence-of-returns risk*.

Worked example: a fund of 100,000 kr loses 25% and holds 75,000 kr. Getting back needs 25,000 kr, which is 33.3% of
75,000 kr. Drag the loss to see the gain needed bend upwards.

```visual
type: lossRecovery
loss: 0.25
start: 100000
interactive: true
```

## Percent versus percentage points

If a rate rises from 2% to 3%, it rose by **1 percentage point**, but by **50 percent** ($3 \div 2 - 1$). Both statements
are true; they answer different questions. Interest rates, tax rates and fees are usually compared in percentage
points. Prices and balances change in percent.

## Splitting a factor into parts

Factors also compose in the other direction. If prices rise 3% while your savings grow 5%, what you can buy grows by

$$\frac{1.05}{1.03} - 1 = 1.94\%$$

slightly less than the 2 points you get from subtracting. This is the exact version of "return minus inflation", and
it becomes the *real rate* in the personal finance ladder.

## Summary

- Write a change of $r$ as the factor $(1 + r)$; a fall has $r$ below zero.
- Chain changes by multiplying factors; undo a change by dividing by its factor.
- The change from $A$ to $B$ is $B \div A - 1$, and it depends on which value is the base.
- A loss of $l$ needs a gain of $1 \div (1 - l) - 1$ to recover.
- Percentage points compare rates by subtraction; percent compares them by division.
