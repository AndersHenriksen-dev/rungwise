Most AI pilots end with a positive survey and no decision. They show the tool works on some cases and that users like it, which was never in doubt. A pilot worth running answers the questions the business case left open: what the net time saving really is, how accurate the system is on your data, how many people adopt it, and whether the freed time is captured. It is an experiment with a decision at the end.

## Decide before you start

```visual
type: flow
caption: "Metrics, baseline and stop rules are fixed before the first user logs in."
nodes:
  - { id: q, label: Open questions, kind: data }
  - { id: m, label: Metrics, kind: gate }
  - { id: base, label: Baseline, kind: data }
  - { id: run, label: Run pilot, kind: tool }
  - { id: dec, label: "Go, fix, stop?", kind: gate }
  - { id: out, label: Decision, kind: end }
edges:
  - { from: q, to: m }
  - { from: m, to: base }
  - { from: base, to: run }
  - { from: run, to: dec }
  - { from: dec, to: out }
  - { from: dec, to: run, label: fix }
```

Write these down and get the business owner to sign them:

- The decision the pilot informs: scale, fix and rerun, or stop.
- Three to five metrics, each tied to a factor in the business case: accuracy on the evaluation set, net handling time, adoption among eligible users, error rate reaching customers, and a capture measure such as backlog or overtime.
- Thresholds for each: what counts as good enough to scale and what means stop.
- The baseline: the same metrics measured on the current process, before or alongside the pilot.
- Duration and scope: which team, which case types, how many weeks.

Deciding thresholds after seeing results turns the pilot into a negotiation.

## Measure against something

Before-and-after comparisons are weak, because other things change over the same weeks: volumes, staffing, seasons. Stronger designs:

- A control group. Some teams or case types use the tool, comparable ones do not, over the same period.
- Random assignment of cases. Each incoming case goes to the tool path or the normal path at random.
- Shadow mode. The tool runs on live cases but its output is not used; staff work as usual, and you compare the tool's output with theirs. This measures accuracy safely before anyone relies on it, and is often the right first step for higher-risk uses.

## Enough cases to tell

A pilot with 40 cases cannot tell 85% accuracy from 95%. For a measured proportion $p$ from $n$ cases, the 95% margin of error is about

$$1.96 \sqrt{\frac{p (1 - p)}{n}}$$

At $p = 0.9$ and $n = 100$, that is about plus or minus 6 points. At $n = 400$ it is about 3 points. Size the pilot so the margin is smaller than the gap between your scale and stop thresholds.

## Measure net time properly

Time savings are where pilots most often mislead. Studies of AI use, including Anthropic's 2025 estimate of task time savings, note that they cannot see the time people spend checking and fixing output outside the tool. Your pilot can. Time the whole task, from opening the case to closing it, in both groups, rather than asking users how much time they think they saved. Self-reports run high.

## Watch the right risks

NIST's framework calls the stage after mapping the context "Measure": assessing the risks identified, with metrics. In a pilot, that means tracking the errors that matter, not just the average. Look at errors by case type and customer group, check a sample of outputs by hand every week, and log every case where staff overrode or ignored the tool, with the reason. Those logs are the best source of fixes before scaling.

## Summary

- A pilot is an experiment with a decision at the end: scale, fix or stop.
- Fix metrics, thresholds, baseline, scope and duration before starting, and get them signed.
- Use control groups, random assignment or shadow mode rather than before-and-after.
- Size the pilot so the margin of error is smaller than the gap between scale and stop thresholds.
- Time whole tasks rather than trusting self-reports, and track errors by type with override logs.
