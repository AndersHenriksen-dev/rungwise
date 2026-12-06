An agent does not give one answer; it takes a series of steps, calls tools and changes things. That makes it harder to evaluate. Did it reach the right result? Did it get there safely? Did it waste twenty tool calls on a two-step job? Anthropic's guide to agent evals gives clear advice: grade what the agent produced, read the transcripts, and give partial credit where a task has parts.

## Grade the outcome, not the path

There are usually many valid ways to complete a task. An agent that checks the customer record before the payment history, rather than after, has not failed. Anthropic warns that strict checks on the exact sequence of steps are brittle and penalise valid, creative solutions. Grade the outcome: the final state in the systems the agent touched.

- Did the right record change, with the right values?
- Is the report on file with the correct figures?
- Were no other records changed?

The last check matters. An agent that completes the task and also edits three unrelated records has failed, even if the intended change is correct.

## Where the path does matter

Some rules about the path are not style but requirements:

- Forbidden actions: never send a payment without approval, never email a customer from a test environment.
- Required checks: always run the sanctions screening before onboarding.
- Limits: stay within a budget of tool calls, time or cost.

Grade these as hard constraints on the transcript, separately from the outcome. A correct outcome reached by skipping a required check is a fail.

## Partial credit

Long agent tasks often have several parts. Score each part, so you can see that the agent gets the data gathering right but the final calculation wrong, rather than only "failed". Report both the partial score and the share of tasks fully completed.

```visual
type: flow
caption: "Grade the outcome, check hard constraints on the transcript, and read failures."
nodes:
  - { id: run, label: Agent trial, kind: llm }
  - { id: state, label: Outcome check, kind: gate }
  - { id: rules, label: Constraint check, kind: gate }
  - { id: parts, label: Partial credit, kind: tool }
  - { id: read, label: Read transcripts, kind: human }
edges:
  - { from: run, to: state }
  - { from: run, to: rules }
  - { from: state, to: parts }
  - { from: rules, to: parts }
  - { from: parts, to: read }
```

## Read the transcripts

Anthropic's guide is direct about this: you will not know whether your graders work unless you read the transcripts and grades from many trials. Transcripts show whether a failure was the agent's fault or the eval's: an ambiguous instruction, a broken test environment, a grader that rejected a valid result. Their example is a benchmark where a model scored 42% before grading bugs and unclear task specifications were fixed and a less constrained scaffold was used, and 95% after.

## The environment

Agent evals need an environment the agent can act on: test copies of the systems, with known starting data, reset between trials. If trials share state, one trial's changes can make another pass or fail. Isolation is part of a fair eval.

## Efficiency

Track cost per task, tool calls and time next to the pass rate. Two agents with the same pass rate can differ by ten times in cost, and an agent that loops before succeeding will cost more in production.

## Summary

- Grade the outcome in the systems the agent touched, not the exact sequence of steps.
- Check that nothing else changed, and grade forbidden actions and required checks as hard constraints.
- Give partial credit on multi-part tasks, and report the share fully completed.
- Read transcripts to tell agent failures from eval failures.
- Run in isolated, reset test environments, and track cost and tool calls with the pass rate.
