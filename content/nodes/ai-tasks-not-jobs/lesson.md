The most common mistake in planning AI across a company is to ask which jobs AI can do. Language models do not do jobs. They do tasks: draft this reply, extract these fields, summarise this file, write this function. A job is a bundle of tasks, some of which a model does well, some badly, and some not at all. Planning at the job level produces either hype ("AI will replace the claims team") or dismissal ("AI cannot do underwriting"). Planning at the task level produces projects.

## The unit of analysis

```visual
type: flow
caption: "Break jobs into tasks, test each task, then rebuild the workflow around the results."
nodes:
  - { id: job, label: Job, kind: human }
  - { id: tasks, label: Tasks, kind: data }
  - { id: fit, label: "AI fit?", kind: gate }
  - { id: auto, label: Automate, kind: llm }
  - { id: aug, label: Assist, kind: tool }
  - { id: keep, label: Keep human, kind: human }
edges:
  - { from: job, to: tasks }
  - { from: tasks, to: fit }
  - { from: fit, to: auto, label: high }
  - { from: fit, to: aug, label: medium }
  - { from: fit, to: keep, label: low }
```

Take a credit officer's week. It contains reading applications, chasing missing documents, extracting income from payslips, checking policy rules, writing credit memos, calling customers with bad news, and judging borderline cases. Those tasks differ hugely in how well AI can do them:

- Extracting figures from documents: high fit, measurable, and easy to check.
- Drafting the credit memo from structured inputs: good fit as a draft the officer edits.
- Checking policy rules: better done by code than by a model, since the rules are explicit.
- Judging borderline cases: the officer's core value, and a high-risk AI use under the AI Act if automated.
- Calling a customer with bad news: human.

The project is not "AI credit officer". It is "document extraction plus memo drafting for credit officers", and it frees time for the judgement and the calls.

## Automate or augment

Each task that fits can be handled two ways. Automation means the model does the task and a person checks the output or a sample of it. Augmentation means the model helps a person do the task: suggests, drafts, explains, critiques. Anthropic's Economic Index tracks this split in real usage. Its March 2026 report found that work through the API, where companies build models into their own systems, is far more directive than chat use, with customer service tasks common, while chat use leans toward collaboration such as learning and validation. Both patterns are real; they fit different tasks.

A rule of thumb: automate when the output can be checked cheaply and errors are cheap to fix; augment when the output needs judgement to check or errors are expensive.

## Where value concentrates

Usage data shows heavy concentration. In the same report, the top ten tasks accounted for about a fifth of chat conversations and about a third of API traffic, with coding the single largest category. Inside a company the pattern repeats: a small number of high-volume tasks, such as answering customer emails, handling documents or writing code, hold most of the value. A task inventory that weights by volume finds them quickly.

## Workflows, not tasks alone

Freeing time on one task only creates value if the workflow absorbs it. If extraction now takes 2 minutes instead of 15, but applications still wait three days in a queue for a review slot, the customer sees no change. Task-level analysis finds the opportunities; workflow-level redesign captures them. That is also why the best projects often combine several tasks in one workflow, using the patterns from the agent area: a chain for extraction and drafting, a router for case types, a human checkpoint for the decision.

## Summary

- Models do tasks, not jobs; plan at the task level.
- Score each task's fit, then decide whether to automate it, augment it, or leave it with a person.
- Automate where output is cheap to check and errors cheap to fix; augment where judgement or high error cost is involved.
- Value concentrates in a few high-volume tasks.
- Time saved on a task becomes value only when the workflow is redesigned around it.
