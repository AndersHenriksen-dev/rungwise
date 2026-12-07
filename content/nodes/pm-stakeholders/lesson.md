Projects rarely stop because the plan was bad. They stop because someone with power over the project was not asked, and said no late. A stakeholder is anyone with a claim on the project or its result. The job is to list them, rank where your time goes, and find the one who can stop you before they do.

## List everyone, then rank

Start with a plain list. Ask six questions: who pays, who decides, who uses the result, who runs it afterwards, who regulates it, and who is affected without being asked. Then ask two more: who can stop this, and who will be angry if they hear about it from someone else.

The list is long, because in the extreme everyone is a stakeholder of everything. So you rank. OpenStax Business Ethics ranks by how essential the relationship is and how urgent the claim is, and shows the result as a power and interest matrix.

Take a Danish kommune (municipality) replacing its case system for 120 sagsbehandlere (caseworkers). The team has 8 people. This is the map:

```visual
type: matrix
caption: "Seven stakeholders of a kommune case system, placed by power and interest. The jurist is the one to find early."
x: { label: Interest, low: low, high: high }
y: { label: Power, low: low, high: high }
quadrants: [Keep satisfied, Manage closely, Monitor, Keep informed]
items:
  - { label: Sponsor, x: 0.85, y: 0.9 }
  - { label: Økonomichef, x: 0.2, y: 0.85 }
  - { label: Jurist, x: 0.15, y: 0.65, highlight: true }
  - { label: Leverandør, x: 0.75, y: 0.65 }
  - { label: Sagsbehandl., x: 0.93, y: 0.4 }
  - { label: Borgere, x: 0.65, y: 0.15 }
  - { label: Naboer, x: 0.15, y: 0.2 }
```

## What each quadrant needs from you

- **High power, high interest (manage closely).** The sponsor, the person who owns the budget and the goal, and the supplier. They get regular two-way contact and a say before decisions are made, not a report afterwards.
- **High power, low interest (keep satisfied).** The økonomichef (finance head) and the jurist (the data protection officer). They do not follow the project, but they can stop it. Meet their needs: ask what they must see, and when.
- **Low power, high interest (keep informed).** The caseworkers who will use the system. They cannot cancel it, but they will make it work or not. Keep them informed and respect their interests: demos, a way to give feedback, honest dates.
- **Low power, low interest (monitor lightly).** Check now and then. OpenStax is explicit that no stakeholder should be ignored entirely, and that priorities shift with circumstances.

## Find the blocker early

The blocker is usually in the top left corner: high power, low interest today. Nobody on the team talks to them, because they do not ask for anything. But OpenStax notes that a key stakeholder's priority rises when a problem reaches them. The jurist is quiet until the design reaches personal data, and then she can stop the release.

The numbers show why a short early conversation pays. Assume a loaded cost of 4,800 kr per person-day (an assumed rate for the example).

- Week 2: 3 people meet the jurist for half a day. Cost: 3 × 0.5 × 4,800 = 7,200 kr. She names three requirements on logging and retention.
- Week 14, at the release review: she names the same requirements. The team of 8 spends 10 working days redesigning. Cost: 8 × 10 × 4,800 = 384,000 kr, and the release date moves two weeks.

The late fix costs about 53 times the early meeting. And the first answer did not change: she would have said the same in week 2.

## How to keep the map useful

- Name one person on your team for each stakeholder in the top two rows. A name, not "the team".
- Write down for each what they need from you, and when you will next speak.
- Redraw the map when scope, budget or law changes. A stakeholder moves when the project starts touching their area.
- Ask each key stakeholder "who else should I talk to?" The list is never complete on the first pass.

## Why it matters

Time is limited, so contact must go where the power is. A map turns "talk to everyone" into a plan with names. Its main use is not the picture: it is the single question it forces, which is who can stop this and have I spoken to them.

## Summary

- A stakeholder is anyone with a claim on the project; rank them, because you cannot give everyone equal time.
- The power and interest matrix gives four plans: manage closely, keep satisfied, keep informed, monitor lightly.
- The blocker is typically high power and low interest, so nobody talks to them until it is late.
- In the example, a 7,200 kr conversation in week 2 avoids a 384,000 kr redesign in week 14.
- Redraw the map when scope or circumstances change, because power and interest move.
