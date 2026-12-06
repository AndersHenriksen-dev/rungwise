"Use AI for it" is often the wrong first answer. Automation comes in many forms, from a ten-line script to an autonomous agent, and each fits a different kind of work. An AI lead needs to know the whole range, because the cheapest reliable tool for a job is often not a language model, and the best systems usually combine several.

## The range

| Tool | What it does | Good at | Weak at |
|---|---|---|---|
| Script | Fixed code that moves or transforms data | Exact, repeatable, cheap | Anything not foreseen |
| Rules engine | Business rules kept as data, not code | Auditable decisions, frequent rule changes | Messy inputs |
| RPA | Software robots that click and type in screens | Legacy systems without an API | Screen changes, judgement |
| Classic ML | A model trained on labelled examples, often tables of numbers | Predicting from structured data: risk, fraud, churn | Text, little data, explaining itself |
| Deep learning | Large neural networks trained on images, audio or text | Perception: reading scans, speech | Needs much data and compute |
| Language model | A pre-trained model that follows instructions in text | Reading, writing, extracting, classifying text | Exactness, consistency, cost at volume |
| Agent | A language model that chooses tools and steps in a loop | Open-ended tasks with varied paths | Predictability, cost, control |

Language models are a kind of deep learning, trained once on huge amounts of text and then used for many tasks through instructions. The difference that matters in practice: classic ML and most deep learning need a model trained for your task on your labelled data; a language model can often start from instructions and a few examples.

## Determinism and judgement

```visual
type: flow
caption: "Moving right buys flexibility and costs predictability."
nodes:
  - { id: s, label: Script, kind: tool }
  - { id: r, label: Rules and RPA, kind: tool }
  - { id: m, label: Classic ML, kind: data }
  - { id: l, label: Language model, kind: llm }
  - { id: a, label: Agent, kind: llm }
edges:
  - { from: s, to: r }
  - { from: r, to: m }
  - { from: m, to: l }
  - { from: l, to: a }
```

Scripts, rules and RPA are deterministic: the same input gives the same output, and the logic can be read line by line. Models are statistical: their logic is learned from data rather than written down, they are right at some rate, and their errors must be measured and managed. A trained classic model gives the same score for the same input, but its logic is learned weights, not rules a person wrote, and a language model's output can vary even for the same input. Agents add another layer: they choose their own steps, so even the path varies.

Each step to the right handles messier inputs and less defined tasks, and costs predictability, explainability and often money per case. Anthropic's guidance on building agents makes the same point for AI systems: find the simplest solution that works, and add complexity only when it clearly improves results.

## Why this matters for a lead

- Proposals that use a language model where a rule would do cost more, fail more and are harder to audit.
- Proposals that force rules onto messy text fail on the cases the rules did not foresee.
- Many processes need several tools: a script to fetch, a model to read, rules to check, a person to decide.

## Summary

- Automation ranges from scripts and rules through RPA and ML to language models and agents.
- Scripts, rules and RPA are deterministic; models are right at a rate; agents also vary their path.
- Moving along the range buys flexibility with inputs and costs predictability and explainability.
- Classic ML needs task-specific training data; language models often start from instructions.
- Choose the simplest tool that works, and expect real processes to combine several.
