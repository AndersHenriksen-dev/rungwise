Most eval questions are comparisons: is the new prompt better than the old one, is model B better than model A? Comparing two scores with their separate error bars throws away information. Both systems answered the same tasks, and that pairing makes the comparison much sharper. Anthropic's statistics guidance recommends analysing paired differences, and planning sample sizes with a power analysis.

## Paired differences

Run both systems on the same tasks. For each task, compute the difference in score, B minus A: with pass or fail grades, each difference is +1, 0 or -1. The mean of these differences is the improvement, and its standard error is the standard deviation of the differences divided by $\sqrt{n}$.

Why this helps: much of the variation in scores comes from task difficulty. Hard tasks are failed by both systems, easy ones passed by both. Those tasks give a difference of 0 and add no noise. Only the tasks where the systems disagree carry information. Anthropic reports that question scores of frontier models on popular evals are correlated at between 0.3 and 0.7; the higher the correlation, the smaller the standard error of the difference.

## A simple count

With pass or fail grades, the comparison reduces to the discordant tasks:

- $b$: tasks A passes and B fails.
- $c$: tasks B passes and A fails.

The improvement is $(c - b) / n$. If the two systems were equally good, $b$ and $c$ would be about equal. A quick check: when $b + c$ is not tiny, the difference is unlikely to be chance if

$$|c - b| > 2 \times \sqrt{b + c}$$

This is a rough form of McNemar's test, the standard test for paired pass or fail data.

## Power: how many tasks you need

Before running a comparison, decide the smallest improvement worth detecting, such as 3 points. A power analysis then gives the number of tasks needed to detect it reliably. The inputs are the effect size, how often the systems disagree, the false positive rate you accept (usually 5%) and the power you want (often 80%). A rough rule for paired pass or fail data at those settings:

$$n \approx \frac{8 \times d}{\Delta^2}$$

where $d$ is the share of tasks on which the systems disagree and $\Delta$ the improvement, both as fractions. If they disagree on 10% of tasks and you want to detect 3 points, $n \approx 8 \times 0.10 / 0.0009 \approx 890$ tasks.

```visual
type: flow
caption: "Plan the size first, run both systems on the same tasks, then test the paired difference."
nodes:
  - { id: plan, label: Power analysis, kind: tool }
  - { id: run, label: "Run both, same tasks", kind: llm }
  - { id: diff, label: Paired differences, kind: tool }
  - { id: test, label: "Beyond noise?", kind: gate }
  - { id: dec, label: Decide, kind: end }
edges:
  - { from: plan, to: run }
  - { from: run, to: diff }
  - { from: diff, to: test }
  - { from: test, to: dec }
```

## Fair comparisons

- Same tasks, same graders, same settings. Changing the grader between runs changes the instrument.
- Fix the comparison before looking. Choosing the metric or the subset after seeing results makes noise look like a win.
- Several trials per task where outputs vary, averaged before comparing.
- Report the mean difference, its standard error and interval, and the correlation, as Anthropic suggests, not only the two headline scores.

## Summary

- Compare systems on the same tasks and analyse the per-task differences.
- Pairing removes task difficulty from the noise; only discordant tasks carry information.
- For pass or fail data, compare $b$ and $c$; a gap above about $2\sqrt{b + c}$ is unlikely to be chance.
- Plan the number of tasks with a power analysis; small effects need many tasks.
- Keep graders and settings fixed, and decide the comparison before looking.
