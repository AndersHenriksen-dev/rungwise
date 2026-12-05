With the range of tools in view, the choice for a given task comes down to a few questions about the input, the rules, the errors and the volume. Asked in order, they point to the simplest tool that will do the job, and show where a combination is needed.

## Five questions

1. How structured is the input? Fields in a system point to scripts and rules. Free text, scans and emails point to a language model, or deep learning for images and speech.
2. Can the logic be written down? If an expert can list the conditions, write them as code or rules. If the expert says "it depends, I know it when I see it", that is judgement, and a model is needed.
3. How often do the rules change? Frequent changes favour a rules engine that analysts can edit, or a model steered by instructions, over code that needs a release.
4. How are errors caught, and what do they cost? Deterministic tools fail loudly on unexpected inputs. Models fail quietly at a rate. Where an error is costly and hard to spot, keep the decision deterministic or with a person, and use a model only to prepare it.
5. What volume and cost per case? At millions of cases a day, even a fraction of a cent per model call adds up. Classic models and rules cost almost nothing per case.

Two more questions apply to any system: must each decision be explained to a customer or supervisor, and is there an API, or only a screen?

## A decision path

```visual
type: flow
caption: "Ask about the input first, then the logic, then errors and volume."
nodes:
  - { id: in, label: "Input structured?", kind: gate }
  - { id: logic, label: "Logic listable?", kind: gate }
  - { id: rules, label: Script or rules, kind: tool }
  - { id: labels, label: "Labelled history?", kind: gate }
  - { id: ml, label: Classic ML, kind: tool }
  - { id: llm, label: Language model, kind: llm }
edges:
  - { from: in, to: logic, label: yes }
  - { from: in, to: llm, label: no }
  - { from: logic, to: rules, label: yes }
  - { from: logic, to: labels, label: no }
  - { from: labels, to: ml, label: yes }
  - { from: labels, to: llm, label: no }
```

The path gives a first answer. Then check it against errors, volume and explanation: a language model chosen for messy input may still need rules around it to catch costly errors, and a classic model may need simple, interpretable features if decisions must be explained.

## Agents last

An agent is the right choice only when the path through the task cannot be fixed in advance: the steps depend on what is found along the way. If the steps are known, a fixed workflow with model calls at the points that need judgement is cheaper, more predictable and easier to test. Anthropic's guidance on building effective agents draws the same line between workflows and agents.

## Compare on total cost

For each candidate, estimate cost per case including errors:

$$C = c_{run} + e \times c_{error} + r \times c_{review}$$

where $c_{run}$ is the running cost per case, $e$ the error rate, $c_{error}$ the cost of an error that gets through, $r$ the share sent to people and $c_{review}$ the cost of a review. A tool that is cheap to run but errs often can be the most expensive.

## Summary

- Ask in order: input structure, whether logic can be written down, rule change rate, error cost, volume.
- Structured input and listable logic point to scripts or rules; structured data with labels to classic ML; text and judgement to a language model.
- Agents only when the path cannot be fixed in advance; otherwise a workflow.
- Check the first answer against error cost, volume and explanation needs.
- Compare tools on total cost per case, including errors and reviews.
