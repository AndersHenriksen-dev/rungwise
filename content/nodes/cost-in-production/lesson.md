The agents area showed how to estimate the cost of one call and how caching and routing lower it. In production the question changes from "what does a call cost?" to "what does this feature cost per useful result, and who notices when that moves?". This lesson covers measuring cost in a running system and the levers that cut it without hurting quality.

## Cost per completed task, not per call

A user's task can take several calls: retrieval, a first draft, a tool call, a retry after an error, a check by a second model. The meaningful unit is the cost per completed task, including retries and failures. A feature whose calls cost 0.10 kr each but needs 6 of them per task, and succeeds 80% of the time, costs 6 × 0.10 / 0.8 = 0.75 kr per successful task. That is the number to compare with the value of the task.

## Attribute every token

Record tokens and cost on every trace with the feature, the configuration version and the user group. Then a cost rise can be traced to its cause in minutes: a new prompt that made answers longer, a feature that went viral, or a loop in an agent. On the Claude API, workspaces let you separate features and set spend limits per workspace, so one feature cannot spend another's budget.

## The levers

| Lever | What it saves | Trade-off |
|---|---|---|
| Batch processing | Anthropic's Message Batches API charges 50% of standard prices | Results within 24 hours, and a batch not done by then expires; most finish in under 1 hour |
| Prompt caching | Repeated prompt content read from cache at a fraction of the input price; discounts stack with batch, though cache hits in batches are best effort | Cache entries expire after about 5 minutes without use by default |
| Shorter outputs | Output tokens cost more than input tokens | Answers must still be complete |
| Smaller model for easy cases | Routing sends simple requests to a cheaper model | Needs a router and evaluation of both paths |
| Trim context | Fewer retrieved chunks, shorter history | Can lower answer quality if cut too far |
| Fewer retries | Fix the causes of failures | Requires looking at error data |

Batch suits anything that does not need an answer now: overnight document summaries, monthly classification of transactions, evaluation runs. A batch holds up to 100,000 requests or 256 MB, and results can be downloaded for 29 days.

```visual
type: flow
caption: "Measure per task, find the driver, pull the matching lever."
nodes:
  - { id: meas, label: Cost per task, kind: data }
  - { id: attr, label: Attribute by feature, kind: tool }
  - { id: driver, label: Find the driver, kind: gate }
  - { id: lever, label: Pull a lever, kind: human }
  - { id: check, label: Check quality held, kind: end }
edges:
  - { from: meas, to: attr }
  - { from: attr, to: driver }
  - { from: driver, to: lever }
  - { from: lever, to: check }
```

## Guard quality

Every cost lever can lower quality. Run the regression suite before and after any cost change, and track quality SLIs alongside cost. A 30% saving that raises the error rate on credit questions is not a saving.

## Summary

- Measure cost per completed task, including retries and failures, and compare it with the task's value.
- Attribute tokens to feature, version and user group on every trace; separate features with workspaces and spend limits.
- Levers: batch at 50% of standard prices within 24 hours, caching, shorter outputs, routing, trimmed context, fewer retries.
- Batch suits work that can wait: overnight summaries, classification, evaluation runs.
- Check quality after every cost change.
