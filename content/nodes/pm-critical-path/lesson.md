Most tasks in a project can slip a little without moving the end date. A few cannot. Those few form the critical path, and every day one of them slips is a day the whole team is paid for without finishing. Finding that chain on day one tells you where to look every week after.

## Tasks, dependencies and the longest path

A dependency says one task must come before another. The GAO Schedule Assessment Guide (GAO-16-89G), written for US government programmes, states it simply: a predecessor must start or finish before its successor. Tasks as boxes and dependencies as arrows make a network.

Many paths run through the network from the first box to the last. The **critical path** is the path of longest duration. It sets the earliest date the project can finish, because no path can finish faster than the longest one. Delay any task on it and the end date moves by the same amount.

**Total float**, also called slack, is how long a task can slip before it delays the finish date. Tasks on the critical path generally have the least float, in a simple network zero. The GAO guide also warns that unreasonably high float can mean that logic is missing, so a task with 15 days of float deserves the question: is it really that free?

## Forward and backward pass

Two sweeps through the network give every task its dates.

- **Forward pass.** Start at day zero and add durations along each path. A task starts when its last predecessor finishes, so early start is the largest early finish among its predecessors. Early finish is early start plus duration.
- **Backward pass.** Start from the project's end date and subtract durations going backwards. Late finish is the smallest late start among a task's successors. Late start is late finish minus duration.

Total float is late start minus early start (equally, late finish minus early finish).

## Worked example: a citizen form portal

A Danish municipality builds an online form for citizens. Seven tasks, in working days:

```visual
type: flow
direction: right
caption: "Durations in days. The accent path is the critical path, 29 days."
nodes:
  - { id: spec, label: Specify 4d, kind: step, highlight: true }
  - { id: design, label: Design 6d, kind: step, highlight: true }
  - { id: build, label: Build 10d, kind: step, highlight: true }
  - { id: login, label: Login link 12d, kind: step }
  - { id: privacy, label: Privacy 8d, kind: step }
  - { id: test, label: Test 7d, kind: step, highlight: true }
  - { id: live, label: Go live 2d, kind: end, highlight: true }
edges:
  - { from: spec, to: design, highlight: true }
  - { from: design, to: build, highlight: true }
  - { from: build, to: test, highlight: true }
  - { from: test, to: live, highlight: true }
  - { from: spec, to: login }
  - { from: login, to: test }
  - { from: spec, to: privacy }
  - { from: privacy, to: live }
```

| Task | Days | Early start | Early finish | Late start | Float |
|---|---|---|---|---|---|
| Specify | 4 | 0 | 4 | 0 | 0 |
| Design | 6 | 4 | 10 | 4 | 0 |
| Build | 10 | 10 | 20 | 10 | 0 |
| Login link | 12 | 4 | 16 | 8 | 4 |
| Privacy review | 8 | 4 | 12 | 19 | 15 |
| Test | 7 | 20 | 27 | 20 | 0 |
| Go live | 2 | 27 | 29 | 27 | 0 |

Forward pass: Test needs both Build (finishing day 20) and Login link (day 16), so it starts on day 20, the larger. Go live needs Test (day 27) and Privacy (day 12), so it starts on day 27 and ends on day 29.

The critical path is Specify, Design, Build, Test, Go live: $4 + 6 + 10 + 7 + 2 = 29$ days. The path through the login link is $4 + 12 + 7 + 2 = 25$ days, which is 4 days shorter, so the login link has 4 days of float. The privacy path is $4 + 8 + 2 = 14$ days, leaving 15 days of float.

## The riskiest unknown first

The login link connects to a state login service the team has never used. It is the most uncertain task: 12 days planned, 4 days of float. Suppose it really takes 18. Its early finish moves to day 22, Test cannot start until day 22, and the project ends on day 31. The slip is 6 days, the float absorbs 4, and the end date moves by 2 days. At a team cost of 14,000 kr a day that is 28,000 kr, and the login path has become critical.

The cheapest time to learn this is early. Start the login link the day the specification is done, and the first week of work shows whether the estimate is sound while the full 4 days of float are still unspent. Leave it until the float has been used up by other delays, and the same surprise lands directly on the end date. Float is a reserve for surprises, so give the task most likely to produce one the first slot.

The GAO guide pairs the critical path schedule with a schedule risk analysis, which feeds risk data into a statistical simulation. You do not need the simulation to use the idea. Ask of each task: how sure am I of its duration, and how much float does it have? High uncertainty and low float means attention first.

## Summary

- A dependency means a predecessor must start or finish before its successor; the network of tasks shows all of them.
- The critical path is the longest path, and it sets the earliest finish date; in the example it is 29 days.
- Total float is how long a task can slip before the end date moves; critical tasks have the least, and very high float may signal missing logic.
- The forward pass gives early dates, the backward pass gives late dates, and float is the gap between them.
- Start uncertain tasks early: an 18-day login link against a 12-day plan moves the end date by 2 days, 28,000 kr at 14,000 kr a day.
