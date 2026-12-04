Every workflow step whose output feeds code needs that output in a shape code can parse. Asking nicely for JSON works
most of the time, and "most of the time" across thousands of calls means a parser failure every day. Constrained
decoding moves the guarantee from the prompt into the sampler. It is worth knowing exactly what it guarantees, because
the rest is still your problem.

## How constrained decoding works

The provider compiles your JSON Schema into a grammar. While the model generates, any token that would take the output
outside the grammar is masked before sampling, so the model can only produce text the schema allows. Claude offers this
in two places (as of 2026-12-04):

- **JSON outputs:** the schema goes in the request's output format, and the response body is JSON that matches it.
- **Strict tool use:** setting strict on a tool definition makes the tool's name and input match its schema exactly.

Use JSON outputs when the answer itself is data, as in extraction or classification. Use strict tools when the model
decides between actions and you need each action's input to be valid.

```visual
type: flow
caption: The schema becomes a grammar that masks invalid tokens; the result still needs a meaning check.
nodes:
  - { id: schema, label: JSON Schema, kind: data }
  - { id: grammar, label: Grammar, kind: tool }
  - { id: decode, label: Masked decode, kind: llm }
  - { id: check, label: Value check, kind: gate }
  - { id: out, label: Typed object, kind: end }
edges:
  - { from: schema, to: grammar }
  - { from: grammar, to: decode }
  - { from: decode, to: check }
  - { from: check, to: out, label: valid }
  - { from: check, to: decode, label: retry }
```

## What is guaranteed, and what is not

The output parses and has the required fields with the right types. Three cases break even that, and the docs list them:

1. **Refusal.** If the model declines for safety reasons, the stop reason is "refusal", the status is still 200, the tokens are billed, and the output may not match the schema.
2. **Truncation.** If generation hits max_tokens, the stop reason says so and the JSON may be incomplete. Retry with a higher limit.
3. **Enum casing.** String enum and const values are not guaranteed in capitalisation; "Topic 3" can come back for "topic 3", with no error. Compare enum values case-insensitively and never define two values that differ only in case.

And the big one: a schema constrains form, not truth. A date field will hold a valid date, not necessarily the right
one. Validate values, such as totals that add up or ids that exist, in code after parsing.

## The schema subset

Not every JSON Schema feature compiles. Among the limits:

| Supported | Not supported |
|---|---|
| object, array, string, number, integer, boolean, null | recursive schemas |
| enum, const, anyOf, allOf, local references (ref, defs) | oneOf (use anyOf), not |
| required; additionalProperties must be false | minimum, maximum, multipleOf |
| formats such as date, email, uuid | minLength, maxLength |
| minItems of 0 or 1 | other array length limits |

Numeric and length constraints are the ones that surprise people. The SDK helpers move unsupported constraints into
field descriptions and check them on the client after the response, which is the right split: the grammar guarantees
shape, your code checks ranges.

## Complexity has a price

Compiling a grammar takes time. The first request with a new schema waits for compilation; the compiled grammar is then
cached for 24 hours from last use. Changing the schema's structure, or the set of tools alongside it, recompiles.
Changing the output format also invalidates the prompt cache for that conversation, so keep one schema per conversation.

There are hard limits per request: at most 20 strict tools, 24 optional parameters and 16 parameters with union types,
counted across all strict schemas together. The docs note that each optional parameter roughly doubles part of the
grammar's state space. That is the reason to make fields required with an explicit null or default, rather than
optional: two optional fields can be four shapes, ten can be over a thousand.

## Field order and reasoning fields

Required properties come out first, in schema order, followed by optional ones. If you rely on order, for example to
stream a decision field before a long explanation, make every property required.

A schema field that asks for step-by-step reasoning can trigger a refusal of its own: the docs say such a field may
lead to a reasoning extraction refusal. Let the model think in its thinking blocks and ask the schema for a short
explanation instead. A reasoning field placed before the answer also costs output tokens on every call, while thinking
already does that job.

## Summary

- Constrained decoding masks tokens that would break the schema: JSON outputs for data, strict tools for actions.
- Refusals, truncation and enum casing can still break the shape; meaning is never guaranteed.
- No numeric ranges, string lengths, oneOf or recursion; check those in code.
- First use compiles a grammar, cached for 24 hours; optional fields multiply its size.
- Required fields come first; ask for a short explanation, not reasoning, in the schema.
