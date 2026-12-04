Fan-out runs several model calls at the same time and merges their outputs in code. Anthropic's guide names two
variants: sectioning, where independent parts of a task run side by side, and voting, where the same task runs several
times to get a more reliable answer. Both buy something with extra calls; the arithmetic says how much.

## The shape

```visual
type: flow
caption: Calls run side by side and code merges them; the slowest branch sets the wait.
nodes:
  - { id: in, label: Input, kind: data }
  - { id: split, label: Fan out, kind: tool }
  - { id: a, label: Call A, kind: llm }
  - { id: b, label: Call B, kind: llm }
  - { id: c, label: Call C, kind: llm }
  - { id: merge, label: Aggregate, kind: tool }
  - { id: out, label: Result, kind: end }
edges:
  - { from: in, to: split }
  - { from: split, to: a }
  - { from: split, to: b }
  - { from: split, to: c }
  - { from: a, to: merge }
  - { from: b, to: merge }
  - { from: c, to: merge }
  - { from: merge, to: out }
```

The branches are fixed in code, as in a chain, but they do not depend on each other. The merge is ordinary code: a
concatenation, a vote count, a rule.

## Sectioning

Sectioning splits a task into parts that need no knowledge of each other. The guide's examples: one call answers the
user while another screens the request for misuse, and an eval where each call grades one aspect of a response. Its
observation is that a model generally does better when each consideration gets its own call than when one call juggles
them all.

Sectioning saves time when the parts would otherwise run in sequence. A chain's wait is the sum of its steps; a fan-out's
wait is the slowest branch. Four checks of 3, 4, 2 and 6 seconds take 15 seconds in a chain and 6 in parallel. The token
cost is the same either way, plus the context each branch has to repeat.

There is a catch in the "slowest branch" rule. If each call usually takes 3 seconds but 5% of calls take 15, a single
call is slow 5% of the time, while a fan-out of 10 is slow whenever any branch is:

$$1 - 0.95^{10} = 0.40$$

Wide fan-outs turn rare slow calls into common slow runs. Set a timeout per branch and decide what the merge does
without a late branch.

## Voting

Voting runs the same task $n$ times and takes the majority. If each run is right with probability $p$ and runs are
independent, three runs give a correct majority when at least two are right:

$$P_3 = p^3 + 3p^2(1 - p)$$

At $p = 0.8$: $0.512 + 0.384 = 0.896$. Three times the cost lifts accuracy from 80% to 89.6%.

Two warnings. First, the gain needs $p > 0.5$; below that, voting makes things worse, since the majority converges on
the wrong answer. Second, and more important in practice, runs of the same model on the same prompt are not
independent. They share the model's blind spots, so when it is wrong it is often wrong the same way, and the real gain
is smaller than the formula. Diversity helps: different prompts, different context order, or different models.

Voting also needs answers that can be compared. It works on labels, numbers and yes or no; on free text you need a
judge to decide which answers agree, and that judge is a new source of error.

## Thresholds: any, majority, all

The merge rule decides the trade between missed problems and false alarms. The guide's example is a code review for
vulnerabilities in which several prompts each flag problems. Suppose each reviewer catches a real issue with
probability 0.7 and wrongly flags clean code with probability 0.05, independently. With three reviewers:

| Rule | Catches a real issue | False alarm on clean code |
|---|---|---|
| any one flags | $1 - 0.3^3 = 97.3\%$ | $1 - 0.95^3 = 14.3\%$ |
| majority flags | $0.7^3 + 3 \times 0.7^2 \times 0.3 = 78.4\%$ | $0.05^3 + 3 \times 0.05^2 \times 0.95 = 0.7\%$ |

"Any" is for when a miss is expensive and a human checks the flags; "majority" is for when false alarms are costly.
Pick the rule from the cost of each mistake, not from habit.

## When fan-out fits

- The parts are truly independent, so no branch needs another's output.
- Latency matters enough to pay for concurrency, or reliability matters enough to pay for repeats.
- The outputs can be merged by code.

When the parts are not known in advance and must be decided from the input, that is orchestrator and workers, the topic
of a later lesson.

## Summary

- Sectioning runs independent parts side by side; the wait is the slowest branch, not the sum.
- Wide fan-outs make rare slow calls common: $1 - (1 - s)^n$ of runs hit at least one.
- Majority of three: $p^3 + 3p^2(1 - p)$, helpful only above $p = 0.5$ and overstated when runs share blind spots.
- The merge rule (any, majority, all) trades missed problems against false alarms.
