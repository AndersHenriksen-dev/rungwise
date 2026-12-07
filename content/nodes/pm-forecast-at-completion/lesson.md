Earned value tells you where the project stands. The steering group asks a different question: what will it cost in the end? The answer is a forecast called the estimate at completion (EAC). There is no single right formula for it. Each formula makes a different bet about how the rest of the project will go, and your job is to pick the bet you can defend.

## The terms

- **BAC**, budget at completion: the baseline for the whole project.
- **EAC**, estimate at completion: AC to date plus the estimate to complete.
- **ETC**, estimate to complete: what the unfinished work will still cost, so EAC = AC + ETC.
- **VAC**, variance at completion: BAC - EAC. Negative means an expected overrun.
- **TCPI**, to-complete performance index: the efficiency needed from now on to hit a target.

The project from the last lesson is the Danish municipality's citizen portal: BAC 2,400,000 kr, month 6 of 12, EV 900,000 kr, AC 1,080,000 kr, CPI 0.83 and SPI 0.75.

## Three bets about the future

All three have the form EAC = AC + (BAC - EV) ÷ efficiency. The remaining work is BAC - EV = 1,500,000 kr. They differ in the efficiency number.

**1. The past rate continues: efficiency is CPI.** It simplifies to

$$EAC = \frac{BAC}{CPI} = \frac{2{,}400{,}000}{0.8333} = 2{,}880{,}000 \text{ kr}$$

**2. The overrun was a one-off: efficiency is 1.0.** The rest of the work is done at baseline price.

$$EAC = AC + (BAC - EV) = 1{,}080{,}000 + 1{,}500{,}000 = 2{,}580{,}000 \text{ kr}$$

**3. Cost and schedule both hurt: efficiency is CPI × SPI.** Late work costs more, for example through extra months of team salaries.

$$EAC = AC + \frac{BAC - EV}{CPI \times SPI} = 1{,}080{,}000 + \frac{1{,}500{,}000}{0.625} = 3{,}480{,}000 \text{ kr}$$

```visual
type: bars
format: int
caption: "Three EAC formulas on the same month 6 data, in thousand kr, against the 2,400 baseline."
bars:
  - { label: BAC, value: 2400 }
  - { label: EAC plan, value: 2580 }
  - { label: EAC CPI, value: 2880 }
  - { label: EAC CPIxSPI, value: 3480 }
```

| Formula | EAC | ETC (EAC - AC) | VAC (BAC - EAC) |
|---|---|---|---|
| Remaining work at plan | 2,580,000 kr | 1,500,000 kr | -180,000 kr |
| Remaining work at CPI | 2,880,000 kr | 1,800,000 kr | -480,000 kr |
| Remaining work at CPI × SPI | 3,480,000 kr | 2,400,000 kr | -1,080,000 kr |

The range is 180,000 to 1,080,000 kr over budget. Report the range, and name the formula you lean on.

## Which bet to use

Use the one the facts support:

- A one-off cause, such as a supplier delay now fixed, supports bet 2.
- A steady cause, such as work packages that are priced too low everywhere, supports bet 1.
- A project that is both late and over cost, where delay itself adds cost, supports bet 3.

GAO's cost guide lists several efficiency factors for EAC, among them the cumulative CPI, the average CPI of the last 3, 6 or 12 months, and CPI × SPI. It also notes that once a programme is 20% complete, the cumulative CPI tends to get worse as completion gets nearer, not better. That is the case against hoping for a recovery.

## What a CPI of 0.85 at 30% complete means

On the same 2,400,000 kr baseline, say the project is 30% complete with a CPI of 0.85. EV is 720,000 kr and AC is 720,000 ÷ 0.85 = 847,059 kr. With bet 1:

$$EAC = \frac{2{,}400{,}000}{0.85} = 2{,}823{,}529 \text{ kr}$$

That is 17.6% over budget, about 424,000 kr. The key point is that the overrun does not stay at 0.85 of the work done so far. Every one of the 1,680,000 kr of remaining baseline work also costs 1 ÷ 0.85 = 1.18 kr per krone of baseline. A CPI of 0.85 sounds like 15% off, but cost moves as 1 ÷ CPI, so the overrun is 17.6%.

## TCPI: the reality check

TCPI turns the forecast into the effort required. Against the baseline:

$$TCPI = \frac{BAC - EV}{BAC - AC} = \frac{1{,}500{,}000}{1{,}320{,}000} = 1.14$$

To finish at 2,400,000 kr the team must earn 1.14 kr of work per krone from now on, having managed 0.83 so far. GAO's guide says that when TCPI is above the cumulative CPI, the EAC assumes better productivity in future, and you should look for evidence before accepting it. Check bet 2 this way: its TCPI is 1,500,000 ÷ (2,580,000 - 1,080,000) = 1.00, which is 0.17 above the CPI. It assumes the team turns around at once, so it needs evidence. Bet 1 gives a TCPI of 0.83, equal to the CPI, which is consistent.

## Why it matters

A forecast of 2,880,000 kr in month 6 lets the steering group choose: cut 480,000 kr from the cut list, ask for more money, or stop (the next lessons cover each). The same forecast in month 11 is a surprise.

## Summary

- EAC = AC + ETC, and VAC = BAC - EAC; each EAC formula is a bet on the remaining work.
- BAC ÷ CPI assumes the past efficiency continues: 2,880,000 kr in the example.
- AC + (BAC - EV) assumes a one-off overrun: 2,580,000 kr; adding CPI × SPI gives 3,480,000 kr.
- A CPI of 0.85 at 30% complete points to about an 18% overrun on the whole project.
- TCPI shows the efficiency needed from now on; a TCPI well above the current CPI means the forecast is too optimistic.
