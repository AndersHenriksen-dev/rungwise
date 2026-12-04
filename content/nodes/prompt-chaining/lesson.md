A prompt chain splits a task into fixed steps, and each model call works on the output of the one before. It is the
simplest workflow, and Anthropic's own guide puts it first for a reason: when a task decomposes cleanly, a chain of
easy calls beats one hard call, and every step is a place to look.

## The shape

The steps are known in advance and written in code. Between any two of them you can put a gate: a check in ordinary
code that decides whether the run continues, retries the step, or stops.

```visual
type: flow
caption: Fixed steps in code, with a check between them that can stop or retry the run.
nodes:
  - { id: in, label: Input, kind: data }
  - { id: outline, label: Outline, kind: llm }
  - { id: gate, label: Check, kind: gate }
  - { id: draft, label: Draft, kind: llm }
  - { id: polish, label: Translate, kind: llm }
  - { id: out, label: Output, kind: end }
edges:
  - { from: in, to: outline }
  - { from: outline, to: gate }
  - { from: gate, to: outline, label: retry }
  - { from: gate, to: draft, label: pass }
  - { from: draft, to: polish }
  - { from: polish, to: out }
```

The trade is latency for accuracy. Each call has a narrower job, so it is easier to get right, to test and to prompt.
In return the steps run one after another, so the total wait is the sum of the steps.

## Why easier steps win

A single prompt that must extract facts, decide what matters, write a summary and translate it asks the model to hold
four objectives at once, and a failure anywhere is a failure of the whole. Split into a chain, each step gets one
objective and its own instructions, examples and, where it helps, its own model. Extraction can run on a small cheap
model while the writing step uses a larger one.

There is a second gain that is easy to miss: observability. A chain leaves an intermediate output after every step.
When the final answer is wrong you can see which step went wrong, and you can build an eval for that step alone.

## Gates

A gate is code, not a model call: a schema check, a count, a lookup that an id exists, a rule that the outline has
between 4 and 8 sections. Because a gate is cheap and deterministic, it is worth putting one wherever a step is
error-prone and the next step is expensive.

A worked example. An extraction step costs 0.002 USD and is wrong 8% of the time. The writing step after it costs
0.05 USD. A gate catches 90% of the extraction errors and retries the step once.

Without the gate, 8% of runs reach the writer with bad input. With it, an error gets through if the gate misses it, or
if the gate catches it and the retry is wrong too:

$$0.08 \times (0.10 + 0.90 \times 0.08) = 0.08 \times 0.172 = 0.0138$$

So 1.4% of runs instead of 8%, at an extra cost of $0.08 \times 0.90 \times 0.002 = 0.000144$ USD per run for retries.
Each bad final document avoided costs about 0.002 USD in retries; a human finding and redoing one costs far more.

## Hand-offs between steps

Each step only knows what you pass it. That is the chain's main failure mode: information the first step dropped is
gone for good. If step 3 needs the original document's tone and step 2 produced a list of facts, step 3 cannot recover
the tone. Pass the original input along to any step that needs it, not just the previous step's output.

Make hand-offs structured. A step that returns JSON with a schema gives the gate something to check and the next step
a predictable input. Free text between steps invites the next prompt to misread it.

## When a chain fits

The guide's test is whether the task can be cleanly decomposed into fixed subtasks. Good cases: writing marketing copy
and then translating it; writing an outline, checking it against criteria, then writing the document. Poor cases: tasks
where the steps depend on what earlier steps find, such as debugging, where step 2 might be "read the logs" or "read
the config" depending on the error. That needs a router or an agent, the topics of later lessons.

A chain is also not free. Every step resends its instructions and its input. A five-step chain whose steps each read a
20,000-token document pays for 100,000 input tokens, where one call would pay 20,000. Pass each step only what it needs,
and cache each step's fixed prefix.

## Summary

- A chain runs fixed steps in code, trading latency (the sum of the steps) for accuracy and observability.
- Gates are cheap code checks between steps; place them after error-prone steps and before expensive ones.
- An error gets past a gate with one retry with probability $e \times ((1 - c) + c \times e)$, for error rate $e$ and catch rate $c$.
- Each step sees only what you pass it, so forward the original input where it is needed, in a structured form.
- Use a chain when the steps are known in advance; when they depend on what is found, use a router or an agent.
