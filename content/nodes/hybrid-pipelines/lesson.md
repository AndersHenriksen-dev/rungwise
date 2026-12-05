Most automated processes that work well in finance are not one tool but a chain: code moves data, a model reads what code cannot, rules check what must hold, a classic model scores, and people take the cases nothing else should decide. Designing that chain well matters more than the choice of any single model.

## A typical shape

```visual
type: flow
caption: "Each stage does what it is best at, and every stage can send a case to a person."
nodes:
  - { id: get, label: Fetch and normalise, kind: tool }
  - { id: read, label: Model reads, kind: llm }
  - { id: check, label: Rules validate, kind: gate }
  - { id: score, label: Score or decide, kind: tool }
  - { id: hum, label: Person on exceptions, kind: human }
  - { id: act, label: Act and log, kind: end }
edges:
  - { from: get, to: read }
  - { from: read, to: check }
  - { from: check, to: score, label: valid }
  - { from: check, to: hum, label: invalid }
  - { from: score, to: act }
  - { from: hum, to: act }
```

- Fetch and normalise: scripts or integrations collect inputs and put them in a standard form.
- Read: a language model or a vision model turns documents and text into structured fields, with a confidence or a flag for unclear cases.
- Validate: rules check what must be true: totals add up, dates are in range, the customer exists, amounts are within limits.
- Decide: rules or a classic model make the decision where it can be made automatically.
- Exceptions: anything that fails validation, is flagged as unclear or exceeds a limit goes to a person, with what the pipeline found so far.
- Act and log: code executes the result and records what each stage did.

## Design principles

- Put cheap, deterministic steps first. Filtering out duplicates, spam or out-of-scope cases with rules before any model call saves money and removes noise.
- Make the model's output structured. Fields with types can be validated; prose cannot.
- Check model outputs against independent facts. If the model extracts an invoice total, compare it with the sum of the lines; if it extracts a customer number, look it up.
- Keep decisions with consequences out of the model where possible. A model can prepare a refund decision; a rule or a person approves it.
- Make every stage able to hand off. A case that does not fit should go to a person with context, not be forced through.
- Log each stage's input and output, so a wrong result can be traced to the stage that caused it.

## Why stages compound

Each stage has its own success rate, and the pipeline's straight-through rate is roughly their product. Validation does not lower accuracy; it moves errors from "silently wrong" to "sent to a person". That is usually the trade you want: a lower straight-through rate with fewer silent errors.

If extraction is right 95% of the time and validation catches 80% of extraction errors, then of 1,000 cases about 950 are right, 40 are caught and sent to people, and 10 slip through wrong. Without validation, all 50 errors would slip through.

## Testing a pipeline

Evaluate each stage on its own, with the graders that suit it, and the whole pipeline end to end. Stage evals show where to improve; the end-to-end eval shows what the process actually delivers.

## Summary

- Good automation is usually a chain: fetch, read, validate, decide, exceptions, act and log.
- Run cheap deterministic filters before model calls, and ask models for structured output.
- Validate model outputs against independent facts, and keep consequential decisions in rules or with people.
- Validation turns silent errors into handoffs; the straight-through rate falls, the error rate falls more.
- Log every stage, and evaluate stages and the whole pipeline.
