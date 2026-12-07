## Three numbers, same date

- **PV**, planned value: baseline price of the work that should be done by today.
- **EV**, earned value: baseline price of the work actually done (accepted packages only).
- **AC**, actual cost: what the work done so far has cost.

## Formulas

$$CV = EV - AC, \quad SV = EV - PV$$

$$CPI = \frac{EV}{AC}, \quad SPI = \frac{EV}{PV}$$

Below 0 (variances) or 1.0 (indexes) is unfavourable.

## Monthly routine

1. Price work packages of 1 to 2 weeks against the cost baseline.
2. Count EV from packages whose acceptance test passed.
3. Take AC from the ledger on the same date.
4. Report CV, SV, CPI and SPI, and the CPI trend since last month.
5. After 20% complete, treat a low cumulative CPI as a warning, not noise (GAO).
6. Late in a project, judge schedule by SPI and the calendar, not SV.
