The project management area covers the first 30 days in any new role. An AI lead inherits extra things: systems nobody listed, pilots nobody stopped, tools staff use without approval, and duties under the AI Act and DORA that may not be met. The first 90 days find them, fix the basics, and ship one visible result.

## Days 1 to 30: find every AI system

List every AI system and tool in use, including ones staff use without approval. For each: owner, purpose, rung on the autonomy ladder, provider, contract, data, and whether anyone tests it. NIST's AI RMF Govern function calls for an inventory of AI systems; for a bank, every provider supporting a service also belongs in DORA's register of information. Most new leads find more systems than they were told about.

## Days 1 to 30: meet the lines and read the failures

Meet risk, compliance, data protection, model risk and internal audit. Ask each what worries them about AI and what they would want to see. Read 30 to 50 real failures from the biggest live system. Both give you the agenda for the next 60 days.

## Days 31 to 60: fix the basics

- A decision rights table for each live system: who launches, changes, pauses and resumes.
- A test set and an evaluation owner for each system that has none.
- An oversight check: is review staffed, trained and empowered?
- A literacy plan by audience, with a record, since Article 4 has applied since February 2025.
- A draft risk appetite for automated decisions, for the board.

## Days 61 to 90: ship one thing, stop one thing

Ship one visible improvement, such as a slice that moves a business number. Stop at least one pilot that has no owner, no gate or no result; stopping is the clearest signal that the team now decides on evidence. Publish a roadmap scored with WSJF, as in the business cases area, with the weekly loop running.

## Report what you found, in numbers

At day 90, report to your sponsor: systems found, how many now have an owner, tests and decision rights, what shipped, what stopped, and the top 3 risks. Numbers make the progress visible and the next ask easier.

```visual
type: flow
caption: "Find, fix, then ship and stop."
nodes:
  - { id: find, label: "Days 1-30: find", kind: data }
  - { id: fix, label: "Days 31-60: fix", kind: tool }
  - { id: ship, label: "Days 61-90: ship, stop", kind: human }
  - { id: rep, label: Report in numbers, kind: end }
edges:
  - { from: find, to: fix }
  - { from: fix, to: ship }
  - { from: ship, to: rep }
```
