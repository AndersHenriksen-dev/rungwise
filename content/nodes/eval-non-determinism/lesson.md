Run a language model twice on the same task and you may get two different answers, one right and one wrong. A single trial per task mixes two kinds of noise: which tasks you sampled, and which answer the model happened to give. Evals handle the second kind by running several trials per task, and by choosing a metric that matches how the system will be used.

## Several trials per task

Anthropic's agent eval guide defines a trial as one attempt at a task, and notes that teams run several because outputs vary. With $k$ trials per task, each task gets a per-task pass rate, such as 2 of 3. Average those per-task rates for the overall score. Anthropic's statistics guidance adds that averaging several answers per question before computing the standard error reduces the noise from the model's randomness; the error bar then mostly reflects which tasks you chose.

Trials cost money, so the number is a trade-off. Three to five trials per task is common for tasks where outputs vary; one is enough for tasks that are almost always passed or always failed.

## pass@k and pass^k

Two metrics answer two different questions. If a task's per-trial success rate is $p$ and trials are independent:

- pass@k is the chance that at least one of $k$ trials succeeds: $1 - (1 - p)^k$. It rises with $k$.
- pass^k is the chance that all $k$ trials succeed: $p^k$. It falls with $k$.

Anthropic's guide gives the example of a 75% per-trial rate over 3 trials: pass^3 is $0.75^3 \approx 42\%$, while pass@3 is about 98%.

## Which one fits

```visual
type: flow
caption: "Pick the metric that matches how the output is used."
nodes:
  - { id: use, label: "How is it used?", kind: gate }
  - { id: pick, label: "Best of k, checked", kind: tool }
  - { id: every, label: Must work every time, kind: human }
  - { id: at, label: pass@k, kind: end }
  - { id: hat, label: pass^k, kind: end }
edges:
  - { from: use, to: pick }
  - { from: use, to: every }
  - { from: pick, to: at }
  - { from: every, to: hat }
```

- pass@k fits when the system can try several times and a reliable check picks the good attempt, such as generating code and keeping the version that passes the tests. It measures what the system can do with retries.
- pass^k fits when every run reaches a customer and must be right, such as an assistant answering the same kind of question for thousands of people. It measures consistency.

For most customer-facing finance uses, consistency matters more. A system that answers a fee question right 75% of the time will give a quarter of customers a wrong fee, however good its best answer is.

## Temperature and settings

Settings such as temperature affect how much outputs vary. Evaluate with the settings you will use in production; an eval at different settings measures a different system. Lowering variation can help consistency, but it does not make a wrong answer right.

## Summary

- Outputs vary between runs, so run several trials per task where it matters, often 3 to 5.
- Average per-task rates; averaging trials reduces noise from the model's randomness.
- pass@k, $1 - (1 - p)^k$, is the chance at least one trial works; it fits retries with a reliable check.
- pass^k, $p^k$, is the chance every trial works; it fits customer-facing use where every run counts.
- Evaluate with production settings.
