Careful estimating, as in the last lesson, still produces plans that are too low. This lesson explains why, shows the size of the problem with published data, and gives a method that fixes it: forecast from similar past projects instead of from the details of this one.

## The planning fallacy

The planning fallacy is the tendency to underestimate the time, cost and risk of a planned action while overestimating its benefits. Kahneman and Tversky described the bias. The usual explanation, as Flyvbjerg reports it, is the "inside view": we think about the specifics of this project and ignore how similar projects ended.

A study of students (Buehler, Griffin and Ross, 1994) shows how stubborn it is. Honours students predicted their thesis would take 33.9 days. It took 55.5. Only 29.7% finished by the date they called their best estimate. They were also asked for a worst case, 48.6 days. Even by that date, only 48.7% had finished.

## What the data says

Flyvbjerg, Holm and Buhl studied 258 transport projects worth about 90 billion USD. Costs were underestimated in almost 9 out of 10 of them (86%). The average overrun, in fixed prices:

- Rail: 44.7%
- Bridges and tunnels: 33.8%
- Roads: 20.4%
- All 258 projects: 27.6%

For IT, Flyvbjerg and Budzier studied 1,471 IT projects. The average cost overrun was 27%. But averages hide the tail: one project in six was a "black swan", with an average cost overrun of 200% and a schedule overrun of almost 70%. A plan that covers the average does not cover that one in six.

```visual
type: bars
caption: "Cost at completion for a plan of 100, by project type (average overrun on top of the plan)."
bars:
  - { label: Planned, value: 100 }
  - { label: Roads, value: 120.4 }
  - { label: Fixed links, value: 133.8 }
  - { label: Rail, value: 144.7, highlight: true }
```

### The Danish picture

In Denmark, Statens It-råd (the state IT council) risk-assesses every state IT project above 15 mio. kr. and has done 203 assessments since 2011. Its status report for the second half of 2024 covers 43 ongoing projects with a combined expected cost of 15.5 billion kr. (an average of about 360 mio. kr.). The traffic lights, which compare progress with the agreed baseline for cost, time and benefits, show 29 green, 7 yellow and 7 red. So 14 of 43, or about 33%, are off their baseline. The report gives budget overruns in the range of about 2 to 160 mio. kr. for the projects that overran.

## Reference class forecasting

Reference class forecasting takes the outside view. Flyvbjerg describes three steps:

1. Pick a reference class of past, similar projects: broad enough to have data, narrow enough to be comparable.
2. Build the distribution of outcomes for that class (how much did they overrun, and how often).
3. Place your project in that distribution, and read off the budget for the risk you accept.

The last step uses an **uplift**: a percentage added to the base estimate. How large it is depends on the chance of overrun you accept. A 50% acceptable risk means the budget is exceeded in half of the cases. A 10% risk means in one case out of ten. For rail, Flyvbjerg's published uplifts are 40% at 50% risk, 57% at 20% risk and 68% at 10% risk. For roads, 15% at 50% and 32% at 20%.

## Worked example

A Danish ministry plans a new case-handling system at 80 mio. kr. The team has estimated every task. Applying the IT reference class, the average overrun of 27% gives 80 × 1.27 = 101.6 mio. kr. If the project is the one in six that goes badly, a 200% overrun means 80 × 3 = 240 mio. kr. The decision is how much of that to fund up front, and a stage gate can stop it early (see the later lesson).

Flyvbjerg's IT uplifts are given only as a wide range (10% to 200%) with no probability distribution, so for numbers by risk level we use a class that has one. Take a 500 mio. kr. rail project:

- At 50% acceptable risk: 500 × 1.40 = 700 mio. kr.
- At 20%: 500 × 1.57 = 785 mio. kr.
- At 10%: 500 × 1.68 = 840 mio. kr.

```visual
type: bars
format: int
caption: "A 500 mio. kr. rail plan: the budget grows as the accepted risk of overrun falls."
bars:
  - { label: Plan, value: 500 }
  - { label: 50% risk, value: 700 }
  - { label: 20% risk, value: 785 }
  - { label: 10% risk, value: 840, highlight: true }
```

Going from 50% to 10% risk costs another 140 mio. kr. That is the price of certainty, and it is a decision for the sponsor, not the project manager.

## Why it matters

Plans that omit the outside view are not neutral: they are too low in a predictable direction. Using a reference class is cheaper than arguing about each risk, and it changes the question from "can we do it for this?" to "how likely is it to cost more, and what do we do then?". Where you cannot find a good class, say so, and widen your range.

## Summary

- The planning fallacy is underestimating cost, time and risk because we plan from the inside of one project.
- In 258 transport projects, about 9 in 10 went over; average overruns were 44.7% (rail), 33.8% (bridges and tunnels) and 20.4% (roads).
- In 1,471 IT projects the average overrun was 27%, and one in six overran by 200% on average.
- Statens It-råd shows 14 of 43 state IT projects yellow or red against their baseline in late 2024.
- Reference class forecasting adds an uplift for the overrun risk you accept: for rail, 40%, 57% and 68% at 50%, 20% and 10% risk.
