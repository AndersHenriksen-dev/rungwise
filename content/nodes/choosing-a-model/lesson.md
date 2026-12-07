The adoption area asked whether to configure, buy or build. Once you build on model APIs, the next question is which model. Teams often pick the newest, largest model for everything, or the cheapest for everything. Both are expensive mistakes. The right model is the cheapest one that meets the quality bar on your own tasks, at the latency the task needs.

## Model tiers

Most providers sell a family of models in tiers. On Anthropic's price list (as of 2026-12-07), per million tokens:

| Tier | Example | Input | Output | Typical use |
|---|---|---|---|---|
| Small | Claude Haiku 5.5 | 0.10 USD | 0.50 USD | Classification, extraction, routing, high volume |
| Mid | Claude Sonnet 5.5 | 2 USD | 10 USD | Most drafting, analysis and agent work |
| Large | Claude Opus 5.5 | 4 USD | 20 USD | The hardest reasoning, long agent tasks |

The small model costs 20 times less than the mid one for input. If it handles a task as well, using the mid model wastes 95% of the spend.

## Public benchmarks are a starting point

Leaderboards rank models on general tasks: coding, maths, knowledge tests. They tell you which models are worth testing, not which one fits your task. A model that leads on a coding benchmark may be no better at classifying Danish complaint emails. Your own evaluation set, built as the evaluation area describes, is what decides.

## A selection process

1. **Define the bar:** the quality, latency and cost per task the use case needs, before testing anything.
2. **Shortlist:** 2 to 4 candidates, including at least one smaller tier than you think you need.
3. **Test on your set:** the same prompts and cases for each, with enough cases to tell a real difference from noise.
4. **Compare cost per task, not per token:** a stronger model that needs fewer retries or shorter prompts can cost less per finished task.
5. **Pick the cheapest model that clears the bar,** and write down why, with the scores.

```visual
type: flow
caption: "Start from the bar, not from the model."
nodes:
  - { id: bar, label: Set the bar, kind: data }
  - { id: short, label: Shortlist models, kind: tool }
  - { id: test, label: Test on your set, kind: tool }
  - { id: pick, label: Cheapest that clears, kind: gate }
  - { id: rec, label: Record the choice, kind: end }
edges:
  - { from: bar, to: short }
  - { from: short, to: test }
  - { from: test, to: pick }
  - { from: pick, to: rec }
```

## Other factors

- **Latency:** a small model answers faster, which matters for live chat and voice.
- **Context window and features:** can it take the documents, tools and output formats the task needs?
- **Data location and terms:** where the model runs and what the provider may do with your data, covered in later lessons.
- **Lifecycle:** how long the model is expected to stay available; the production area covers retirement.

Re-run the comparison when a new model arrives. A task that needed the mid tier last year may run on the small tier this year.

## Toolkit: model choice record

Keep one short record per feature, so the choice can be checked and repeated:

| Field | Example |
|---|---|
| Task and volume | Route customer emails, 300,000 a month |
| Bar | 95% correct category, under 2 seconds, under 0.002 USD per email |
| Candidates tested | Haiku 5.5, Sonnet 5.5 |
| Results | Haiku 96%, 0.8 s, 0.0004 USD; Sonnet 97%, 1.9 s, 0.006 USD |
| Choice and reason | Haiku: clears the bar at a fifteenth of the cost |
| Re-check | When a new model launches or traffic mix changes |

## Summary

- Pick the cheapest model that clears your quality, latency and cost bar on your own tasks.
- Tiers differ greatly in price: on Anthropic's list, small input costs 0.10 USD per million tokens against 2 for mid.
- Public benchmarks shortlist; your evaluation set decides.
- Compare cost per finished task, test at least one smaller tier, and record the choice.
- Re-run the comparison when new models arrive.
