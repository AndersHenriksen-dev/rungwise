In an evaluator and optimizer loop, one call produces a draft and another judges it and gives feedback, and the draft
is revised until it passes or the loop gives up. It is the first workflow with a cycle, which makes it powerful and
also the first one that can run away.

## The shape

```visual
type: flow
caption: Draft, judge, revise; the loop needs both a pass condition and a round limit.
nodes:
  - { id: task, label: Task, kind: data }
  - { id: gen, label: Generate, kind: llm }
  - { id: judge, label: Evaluate, kind: gate }
  - { id: out, label: Accept, kind: end }
  - { id: fail, label: Give up, kind: human }
edges:
  - { from: task, to: gen }
  - { from: gen, to: judge }
  - { from: judge, to: gen, label: feedback }
  - { from: judge, to: out, label: pass }
  - { from: judge, to: fail, label: max rounds }
```

Anthropic's guide gives two signs that a task fits: a person's written feedback visibly improves the model's output,
and a model can write that feedback itself. Literary translation is its example: the first draft misses nuances that a
critic can name. If neither sign holds, more rounds only spend money.

## The evaluator is the whole game

The loop can never be better than its evaluator. Rank evaluators by how much you can trust a pass:

1. **Deterministic checks.** Tests that run, a compiler, a schema, a calculation done in code. A pass means something.
2. **A model judge with a rubric.** Specific criteria, each pass or fail, with a quote from the draft as evidence. Good when criteria are clear.
3. **A model judge asked "is this good?"** Vague, lenient and easily satisfied. Close to no evaluator at all.

A model judging its own output with the same prompt and context shares its blind spots: what it did not notice while
writing, it tends not to notice while judging. Give the evaluator a different role, the criteria, and where possible
tools or ground truth that the generator did not have.

Feedback has to be actionable. "Improve the tone" sends the generator in a random direction; "paragraph 2 uses informal
words such as 'gonna'; the brief asks for formal register" can be acted on. Ask the evaluator for the failing criterion,
the evidence and the fix.

## The arithmetic of rounds

Suppose each draft passes a perfect evaluator with probability $q$, independently, and the loop allows at most $k$
rounds. The chance of ending with a pass is

$$P_\text{pass} = 1 - (1 - q)^k$$

and the expected number of rounds is

$$E[\text{rounds}] = \sum_{i=0}^{k-1} (1 - q)^i = \frac{1 - (1 - q)^k}{q}$$

At $q = 0.6$ and $k = 3$: $P_\text{pass} = 1 - 0.4^3 = 93.6\%$ and $E[\text{rounds}] = 0.936 \div 0.6 = 1.56$. Most runs
stop after one round, so the loop costs 1.56 times a single attempt, not 3.

Real loops are kinder and harsher than this model. Kinder, because feedback raises $q$ in later rounds. Harsher,
because the evaluator errs: it rejects some good drafts, which costs a round, and accepts some bad ones, which ends the
loop with a failure that looks like a success. With an evaluator that accepts a bad draft 10% of the time, roughly 1 in
10 of the bad drafts it judges ends the loop stamped "passed".

## Stopping

A loop needs three exits, all in code:

- **Pass:** the evaluator accepts.
- **Budget:** a maximum number of rounds, or of tokens.
- **No progress:** the same criterion fails twice with no change, or the draft oscillates between two versions. Stop early; another round will not help.

On giving up, return the best draft with the evaluator's remaining objections attached, or send it to a person. A loop
that silently returns its last draft hides exactly the cases that most need a human.

Each round also grows the context if the history is kept: draft, critique, draft, critique. Keep only the latest draft
and the latest feedback, and the cost per round stays flat.

## When the loop is not worth it

If the first draft passes 98% of the time, the loop mostly costs one evaluation per run for a 2% gain. That may still
be worth it when an error is expensive, but price it. And if the generator cannot act on the feedback, because the fix
needs information it does not have, rounds will repeat the same failure. That is a sign the task needs a tool, a
retrieval step or a person, not another round.

## Summary

- Generate, evaluate, revise, with a cycle that needs code-level exits.
- The loop is only as good as its evaluator: tests beat rubric judges, which beat vague judges.
- With pass rate $q$ and $k$ rounds: $1 - (1 - q)^k$ pass, $(1 - (1 - q)^k) \div q$ rounds expected.
- Exits: pass, budget, no progress; on failure, return the objections or escalate.
- Keep only the latest draft and feedback in context.
