The eval set decides what your scores mean. A set of easy, made-up questions gives a high score that says nothing about real use. A set drawn from real work, with its awkward cases, gives a lower score that you can trust and improve.

## Start small and real

Anthropic's guide to agent evals recommends starting with about 20 to 50 simple tasks drawn from real failures, rather than waiting until you have hundreds. A small set that exists this week beats a perfect set planned for next quarter. Grow it as you learn.

Good places to find tasks:

- Real inputs from the process the system will serve, sampled across the year, products and customer types.
- Cases where the current system or the pilot failed, or where staff overrode it.
- Edge cases the business knows about: unusual documents, missing fields, foreign languages, very long inputs.
- Cases that must be refused or escalated, such as requests outside the system's scope.

## What a good task contains

- The input exactly as the system will receive it.
- A clear success criterion: a reference answer, a rule the answer must satisfy, or a rubric.
- Enough context that two experts would agree on the grade. If they would not, the task is ambiguous and its failures tell you little.

A useful test is to ask: could a competent person solve this task from what is given, and would two graders agree on the result? If not, rewrite the task before using it.

## Coverage and balance

```visual
type: flow
caption: "An eval set mixes typical, hard and must-refuse cases from real sources."
nodes:
  - { id: logs, label: Real inputs, kind: data }
  - { id: fails, label: Known failures, kind: data }
  - { id: edge, label: Edge cases, kind: data }
  - { id: set, label: Eval set, kind: tool }
  - { id: label, label: Expert labels, kind: human }
edges:
  - { from: logs, to: set }
  - { from: fails, to: set }
  - { from: edge, to: set }
  - { from: label, to: set }
```

Decide on purpose how the set is mixed. If 90% of real cases are routine, a set that is 90% routine measures the average experience; a set with more hard cases measures robustness. Many teams keep both: a sample that mirrors production, and a stress set of hard cases. Tag each task by type so you can see results per segment, not only one overall rate.

Test both sides of a behaviour. If the system should refuse out-of-scope requests, include requests it should answer too; otherwise a system that refuses everything scores perfectly.

## Labels and data care

Reference answers should come from people who know the work, and disagreements should be settled and written down. Real inputs often hold personal data: remove or mask what the eval does not need, and store the set with the same access controls as the source data.

## Keep it honest

- Do not tune prompts while looking only at the eval set's answers, or the set stops measuring anything new. Keep a held-out part that is checked less often.
- Add each new production failure as a task once it is understood.
- Review old tasks when the process or the rules change, so the reference answers stay right.

## Summary

- Start with 20 to 50 real tasks, many from real failures, and grow from there.
- Each task needs its real input and a success criterion two experts would agree on.
- Mix typical, hard and must-refuse cases on purpose, and tag tasks by segment.
- Test both sides of a behaviour, so doing nothing cannot score well.
- Keep a held-out part, add new failures, and protect personal data in the set.
