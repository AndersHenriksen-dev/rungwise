A project spends money every week it runs. The cheapest moment to decide what that money is for is the first day, before anyone has built anything. Four short statements do the job: the goal, the measure of done, the deliverable and what is out of scope. Writing them takes an hour. Finding out in week six that people meant different things costs six weeks of pay.

## The four statements

```visual
type: flow
caption: "Each box answers one question. Out of scope fences the work."
nodes:
  - { id: problem, label: "12 min/invoice", kind: step, highlight: true }
  - { id: outcome, label: "Goal: 4 min", kind: step, highlight: true }
  - { id: measure, label: "Measure: log", kind: data, highlight: true }
  - { id: deliver, label: Matching tool, kind: step, highlight: true }
  - { id: done, label: Done, kind: end, highlight: true }
  - { id: fence, label: "Out: ERP swap", kind: human }
edges:
  - { from: problem, to: outcome, highlight: true }
  - { from: outcome, to: measure, highlight: true }
  - { from: measure, to: deliver, highlight: true }
  - { from: deliver, to: done, highlight: true }
  - { from: outcome, to: fence, label: fence }
```

**The goal** is one sentence about a change in the world, not about the thing you will build. That change is the outcome. What the team produces is the output. "Install a matching tool" is an output. "Handle a supplier invoice in 4 minutes instead of 12" is an outcome.

**The measure of done** is a number, a source and a date. It says how you will know the outcome happened. The Danish state IT project model asks for the same thing: its guide states that the gains of a project must be measurable (in Danish, "gevinster skal være målbare").

**The deliverable** is the thing the team hands over. It is how you intend to reach the goal, and it can change if a cheaper route to the same outcome shows up. The goal should not change as easily.

**Out of scope** is a short list of things a reasonable person might expect and you are not doing. It is the cheapest cost control there is, because every item on it is work nobody has to estimate, build or argue about later.

## Worked example: a wholesaler in Odense

A plumbing wholesaler in Odense has 14 staff. They handle 2,400 supplier invoices a year by hand, at 12 minutes each. That is

$$2{,}400 \times 12 \div 60 = 480 \text{ hours}$$

At a loaded cost of 450 kr an hour (pay plus pension, holiday and overhead) that is 216,000 kr a year.

The owner asks for "a better invoice system". That is an output with no goal. The day-one page reads instead:

- **Goal:** cut the time to handle a supplier invoice from 12 minutes to 4 by 1 June.
- **Measure:** the average handling time in the invoice log in the month after go-live, 4 minutes or less.
- **Deliverable:** a tool in the existing accounting system that matches invoices to orders.
- **Out of scope:** replacing the accounting system, and the payment run.

The value follows from the goal. At 4 minutes the work takes $2{,}400 \times 4 \div 60 = 160$ hours, or 72,000 kr. The saving is 144,000 kr a year. With a budget of 300,000 kr, payback is $300{,}000 \div 144{,}000 = 2.08$ years, about 25 months. The owner can now decide whether that is worth it before a line is written.

Now the cost of skipping the page. A team of two costs 24,000 kr a week, so the budget buys 12.5 weeks. Suppose the team builds a scan tool for six weeks, and then it turns out that "better" meant "no more paper copies". Six weeks is 144,000 kr, one full year of the saving, spent on something that did not point at the goal.

## Why it is the cheapest control

Every later cost decision rests on these four lines. Scope, estimates, change requests and the stop decision all need something to be measured against. Without a goal, every change request looks reasonable. Without a measure, nobody can say whether to stop. Without an out-of-scope list, extras arrive one small request at a time.

The Danish state IT project model puts the project basis (projektgrundlag) at the centre: its guide describes it as the document that makes the steering group, project manager and participants agree on purpose, gains, economy, scope and organisation, and says it is mandatory for projects that follow the model. It also says the purpose is set and approved by a representative of management. A project without a sponsor who signs the goal has nobody with the right to say no later.

## Common slips

- A goal that names a tool ("roll out the portal"). The tool is the deliverable.
- A measure with no number or no date ("improve satisfaction").
- An out-of-scope list written as "everything else", which fences nothing.
- A goal the team wrote and the sponsor never read.

## Summary

- Write four things on day one: goal, measure of done, deliverable and what is out of scope.
- The goal is an outcome, a change in the world; the deliverable is the output the team hands over.
- A measure needs a number, a source and a date.
- In the example, 12 to 4 minutes on 2,400 invoices saves 144,000 kr a year, so a 300,000 kr budget pays back in about 25 months.
- Six weeks of work toward the wrong goal costs 144,000 kr for a two-person team at 24,000 kr a week.
