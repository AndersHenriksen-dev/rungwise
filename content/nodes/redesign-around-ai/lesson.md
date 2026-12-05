In 1990, Michael Hammer argued in the Harvard Business Review that companies had spent heavily on computers and got little back, because they used them to speed up processes designed for an earlier era. His title was the advice: don't automate, obliterate. The same mistake is common with AI today. Putting a model on top of an existing process speeds up a step; redesigning the process around what the model makes possible can change the outcome.

## Bolt-on and redesign

A bolt-on keeps every step and adds AI to one of them: the model drafts the summary that a clerk used to write, and the summary then goes through the same queues, handoffs and sign-offs as before. A redesign asks what the process would look like if it were built today, knowing that documents can be read in seconds, that checks can run the moment data arrives, and that people can be kept for judgement.

## Hammer's principles, read for AI

Hammer listed principles for reengineering. Several map directly onto AI design:

- Organise around outcomes, not tasks. Instead of a chain of specialists each doing one step, one person or one pipeline owns the case from start to finish.
- Capture information once, at the source. A model can read the customer's documents as they upload them, so nobody retypes them later.
- Fold information processing into the work that produces the information. Validation runs during submission, not days later in a back office.
- Put decisions where the work is done, with controls built into the process. Rules and limits in the pipeline replace some layers of sign-off.
- Link parallel activities while they run, rather than combining their results at the end.

His Ford example made the scale clear: accounts payable had more than 500 people, the first plan aimed at a 20% cut, and redesigning around paying when goods are received cut headcount by 75% where it was introduced.

## How to redesign

```visual
type: flow
caption: "Start from the outcome and the map, then rebuild the flow around what is now possible."
nodes:
  - { id: out, label: Define the outcome, kind: data }
  - { id: map, label: Current process map, kind: data }
  - { id: ask, label: "Why each step?", kind: gate }
  - { id: new, label: New flow, kind: tool }
  - { id: people, label: People on judgement, kind: human }
edges:
  - { from: out, to: ask }
  - { from: map, to: ask }
  - { from: ask, to: new }
  - { from: new, to: people }
```

1. Define the outcome in the customer's terms: a decision on a loan within one day, a claim paid within a week.
2. For each step in the current map, ask why it exists. Many steps exist to move information, to wait for it or to check work done earlier. If AI removes the reason, remove the step, rather than speeding it up.
3. Move checks to the front. Validate completeness and consistency when the case arrives, so rework loops disappear.
4. Route by complexity. Let routine cases flow straight through a pipeline with controls, and send complex ones to experienced people with everything prepared.
5. Redesign the roles. People move from typing and checking to handling exceptions, deciding and talking to customers. That needs training and new measures.
6. Keep the controls that matter. Redesign removes steps, not accountability: regulatory checks, segregation of duties and audit trails are rebuilt into the new flow.

## Why redesign is harder

A bolt-on fits inside one team; a redesign crosses departments, changes roles and needs a sponsor who owns the whole process. It takes longer and meets more resistance. It is also where most of the value is, because elapsed time, rework and handoffs, not single steps, are what the process map usually shows to be the problem.

## Summary

- Bolting AI onto a step speeds the step; redesigning the process can change the outcome.
- Hammer's principles still apply: outcomes over tasks, capture once at the source, checks in the flow, decisions where the work is.
- Ask why each step exists, and remove steps whose reason AI removes.
- Move checks to the front, route by complexity, and redesign roles around judgement.
- Keep the controls that matter, and expect a redesign to need a cross-department sponsor.
