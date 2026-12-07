Most stalled AI projects are missing a role, not a model. The work spans business, data, engineering, evaluation and risk, and a gap in any one of them stops the rest.

## Six roles cover the work

| Role | Owns | Typical gap when missing |
|---|---|---|
| Product owner | The outcome, the scope, the gate decisions | Endless pilots with no decision |
| Domain expert | What a right answer is; labels and review | Tests that measure the wrong thing |
| AI engineer | Prompts, retrieval, tools, model choice | Nothing gets built |
| Data engineer | Access, pipelines, data quality | Months waiting for data |
| Evaluation owner | Test sets, graders, quality reports | Nobody knows if it works |
| Platform and operations | Gateway, logging, cost, uptime | Each project rebuilds the basics |

Roles are not people. In a team of 4, one person often holds 2 roles. What matters is that each role has a named holder.

## The domain expert is the role most often missing

Engineers can build the system, but only someone who does the work today can say whether an answer is right. Without a domain expert, test sets are built from guesses and the model is tuned to the wrong target. Budget a fixed share of a domain expert's time during build, for example a fifth to a half, written into the plan with their manager's agreement, not borrowed in spare hours.

## Name an evaluation owner before the first build

Evaluation is easy to treat as everyone's job, which makes it nobody's. One person owns the test sets, runs them on every change, and reports quality in numbers. In small teams the product owner or a senior engineer holds it; what matters is that a change cannot ship without their report.

## NIST calls them AI actors

NIST's AI RMF describes the people across the AI lifecycle as AI actors, with different tasks at design, development, deployment, operation and evaluation. Its Govern function expects roles and responsibilities for managing AI risk to be documented and clear. A role table like the one above is the simplest form of that.

## Hire for the gap you have now

The first hire fills the role whose absence blocks the most work today, not the most impressive title. A team with 3 engineers and no data access needs a data engineer before a fourth engineer. Re-check the table every quarter; the gap moves as the work moves from build to operation.

```visual
type: flow
caption: "Each role hands work to the next; a gap anywhere stops the flow."
nodes:
  - { id: po, label: Product owner, kind: human }
  - { id: dom, label: Domain expert, kind: human }
  - { id: eng, label: AI and data engineers, kind: tool }
  - { id: ev, label: Evaluation owner, kind: gate }
  - { id: ops, label: Platform and operations, kind: end }
edges:
  - { from: po, to: dom }
  - { from: dom, to: eng }
  - { from: eng, to: ev }
  - { from: ev, to: ops }
```
