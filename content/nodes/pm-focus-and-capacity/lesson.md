A team that starts everything finishes nothing. Work in progress (WIP) is the number of items started but not finished, and it sets how long each item takes. This lesson gives the one formula behind that, the evidence on what switching between tasks costs, and the reason adding people to a late project rarely helps.

## Little's law: how long things take

The Kanban Guide defines WIP as items started and not finished, cycle time as the elapsed time from start to finish, and throughput as the number of items finished per unit of time. Little's law (John Little proved it in 1961) ties them together for a stable system:

$$\text{lead time} = \frac{\text{WIP}}{\text{throughput}}$$

It holds whatever the order of work or the size of the items, as long as the system is stable: work arrives at the rate it leaves. Here lead time is the average cycle time.

Take a Danish kommune team of 6 that finishes 3 items a week. Its weekly cost is 6 people × 5 days × 4,800 kr (an assumed loaded rate) = 144,000 kr, so each finished item costs 144,000 ÷ 3 = 48,000 kr.

- With 6 items in progress, lead time is 6 ÷ 3 = 2 weeks.
- With 12 in progress, it is 12 ÷ 3 = 4 weeks.
- With 18 in progress, it is 18 ÷ 3 = 6 weeks.

```visual
type: lines
format: int
caption: "Lead time in weeks (up) against items in progress (along) at a fixed 3 items a week: it grows in step with work in progress."
xLabels: ["6", "9", "12", "15", "18", "24"]
series:
  - { label: Lead time, values: [2, 3, 4, 5, 6, 8], highlight: true }
  - { label: Target, values: [2, 2, 2, 2, 2, 2], dashed: true }
```

The team works just as hard in all three cases and finishes 3 items a week in each. Only the waiting grows. If each item delivers 15,000 kr of benefit per week once live, finishing in 6 weeks instead of 2 delays that benefit by 4 weeks, which is 4 × 15,000 = 60,000 kr per item (an assumed figure for the example).

A WIP limit is the rule that follows: do not start a new item until one finishes. The Kanban Guide asks the team to control the number of items between start and finish. At the same throughput, a lower limit means a shorter lead time, so the first value reaches users sooner.

## Why switching costs more than it seems

More items in progress means more switching. Gloria Mark of UC Irvine shadowed 36 managers, analysts, developers, engineers and project leaders for three days. In the study, people worked on an average of 12.2 working spheres a day and switched roughly every 10 minutes and 29 seconds. When work was interrupted, it was resumed the same day 81.9% of the time, and the average time to get back to it was 23 minutes and 15 seconds, with about two other tasks in between.

Be careful what this says. It is the time to return to the interrupted task, not a measure of lost thinking. It comes from one study of office workers, so treat it as an order of magnitude. At 4 interruptions a day it is 4 × 23.25 = 93 minutes, about 19% of an 8-hour day.

## Why adding people late slows a project

Fred Brooks wrote in The Mythical Man-Month (1975) that adding people to a late software project makes it later. Two things drive it. New people must learn the project, which takes time from those who already know it. And communication grows faster than headcount: a team of $n$ people has

$$\frac{n(n-1)}{2}$$

communication paths.

```visual
type: bars
format: int
caption: "Communication paths, n(n-1)/2. Going from 5 to 8 people nearly triples them."
bars:
  - { label: 3 people, value: 3 }
  - { label: 5 people, value: 10 }
  - { label: 8 people, value: 28, highlight: true }
  - { label: 12 people, value: 66 }
```

A late team of 5 has 10 paths. Add 3 people and there are 28, 18 more. Brooks gives 50 developers as 1,225 paths. The extra paths are not all used, but each new person needs time from the 5 who know the work.

## What to do instead

- Set a WIP limit near the number of people, and finish before you start.
- Protect people from interruptions: batch questions, and keep one owner per item.
- If the date is at risk, cut scope first. Adding people is a last resort, and only with work that splits cleanly.

## Summary

- Lead time = WIP ÷ throughput (Little's law, for a stable system).
- At 3 items a week, going from 6 to 18 items in progress moves lead time from 2 to 6 weeks.
- Mark's study found about 23 minutes 15 seconds to return to an interrupted task; read it as an order of magnitude.
- Communication paths are n(n-1)/2: 10 for 5 people, 28 for 8.
- A WIP limit shortens lead time; adding people to a late project adds paths and training load.
