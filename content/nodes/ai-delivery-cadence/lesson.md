AI work does not fit a feature backlog well. Whether a change helps is unknown until it is tested, so the team's rhythm should be built around the test set, not around tickets closed.

## The weekly loop starts with reading failures

1. Read 30 to 50 real failures from the past week: wrong answers, overrides, complaints.
2. Group them by cause: missing knowledge, wrong format, bad retrieval, ambiguous input.
3. Add examples of the biggest group to the test set.
4. Change one thing aimed at that group.
5. Rerun the test set and ship only if quality rises and nothing tracked drops.

Most of the gain comes from step 1. Teams that skip it tune at random.

## Start the test set small and from real failures

Anthropic's guide to agent evals recommends starting with about 20 to 50 tasks drawn from real failures, rather than waiting for hundreds. The set grows every week from step 3. A test set built once and never extended stops catching the failures that matter now.

## Time-box experiments with a question and a stop

"Try a bigger model" is not a task. "Does the larger tier cut misrouted urgent cases below 1% on the test set, within 2 weeks?" is. Write the question, the measure and the end date. When the date comes, decide: adopt, drop, or one more box with a narrower question.

## Limit work in progress

The Kanban Guide asks teams to control the number of items between start and finish. For AI teams, cap open experiments, such as 1 or 2 per engineer. Parallel experiments on the same system also muddle the test results, since you cannot tell which change moved the number.

## Report quality, not activity

The weekly update shows the quality trend on the test set, the top failure group and what is being tried for it, and cost per case. "12 tickets closed" says nothing about whether the system got better.

```visual
type: flow
caption: "The week starts with failures and ends with a measured change."
nodes:
  - { id: read, label: Read failures, kind: human }
  - { id: group, label: Group by cause, kind: tool }
  - { id: add, label: Add to test set, kind: data }
  - { id: change, label: Change one thing, kind: tool }
  - { id: test, label: "Better, nothing worse?", kind: gate }
  - { id: ship, label: Ship, kind: end }
edges:
  - { from: read, to: group }
  - { from: group, to: add }
  - { from: add, to: change }
  - { from: change, to: test }
  - { from: test, to: ship, label: yes }
```
