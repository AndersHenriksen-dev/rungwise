The first 30 days decide most of what a project costs. In that time you fix what success means, what gets built first, what the money is, and who decides. This lesson runs the whole sequence on one project, week by week, so the single lessons fit together. The order is the point: each week uses the output of the week before.

## The project

A Danish municipality (kommune) replaces its old case-handling system (sagsbehandlingssystem) for building permits (byggesager). The council has approved an envelope of 8,000,000 kr. The sponsor is the head of department (forvaltningsdirektør). The steering group (styregruppe) has four members. The Danish state's IT project model asks for a project foundation (projektgrundlag) and a business case with a risk pool before building starts. This plan follows the same habits.

```visual
type: flow
direction: down
caption: "Each week produces what the next week needs. The first earned-value report closes the month."
nodes:
  - { id: w1o, label: W1 Outcome, kind: step, highlight: true }
  - { id: w1c, label: W1 Cut list, kind: step, highlight: true }
  - { id: w2d, label: W2 CD3 order, kind: step, highlight: true }
  - { id: w2p, label: W2 Crit. path, kind: step, highlight: true }
  - { id: w3e, label: W3 Estimates, kind: step, highlight: true }
  - { id: w3b, label: W3 Baseline, kind: data, highlight: true }
  - { id: w3c, label: W3 Case, kind: data, highlight: true }
  - { id: w4w, label: W4 Who decides, kind: human, highlight: true }
  - { id: w4m, label: W4 Memo, kind: human, highlight: true }
  - { id: w4e, label: W4 EV report, kind: end, highlight: true }
edges:
  - { from: w1o, to: w1c, highlight: true }
  - { from: w1c, to: w2d, highlight: true }
  - { from: w2d, to: w2p, highlight: true }
  - { from: w2p, to: w3e, highlight: true }
  - { from: w3e, to: w3b, highlight: true }
  - { from: w3b, to: w3c, highlight: true }
  - { from: w3c, to: w4w, highlight: true }
  - { from: w4w, to: w4m, highlight: true }
  - { from: w4m, to: w4e, highlight: true }
```

## Week 1: outcome, measure, scope

Write one sentence: median handling time for building permits falls from 42 days to 28 days within 12 months of go-live. The measure is median days from receipt to decision, read from the case log every month. In week 1 you also measure today's 42 days from the old system, because a target without a starting point cannot be checked.

Then write the scope as a cut list, ordered by what goes first if time or money runs short:

- Must: digital intake, case workflow, data migration, deadline alerts.
- Should: reporting dashboard.
- Could: citizen status page.
- Won't: replacing the document archive.

Agree the cut order with the sponsor now. A cut decided in month 9, under pressure, is a fight. In week 1 it is a list.

## Week 2: backlog and critical path

Rank the work with cost of delay (CoD), the value lost per month a feature is late, divided by its duration. This is CD3, CoD divided by duration.

| Item | CoD per month | Duration | CD3 |
|---|---|---|---|
| Deadline alerts | 200,000 kr | 1 month | 200,000 kr |
| Online intake | 300,000 kr | 2 months | 150,000 kr |
| Case workflow | 600,000 kr | 6 months | 100,000 kr |
| Dashboard | 100,000 kr | 3 months | 33,333 kr |

The order is alerts, intake, workflow, dashboard. The workflow has the largest CoD but is long, so it does not go first on CoD alone.

Then draw the dependencies. Data migration (4 months), then workflow (6 months), then acceptance test (2 months) is the critical path: 12 months. A one-month slip on any of them moves go-live by one month. Migration has no CoD of its own, yet it starts first, because it is on the critical path and carries the most unknowns. Alerts and intake have slack and run alongside.

## Week 3: estimates, baseline and business case

Estimate the build with three points per package. For the whole build, the team gives optimistic 4.5 million, most likely 6.0 million and pessimistic 9.0 million kr. The PERT expected value is

$$E = \frac{O + 4M + P}{6} = \frac{4.5 + 24 + 9}{6} = 6.25 \text{ million kr}.$$

Experts still tend to be too hopeful, so check the number against a reference class: similar past projects. Flyvbjerg's work lists an uplift of 10 to 200 percent for IT system development, with no probability distribution behind it, so you need your own data. The municipality's five last IT projects overran by 20 to 40 percent. Use 28 percent: $6.25 \times 1.28 = 8.0$ million kr.

Split that 8.0 million into three parts:

```visual
type: bars
format: int
caption: "In thousand kr. Base estimate and contingency form the cost baseline. The reserve sits outside it."
bars:
  - { label: Base, value: 6250 }
  - { label: Contingency, value: 750 }
  - { label: Reserve, value: 1000 }
  - { label: Envelope, value: 8000, highlight: true }
```

- Base estimate: 6,250,000 kr.
- Contingency: 750,000 kr, sized from the risks you can name, held inside the baseline.
- Management reserve: 1,000,000 kr, held by the steering group for unknowns. NASA's glossary notes that it is not part of the performance baseline.

The cost baseline (budget at completion, BAC) is base plus contingency: 7,000,000 kr. Progress is measured against it.

The one-page business case: cost 8,000,000 kr, net benefit 2,500,000 kr a year from faster handling and a cheaper licence, payback 8.0 / 2.5 = 3.2 years, plus the outcome measure from week 1.

## Week 4: people, memo and first report

Map stakeholders by power and interest: the sponsor and the steering group (high power, high interest), the caseworkers who will use the system (low power, high interest, and the ones who make it work), and the IT security officer (high power, lower interest, who can stop go-live). Name one person accountable for each decision. The sponsor decides scope, and the steering group alone releases the reserve.

Then send a one-page decision memo: the outcome, the cut list, the 7,000,000 kr baseline, the 1,000,000 kr reserve and the decision you need. Talk to each member before the meeting.

Last, set up the earned-value report. After month 3 of delivery:

- Planned value (PV): 1,050,000 kr.
- Earned value (EV): 840,000 kr.
- Actual cost (AC): 960,000 kr.

CPI = EV / AC = 0.875. SPI = EV / PV = 0.80. The estimate at completion is EAC = BAC / CPI = 7,000,000 / 0.875 = 8,000,000 kr. That is the whole envelope, after 12 percent of the work. The cut list from week 1 is now a decision, not a surprise.

## Why this order

Outcome first, because it tells you what to cut. Cut list before backlog, because ranking only makes sense inside the scope. Estimates after the backlog, because you estimate what you will build. Baseline after estimates, and the earned-value report last, because it needs a baseline to measure against.

## Summary

- Week 1: one outcome sentence, one measure with today's value, and a cut list agreed in advance.
- Week 2: order work by CD3 (CoD per month divided by duration) and start the critical path early.
- Week 3: PERT three-point estimates, a reference class uplift, then base, contingency and reserve (6.25, 0.75, 1.0 million kr).
- Week 4: map stakeholders, name who decides, send the memo, and report PV, EV, AC, CPI and SPI.
- A CPI of 0.875 turns a 7.0 million baseline into an 8.0 million forecast, so act early.
