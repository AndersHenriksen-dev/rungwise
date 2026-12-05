You cannot redesign a process you have not seen. Most processes in a bank look simple on the organisation chart and turn out to have a dozen handoffs, three systems, two spreadsheets and a person who knows how the odd cases are really handled. Mapping the process as it actually runs, with numbers, is the step that turns "use AI for onboarding" into a design.

## Map what happens, not what the manual says

Walk the process with the people who do it. Follow a few real cases from start to end. For each step, record:

- What is done, by whom or by which system.
- What information goes in and comes out, and where it comes from.
- How long the work takes, and how long the case waits before it.
- How often the step sends a case back, and why.

The written procedure is a starting point. The real process includes workarounds, side spreadsheets and emails that the procedure never mentions.

## Work time and elapsed time

The most common finding is that work is a small part of elapsed time. A loan application may take 3 hours of work spread over 12 days; the rest is waiting in queues, for documents, or for a sign-off. Measure flow efficiency:

$$\text{flow efficiency} = \frac{\text{work time}}{\text{elapsed time}}$$

At 3 hours of work in 12 working days of 8 hours, that is about 3%. Speeding up a work step with AI barely changes the elapsed time; removing a wait or a handoff can halve it.

```visual
type: flow
caption: "Waiting and rework, not the work itself, usually dominate the elapsed time."
nodes:
  - { id: in, label: Application in, kind: data }
  - { id: q1, label: Wait in queue, kind: gate }
  - { id: check, label: Document check, kind: human }
  - { id: back, label: Request missing docs, kind: human }
  - { id: q2, label: Wait for sign-off, kind: gate }
  - { id: out, label: Decision, kind: end }
edges:
  - { from: in, to: q1 }
  - { from: q1, to: check }
  - { from: check, to: back, label: incomplete }
  - { from: back, to: q1 }
  - { from: check, to: q2, label: complete }
  - { from: q2, to: out }
```

## What to look for

- Handoffs: each one adds a queue and a chance to lose context.
- Rework loops: cases sent back for missing or wrong information. Their rate is often the biggest lever.
- Information captured more than once: the same address typed into three systems.
- Checks that exist because of an older process: approvals for amounts that no longer warrant them.
- Steps that only move information between systems.

## Numbers to collect

Volume per month, elapsed time per case, work time per step, rework rate per step, and the share of cases that are routine. These numbers become the baseline for the business case and for measuring the redesign later.

## Summary

- Map the process as it runs, by following real cases with the people who do the work.
- Record each step's work, inputs, outputs, waiting time and rework.
- Work is often a small share of elapsed time; measure flow efficiency.
- Look for handoffs, rework loops, repeated data capture, outdated checks and pure data-moving steps.
- The numbers become the baseline for the case and for measuring results.
