A decision with no clear owner does not get made, it gets passed around. While it waits, the team either stops or builds on a guess. RACI is a simple way to write down who does what for each decision, and its main rule is that exactly one person is accountable.

## The four letters

RACI sorts every person into one of four roles for one task or decision. The definitions below follow Cornell University IT's guide.

- **Responsible (R):** does the work, or prepares the decision. There can be several, but fewer is clearer.
- **Accountable (A):** owns the result and has the final say. Only one per item.
- **Consulted (C):** asked for input before the decision, in time to change it.
- **Informed (I):** told afterwards, so they can plan.

Two rules keep the chart honest. Every C and I must be needed: someone who is neither does not belong on it. And never put two names under A. OpenStax describes the same split: authority and responsibility are delegated down, while accountability for the outcome moves up to one manager.

## Why exactly one A

With zero accountable people, everyone waits for someone else. With two, each can assume the other will decide, or each can decide differently. In both cases the proposal sits.

Take a Danish kommune moving its case system to a new hosting set-up. The architect writes a clear proposal. Three people could plausibly decide: the IT-chef, the økonomichef (finance head) and the afdelingsleder (department head). Each thinks one of the others will. After 3 weeks, nobody has said yes or no.

The team has 6 people, and the build cannot start without the answer. At 4,800 kr per person-day (an assumed loaded rate), one day of waiting costs 6 × 4,800 = 28,800 kr. Fifteen working days cost 15 × 28,800 = 432,000 kr. No hosting was bought and no code was written for that money.

The fix costs nothing: write the RACI line.

| Decision | Architect | IT-chef | Økonomichef | Jurist | Team |
|---|---|---|---|---|---|
| Choose hosting | R | A | C | C | I |

The IT-chef is accountable. The økonomichef and the jurist are asked before, and the team is told after. With a 5-day deadline for the decision, the stall could have cost at most 5 × 28,800 = 144,000 kr.

## The path of one decision

```visual
type: flow
direction: right
caption: "One decision, one accountable person. If the date passes, the proposal goes up, not sideways."
nodes:
  - { id: prop, label: Proposal, kind: step }
  - { id: cons, label: Consulted, kind: human }
  - { id: dec, label: A decides, kind: decision, highlight: true }
  - { id: inf, label: Informed, kind: step }
  - { id: go, label: Work goes on, kind: end }
  - { id: esc, label: Escalate, kind: human }
edges:
  - { from: prop, to: cons }
  - { from: cons, to: dec, highlight: true }
  - { from: dec, to: inf, highlight: true, label: decision }
  - { from: inf, to: go }
  - { from: dec, to: esc, label: date missed }
  - { from: esc, to: dec, label: decides }
```

## Setting up a decision

1. Name the decision in one line, such as "choose hosting".
2. Name the A, as a person and not as a committee.
3. Set a date for the decision and say it out loud.
4. Say who is consulted and by when they must answer. A consulted person who does not answer by the date has been consulted.
5. Say what happens if the date passes. The usual answer is that the decision goes to the A's own manager.

## The cost of waiting

Treat a waiting decision as a cost line, because it is one. The cost per day is the number of people blocked times the day rate. State it when you ask: "each day of waiting costs 28,800 kr". It turns "when you have time" into a number that a manager can compare with their own calendar.

Not every decision needs a chart. Use it for decisions that block other work, cost real money, or involve more than two people. A choice you can reverse in an hour should just be made.

## Summary

- RACI names Responsible, Accountable, Consulted and Informed for one decision.
- Exactly one person is accountable; a committee is not a person.
- Without an A, decisions stall because each person assumes someone else will decide.
- The cost of a stall is people blocked × day rate × days: 6 × 4,800 × 15 = 432,000 kr in the example.
- Set a date, name the escalation, and state the daily cost of waiting when you ask.
