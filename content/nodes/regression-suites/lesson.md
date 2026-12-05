An AI system changes more often than it seems. Prompts are edited, tools are added, retrieval sources are updated, and providers release new model versions and retire old ones. Each change can fix one thing and break another. A regression suite is the set of evals that runs on every change and says whether anything that used to work has stopped working.

## What goes in the suite

Anthropic's agent eval guide separates capability evals, which start with low pass rates and show progress, from regression evals, which should pass at close to 100%. The regression suite holds:

- Tasks the system reliably passes today, graduated from capability evals.
- Every production failure that was fixed, so it cannot come back unnoticed.
- Hard constraints: must-refuse cases, forbidden actions, required disclosures.

Keep it fast and cheap enough to run on every change. A suite that takes a day to run will be skipped.

## Running it like tests

```visual
type: flow
caption: "Every change runs the suite; drops block the release until explained."
nodes:
  - { id: change, label: Prompt or model change, kind: data }
  - { id: suite, label: Regression suite, kind: tool }
  - { id: gate, label: "Any drop?", kind: gate }
  - { id: ship, label: Release, kind: end }
  - { id: look, label: Read failures, kind: human }
edges:
  - { from: change, to: suite }
  - { from: suite, to: gate }
  - { from: gate, to: ship, label: no }
  - { from: gate, to: look, label: yes }
```

Run the suite automatically when a prompt, tool, retrieval source or model changes, in the same way code tests run on every commit. Set clear thresholds: hard constraints must pass every time; other tasks may have a small allowed drop, set with the error bars in mind so that noise does not block every change.

When something fails, read the transcripts. Some failures are real regressions. Others show that the old reference answer was wrong, or that the new behaviour is also acceptable; update the task, and record why.

## Model upgrades

Providers release new versions and retire old ones on published schedules. A model upgrade is the biggest single change most AI systems see, and it is not optional for ever. Treat it as a project:

- Run the full regression suite and the capability evals on the new model with your current prompts.
- Compare with paired differences, and read failures by segment. A new model can be better on average and worse on your hardest segment.
- Expect to adjust prompts. Instructions tuned for one model can work differently on the next.
- Check cost and speed, not only quality.

Track the retirement dates of the models you depend on, and start testing replacements well before them.

## Saturation and renewal

A suite where everything passes forever stops telling you much. Anthropic notes that saturated evals give no signal for improvement; a public coding benchmark went from about 40% to over 80% in one year. Keep the capability side growing with harder, newer tasks, and prune regression tasks that duplicate each other.

## Summary

- A regression suite runs on every change and catches what stopped working.
- Fill it with graduated capability tasks, every fixed production failure and the hard constraints.
- Keep it fast; set thresholds with error bars in mind, and hard constraints at 100%.
- Treat model upgrades as projects: full evals, paired comparison by segment, prompt adjustments, cost check.
- Renew capability tasks as they saturate, and track the retirement dates of your models.
