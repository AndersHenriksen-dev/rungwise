A step that works 95% of the time sounds reliable. Twenty of them in a row do not. This lesson is the arithmetic behind
the most common surprise in agent engineering: a demo where every step looks good, and a production run that fails
most of the time. Anthropic's guide warns that the autonomy of agents brings the potential for compounding errors;
here is how fast they compound, and what stops it.

## The product rule

If a run needs $n$ steps to all succeed, and each succeeds independently with probability $p$, the run succeeds with
probability

$$P = p^n$$

| Per step $p$ | 5 steps | 20 steps | 100 steps |
|---|---|---|---|
| 0.99 | 95.1% | 81.8% | 36.6% |
| 0.95 | 77.4% | 35.8% | 0.6% |
| 0.90 | 59.0% | 12.2% | 0.003% |

A useful approximation for $p$ close to 1 is $p^n \approx e^{-n(1 - p)}$: what matters is the expected number of
failures, $n(1 - p)$. At 1 failure expected per run, about 37% of runs succeed, whatever the mix of $n$ and $p$.

## Working backwards

To reach a target run success $T$ over $n$ steps, each step needs

$$p = T^{1/n}$$

For 90% over 20 steps, $0.9^{1/20} = 0.9948$: each step must fail less than 1 time in 190. That is why the step-level
evals of a long workflow must be far stricter than the end-to-end target suggests. Halving the number of steps does
more for reliability than most prompt tweaks.

## Checks change the rule

The product rule assumes every error is fatal. Checks break that assumption. Suppose a check after a step catches a
fraction $c$ of its errors, and a caught step is retried once with the same success rate $p$. The step now fails only
if it errs and is missed, or it errs, is caught and the retry errs too:

$$1 - p_\text{eff} = (1 - p)((1 - c) + c(1 - p))$$

At $p = 0.95$ and $c = 0.8$: $1 - p_\text{eff} = 0.05 \times (0.2 + 0.8 \times 0.05) = 0.012$, so $p_\text{eff} = 0.988$.
Over 20 steps, run success rises from 35.8% to $0.988^{20} = 78.5\%$. The check more than doubles the success rate,
for the price of a cheap test and a few retries.

```visual
type: flow
caption: A check after each step turns many fatal errors into retries.
nodes:
  - { id: s1, label: Step 1, kind: llm }
  - { id: c1, label: Check, kind: gate }
  - { id: s2, label: Step 2, kind: llm }
  - { id: c2, label: Check, kind: gate }
  - { id: done, label: Run succeeds, kind: end }
edges:
  - { from: s1, to: c1 }
  - { from: c1, to: s1, label: retry }
  - { from: c1, to: s2, label: pass }
  - { from: s2, to: c2 }
  - { from: c2, to: s2, label: retry }
  - { from: c2, to: done, label: pass }
```

## Where the model is wrong

Two assumptions in $p^n$ rarely hold, and both matter.

**Errors are not independent.** A step that misreads a requirement early makes later steps wrong in a consistent way.
Correlated errors cluster in the same runs, so more runs succeed completely and the failures are worse when they come.
The average looks better than $p^n$; the worst cases look worse.

**Not every error is fatal.** An agent that reads a tool error and tries another approach is running its own check and
retry. That recovery is the main reason agents can do long tasks at all. But it needs feedback the agent can see: a
failing test, an error message, a result that contradicts the plan. Silent errors, a wrong number that looks plausible,
get no recovery and compound at the full rate.

So the practical question for every step is not only "how often does it fail?" but "when it fails, does anything
notice?"

## What to do with this

- **Count the steps.** Before building, estimate $n$ and the per-step success you can measure; compute $p^n$. If it is far below what you need, change the design, not the prompt.
- **Shorten the path.** Merge steps a model does well together; move steps that code can do (formatting, arithmetic, lookups) out of the model.
- **Make errors loud.** Prefer tools that fail with clear messages, outputs with schemas, and checks that run in code.
- **Check where it is cheap and errors are silent.** Those are the steps where a check buys the most.
- **Measure end to end too.** Because errors correlate, the product of step rates is an estimate; the run success rate on real tasks is the number to trust.

## Summary

- Independent steps multiply: $P = p^n$, roughly $e^{-n(1 - p)}$.
- For a target $T$ over $n$ steps, each step needs $p = T^{1/n}$.
- A check with catch rate $c$ and one retry cuts the step failure rate to $(1 - p)((1 - c) + c(1 - p))$.
- Correlated errors and visible errors bend the rule; silent errors compound at full rate.
- Fewer steps and louder errors beat better prompts on long paths.
