An AI system that looks good in a demo can still fail on one case in five. Trying a few prompts and judging by feel, often called a vibe check, cannot tell 80% from 90%, and it cannot tell whether last week's prompt change made things better or worse. Evals are the tests of AI systems: a fixed set of cases, a way to score each one, and a number you can track. Without them, every change to a prompt, a model or a tool is a guess.

## Why ordinary tests are not enough

Traditional software gives the same output for the same input, so a test passes or fails. A language model can answer the same question differently on two runs, and many answers can be acceptable. Evals deal with this by scoring many cases, often several times each, and reporting rates rather than single passes.

## The vocabulary

Anthropic's engineering guide to agent evals uses five terms that are worth adopting:

- Task: one test case, with its inputs and what counts as success.
- Trial: one attempt at a task. Because outputs vary, a task is often run for several trials.
- Grader: the logic that scores a trial. A task can have several graders.
- Transcript: the full record of a trial, including tool calls and intermediate steps.
- Outcome: the final state the system left behind, such as whether a booking really exists in the database, not whether the system said it did.

```visual
type: flow
caption: "An eval runs each task for one or more trials, grades the result and reports a rate."
nodes:
  - { id: task, label: Task, kind: data }
  - { id: run, label: Trial, kind: llm }
  - { id: out, label: Transcript and outcome, kind: data }
  - { id: grade, label: Grader, kind: gate }
  - { id: score, label: Pass rate, kind: end }
edges:
  - { from: task, to: run }
  - { from: run, to: out }
  - { from: out, to: grade }
  - { from: grade, to: score }
```

## Two kinds of eval

- Capability evals ask what the system can do well. They should start with a low pass rate, so there is room to improve and a signal when you do.
- Regression evals ask whether the system still does what it used to. They should pass at close to 100%, and any drop is a warning.

When a capability eval reaches a high pass rate, its tasks can move into the regression suite, so the gain is protected from later changes.

## What evals buy you

- Speed. A change can be judged in minutes instead of by weeks of user complaints.
- Safe upgrades. A new model version can be tested on your own cases before it goes live.
- Honest reporting. A pass rate with a known test set is evidence; "it seems better" is not.
- Focus. Failing cases show where to work next.

## When the score is not the truth

An eval is only as good as its tasks and graders. Ambiguous tasks, wrong reference answers and buggy graders all produce scores that mislead. Anthropic reports a case where a model first scored 42% on a public benchmark and 95% after grading bugs and unclear task specifications were fixed and the agent was run with a less constrained scaffold. Read the transcripts of failed trials before you trust a number, and check that each failure is the system's fault, not the eval's.

## Summary

- Evals replace vibe checks with a fixed set of tasks, graders and a tracked rate.
- Task, trial, grader, transcript and outcome are the basic terms.
- Capability evals start low and show progress; regression evals stay near 100% and catch breakage.
- Read failed transcripts before trusting a score: the eval can be wrong.
