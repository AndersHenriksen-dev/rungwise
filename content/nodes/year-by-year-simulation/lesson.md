The closed formulas assume a world that holds still: the same return, the same deposit and the same tax every period.
Real plans change. Deposits rise with pay, costs are charged on the balance, a tax falls due each year, a return of
+20% follows one of −10%. Once two of those happen together, the formulas run out. A table that steps through the plan
one year at a time never does. This lesson builds that table and shows what it reveals that the formulas hide.

## The loop

Each row of the table is one year, and each row applies the same few steps to the balance it inherits:

1. Start with last year's closing balance.
2. Add the year's return: $\text{balance} \times r$.
3. Subtract costs: $\text{balance} \times \text{cost rate}$.
4. Subtract any tax due on the year's gain.
5. Add the year's deposit, or subtract the year's withdrawal.
6. The result is this year's closing balance and next year's start.

The order is a modelling choice, so write it down. Here deposits arrive at the end of the year, so they earn nothing in
the year they are made, which matches the end-of-period formulas.

## A first table

Start with 100,000 kr, deposit 24,000 kr at the end of each year, earn 6% and pay 0.5% of the opening balance in
costs:

| Year | Start | Return | Costs | Deposit | End |
|---|---|---|---|---|---|
| 1 | 100,000 | 6,000 | 500 | 24,000 | 129,500 |
| 2 | 129,500 | 7,770 | 648 | 24,000 | 160,622 |
| 3 | 160,622 | 9,637 | 803 | 24,000 | 193,457 |
| 4 | 193,457 | 11,607 | 967 | 24,000 | 228,097 |
| 5 | 228,097 | 13,686 | 1,140 | 24,000 | 264,642 |

Check it against the formula with the net rate 5.5%:

$$100{,}000 \times 1.055^5 + 24{,}000 \times \frac{1.055^5 - 1}{0.055} = 264{,}642 \text{ kr}$$

When nothing changes, the table and the formula agree to the krone. That agreement is your test that the table is
built right, before you let anything vary.

## Letting things change

Now raise the deposit 3% every year, the way a salary might, and run it for 20 years at the net 5.5%, starting from zero. The table
finishes at 1,067,180 kr, against 836,840 kr for a level 24,000 kr. One extra column, "deposit times 1.03 each year", and
no new algebra. The same goes for a cost that falls once the balance passes a threshold, a tax that applies only above
an allowance, or a year with no deposit. Each is one cell rule.

## Why the order of returns matters

Take five years of returns: +20%, +10%, 0%, −10%, −15%. With a lump sum and nothing added or withdrawn, the order does
not matter, because multiplication does not care about order: 100,000 kr ends at 100,980 kr either way.

Add 24,000 kr a year from zero, and the order matters a lot:

- Good years first: 101,316 kr.
- Bad years first: 144,672 kr.

The saver who meets the bad years early buys cheaply with every deposit and has more money in place when the good
years come.

Reverse the flows, a retiree starting with 500,000 kr and withdrawing 60,000 kr a year, and the effect flips:

- Good years first: 251,610 kr left.
- Bad years first: 143,220 kr left.

Withdrawals in a falling market sell more units at low prices, and those units are not there for the recovery. A
formula with an average return cannot see any of this, since both orders have the same average.

## Building it well

- One row per period, one column per step, and inputs (rates, deposit, tax rate) in their own cells, never typed into formulas.
- Reconcile first: with constant inputs, the last row must match the closed formula.
- Keep the tax and cost rules in the order the real account applies them. A yearly tax on gains (a lager tax, covered in the Danish layer) is charged each year; a tax on sale (realisation) waits until the end.

## Summary

- The loop: start, add return, subtract costs and tax, add or withdraw cash, carry forward.
- With constant inputs the table must reproduce the formula; use that as the test.
- Tables handle rising deposits, thresholds and changing returns with no new algebra.
- With money flowing in or out, the order of returns changes the result, which an average return hides.
