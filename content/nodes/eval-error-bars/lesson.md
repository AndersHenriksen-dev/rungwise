An eval score is an estimate. If your system passes 85 of 100 tasks, its true pass rate on all similar tasks could easily be 78% or 92%. Without error bars, you cannot tell whether a change from 85% to 88% is progress or noise. Anthropic's guidance on the statistics of evals makes this its first recommendation: report a standard error with every score.

## The standard error of a pass rate

Treat your tasks as a sample from a larger universe of tasks you care about. For a pass rate $p$ measured on $n$ independent tasks, the standard error is

$$SE = \sqrt{\frac{p \times (1 - p)}{n}}$$

For scores that are not just pass or fail, use the general form, the sample standard deviation of the task scores divided by $\sqrt{n}$.

A 95% confidence interval is the score plus or minus 1.96 standard errors:

$$p \pm 1.96 \times SE$$

With 85 passes out of 100, $SE = \sqrt{0.85 \times 0.15 / 100} \approx 0.036$, so the interval is about 85% plus or minus 7 points: roughly 78% to 92%.

## More tasks, narrower bars

The standard error shrinks with the square root of $n$. Four times as many tasks halve the error bar. From 100 to 400 tasks, the 95% interval around 85% narrows from about 7 points to about 3.5 points either side. This is why a 20-task set is fine for finding failures but too small to tell 85% from 90%.

| Tasks | 95% interval around 85% |
|---|---|
| 50 | about 10 points either side |
| 100 | about 7 points |
| 400 | about 3.5 points |
| 1600 | about 1.7 points |

## When tasks are not independent

The formula assumes tasks are independent. Often they are not: ten questions about the same contract, or five tasks built from one customer file. If the system misreads that contract, it may fail all ten together. Anthropic recommends clustering the standard error on the unit that was sampled, such as the contract, and reports that clustered standard errors on popular evals can be more than three times the naive ones. Practical rule: if tasks come in groups, the effective sample size is closer to the number of groups than the number of tasks.

```visual
type: flow
caption: "Report the score with its interval, and cluster when tasks share a source."
nodes:
  - { id: scores, label: Task scores, kind: data }
  - { id: grp, label: "Grouped tasks?", kind: gate }
  - { id: naive, label: Standard error, kind: tool }
  - { id: clus, label: Clustered error, kind: tool }
  - { id: ci, label: Score with interval, kind: end }
edges:
  - { from: scores, to: grp }
  - { from: grp, to: naive, label: no }
  - { from: grp, to: clus, label: yes }
  - { from: naive, to: ci }
  - { from: clus, to: ci }
```

## Reading results with error bars

- Two scores whose intervals overlap heavily may not differ. The next lesson shows a sharper test for comparing two systems on the same tasks.
- A segment with 15 tasks has wide error bars; do not draw strong conclusions from its rate alone.
- Report the interval in every summary: "85% (95% interval 78% to 92%, 100 tasks)". It stops decisions being made on noise.

## Summary

- An eval score estimates a true rate; report its standard error.
- For a pass rate, $SE = \sqrt{p(1 - p)/n}$, and the 95% interval is $p \pm 1.96 \times SE$.
- Error bars shrink with the square root of $n$: four times the tasks halve them.
- Grouped tasks are not independent; cluster on the group, which can make errors several times larger.
- Small segments have wide intervals; state the interval with every score.
