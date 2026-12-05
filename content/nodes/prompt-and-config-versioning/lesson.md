In an AI feature, the prompt is code. Changing one sentence of the system prompt can change thousands of answers a day, as much as any code change. Yet prompts are often edited in a web console, copied between environments by hand, and changed by whoever has access, with no record. Versioning brings them under the same control as the rest of the system.

## What counts as configuration

The behaviour of an AI feature is set by more than the model:

- The model name, pinned as the model lifecycle lesson describes.
- The system prompt and any prompt templates.
- Tool definitions: names, descriptions and parameters, which the model reads like a prompt.
- Retrieval settings: which index, how many chunks, which reranker.
- Request settings: maximum output tokens, effort or reasoning settings, timeouts.
- Guardrails: classifier thresholds, allow lists, output checks.

Any of these can change answers. Treat them all as one versioned bundle.

## How to version it

- **Store it in version control** next to the code, as files, not in a console.
- **Review every change** like code: a second person reads the diff and the evaluation results.
- **Gate changes on evaluations:** a change merges only if the regression suite passes and quality does not drop.
- **Give each bundle a version** and send it with every request, so traces show which version produced each answer. The OpenTelemetry conventions for generative AI already record the model on each call; add your own attribute for the prompt version.
- **Promote, do not edit:** the same version moves from test to production; nobody edits production directly.

```visual
type: flow
caption: "A prompt change follows the same path as a code change."
nodes:
  - { id: edit, label: Edit in a branch, kind: human }
  - { id: eval, label: Regression suite, kind: tool }
  - { id: rev, label: Review, kind: human }
  - { id: ver, label: New version, kind: data }
  - { id: prod, label: Staged rollout, kind: end }
edges:
  - { from: edit, to: eval }
  - { from: eval, to: rev }
  - { from: rev, to: ver }
  - { from: ver, to: prod }
```

Even a small internal tool benefits from a light version of this: prompts in a repository and a version on each log line cost little and grow with the tool.

## Why it pays off

When answers go wrong, the first question is "what changed?". With versions in every trace, the answer takes a minute: quality dropped at 14:00, version 41 went live at 13:55, roll back to 40. Without versions, the team argues for days about whether anything changed at all. Versioning also gives auditors and supervisors what they ask for: who changed the system's behaviour, when, why, and on what evidence.

## Summary

- A prompt is code: one sentence can change thousands of answers.
- Version the whole bundle: model, prompts, tool definitions, retrieval settings, request settings and guardrails.
- Store in version control, review changes, gate on evaluations, and promote the same version through environments.
- Record the version on every trace so "what changed?" takes a minute.
- Versioning gives auditors who, when, why and on what evidence.
