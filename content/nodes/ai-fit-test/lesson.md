Not every task in the candidate list should get AI, and not every task that should gets the same kind. The fit test asks a fixed set of questions about each candidate, so that "AI could help" turns into a scored, comparable answer. It runs before value sizing, because a task that fails the fit test has no value to size.

## Question zero: would something simpler do?

```visual
type: flow
direction: down
caption: "Rule out simpler tools first; then score the remaining fit."
nodes:
  - { id: task, label: Candidate task, kind: data }
  - { id: rule, label: "Rules do it?", kind: gate }
  - { id: code, label: Code or RPA, kind: tool }
  - { id: score, label: Score fit, kind: gate }
  - { id: llm, label: Model task, kind: llm }
  - { id: drop, label: Drop or park, kind: end }
edges:
  - { from: task, to: rule }
  - { from: rule, to: code, label: yes }
  - { from: rule, to: score, label: no }
  - { from: score, to: llm, label: strong }
  - { from: score, to: drop, label: weak }
```

Anthropic's guide to building agents starts with the simplest solution possible, and the same holds one level up. If a task has explicit rules, structured inputs and structured outputs, such as checking that a field is filled or routing by product code, a rule, a script or an existing system does it more cheaply, more predictably and with easier testing. Language models earn their place where inputs are messy and the work needs reading, writing or judgement on text.

## Six fit criteria

Score each from 1 (poor) to 5 (strong):

| Criterion | Strong fit looks like | Poor fit looks like |
|---|---|---|
| Input | Free text, documents, emails, calls | Clean tables and codes |
| Checkability | Output can be checked fast, or against a source | Checking takes as long as doing |
| Error cost | Errors are caught downstream or cheap to fix | Errors reach customers or decisions unseen |
| Volume and repetition | Hundreds or thousands a week, similar shape | Rare, each one different |
| Examples and data | Past cases with known good outputs exist | No examples, no way to tell good from bad |
| Stability | The task's rules change slowly | The task changes every month |

Checkability and error cost decide the mode. High checkability and low error cost point to automation with sampled review. Low checkability or high error cost point to augmentation, where a person owns the output. When both are poor, the task is not ready for AI, however impressive a demo looks.

Examples and data matter for a reason that is easy to miss: without past cases with known good outputs, you cannot build an evaluation set, so you cannot tell whether the system works. A candidate that scores 1 here needs a data-gathering step before any build.

## Gates that override the score

Some answers end the discussion whatever the total, so check them before scoring, as cheap exits:

- The use would be a prohibited practice under the AI Act.
- The output feeds a decision about people with no realistic way to give meaningful human review, where the GDPR's automated decision rules would bite.
- The data needed cannot lawfully be used for the purpose.

Other answers do not end it but change the path. A task in a high-risk area, such as creditworthiness, goes on with a compliance track and a longer timeline. NIST's framework calls this mapping the context: knowing who is affected and how before measuring and managing the risk.

## Reading the scores

A total out of 30 is a ranking tool, not a verdict. Two candidates with the same total can differ completely: one may fail on checkability, which is often fixable with better source links, while the other fails on examples, which needs months of data collection. Keep the six scores visible, not just the sum, and write one line on what would raise each weak score.

## A worked example

Matching incoming invoices to purchase orders at an insurer: inputs are PDFs in many layouts (5), output is a match that can be checked against the order (4), mismatches are caught at payment approval (4), 6,000 a week (5), three years of matched history (5), rules stable (4). Total 27, mode automation with sampled review. Compare drafting responses to regulator queries: free text (5), checking needs an expert (2), errors are costly (1), 15 a month (1), few examples (2), every query differs (2). Total 13, and the low error-cost score means augmentation at most.

## Summary

- First ask whether rules or code would do the task; use a model only where text and judgement are involved.
- Score six criteria: input, checkability, error cost, volume, examples and stability.
- Checkability and error cost decide between automation and augmentation.
- Hard gates, such as prohibited uses or unlawful data, override any score.
- Keep the individual scores visible, and note what would raise each weak one.
