"We have spent 45% of the budget" is not a status. It does not say how much work was finished for that money. Earned value management (EVM) fixes this by measuring three numbers in the same unit, kroner, at the same date. NASA and the US Government Accountability Office (GAO) both use it for large public programmes, and it works just as well on a 2.4 million kr IT project.

## Three numbers

- **Planned value (PV):** the budget for the work that should be done by today, according to the cost baseline.
- **Earned value (EV):** the budget for the work that is actually done by today.
- **Actual cost (AC):** what the work done so far has really cost.

EV is the one people forget. It is not money spent. It is the baseline price of finished work, so it is the only one of the three that measures progress.

Two differences and two ratios come from them:

$$CV = EV - AC, \quad SV = EV - PV$$

$$CPI = \frac{EV}{AC}, \quad SPI = \frac{EV}{PV}$$

CV is the cost variance and SV the schedule variance, both in kr. CPI is the cost performance index and SPI the schedule performance index. Above 1.0 is good, below 1.0 is bad. A negative variance is unfavourable.

## A status report, month 6

A Danish municipality builds a citizen self-service portal. The baseline, called the budget at completion (BAC), is 2,400,000 kr over 12 months. The work is split into 24 work packages of 100,000 kr each, planned two per month, so PV grows by 200,000 kr a month. (This is a constructed example, not a real project.)

At the end of month 6 the status report says:

- PV: 12 packages should be done, so 1,200,000 kr.
- EV: 9 packages are finished, so 9 × 100,000 = 900,000 kr.
- AC: invoices and salaries booked to the project add up to 1,080,000 kr.

```visual
type: lines
format: kr
caption: "Month 6: EV (900,000 kr) sits below both PV (1,200,000 kr) and AC (1,080,000 kr)."
xLabels: [M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12]
series:
  - { label: PV, values: [200000, 400000, 600000, 800000, 1000000, 1200000, 1400000, 1600000, 1800000, 2000000, 2200000, 2400000], dashed: true }
  - { label: EV, values: [100000, 300000, 400000, 600000, 800000, 900000] }
  - { label: AC, values: [130000, 310000, 470000, 700000, 900000, 1080000], highlight: true }
```

Now read it:

- CV = 900,000 - 1,080,000 = -180,000 kr. The work done cost 180,000 kr more than its baseline price.
- SV = 900,000 - 1,200,000 = -300,000 kr. About 1.5 months of planned work is missing (300,000 ÷ 200,000 kr a month).
- CPI = 900,000 ÷ 1,080,000 = 0.83. Every krone spent bought 0.83 kr of planned work.
- SPI = 900,000 ÷ 1,200,000 = 0.75. The team is working at three quarters of the planned pace.

## The trap this removes

Compare AC with PV and the report looks fine: 1,080,000 kr spent against 1,200,000 kr planned, which is 10% under budget. That reading mixes up spending with progress. A team that does little and spends little looks frugal. EV separates the two: the project is 180,000 kr over on the work done, and behind.

Notice also that both indexes are below 1.0 at once. The project is late and expensive. Hours added to catch up will push AC up further, so the first response is to find out why work packages finish slower than priced, not to add people.

## Getting EV right

EV is only as honest as the rule for counting finished work. Three habits keep it honest:

1. **Count packages, not feelings.** A package is done when its acceptance test passes. Asking "how far along are you?" gives optimistic answers that drift.
2. **Keep packages small.** A package of one to two weeks leaves little room to claim 90% done for a month.
3. **Use the same date for all three numbers.** An AC from the ledger on the 5th against an EV from the 12th makes the ratios meaningless.

## Reading the indexes over time

One report is a snapshot. The value comes from the trend. A CPI of 0.83 in month 6 that was 0.95 in month 3 is falling and needs attention. GAO's cost guide notes that once a programme is 20% complete, the cumulative CPI varies little and tends to get worse as completion gets nearer, which makes an early low CPI a warning and not noise. Lesson 2 uses CPI and SPI to forecast the final cost.

SV has an arithmetic quirk. At the planned end date PV equals BAC. A late project's EV then catches up with PV later, so SV drifts toward zero whatever happened. Use SPI and the calendar for schedule, not SV alone, late in a project.

## Why it matters

Overspend found in month 6 can be handled by cutting from the cut list or changing the plan. Found in month 11, it can only be absorbed or reported. EVM turns "are we OK?" into three numbers anyone can recompute, and it takes about an hour a month once work packages have prices.

## Summary

- PV is the planned work's price by today, EV is the finished work's price, AC is what it cost.
- CV = EV - AC and SV = EV - PV; CPI = EV ÷ AC and SPI = EV ÷ PV, with 1.0 as the break-even.
- In the month 6 example, CV is -180,000 kr, SV is -300,000 kr, CPI is 0.83 and SPI is 0.75.
- Spending below plan is not good news if EV is lower still.
- Count EV from finished, accepted packages, and read all three numbers at the same date.
