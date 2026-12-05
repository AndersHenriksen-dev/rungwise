Orchestrator and workers looks like parallel fan-out drawn twice: one box splits, several work, one merges. The
difference is who draws the split. In fan-out, code fixes the branches in advance. Here a model, the orchestrator,
reads the input and decides what the subtasks are, how many, and who does each, then combines what comes back.

## The shape

```visual
type: flow
caption: The orchestrator decides the subtasks at run time, delegates them and synthesises the results.
nodes:
  - { id: task, label: Task, kind: data }
  - { id: lead, label: Orchestrator, kind: llm }
  - { id: w1, label: Worker 1, kind: llm }
  - { id: w2, label: Worker 2, kind: llm }
  - { id: w3, label: Worker 3, kind: llm }
  - { id: synth, label: Synthesise, kind: llm }
  - { id: out, label: Result, kind: end }
edges:
  - { from: task, to: lead }
  - { from: lead, to: w1 }
  - { from: lead, to: w2 }
  - { from: lead, to: w3 }
  - { from: w1, to: synth }
  - { from: w2, to: synth }
  - { from: w3, to: synth }
  - { from: synth, to: lead, label: "more?" }
  - { from: synth, to: out }
```

Anthropic's guide uses it where the subtasks cannot be predicted: a coding change whose files depend on the request,
or a search across sources that are not known until you look. Its research system is the worked example: a lead agent
plans, spawns subagents that search in parallel, each in its own context window, and then decides whether more
research is needed.

## Why it works: spending tokens in parallel

The research post is candid about the mechanism. On its browsing evaluation, token usage alone explained 80% of the
variance in performance, with the number of tool calls and the model choice explaining most of the rest. Workers let a
system spend more tokens on a problem than one context window can hold, and spend them at the same time. With an
Opus 4 lead and Sonnet 4 subagents, the multi-agent system beat a single Opus 4 agent by 90.2% on Anthropic's internal
research evaluation, mostly on breadth-first questions with many independent directions.

The price is stated just as plainly: agents used about 4 times the tokens of a chat, and multi-agent systems about 15
times. The pattern pays only where the value of the answer covers that.

## The delegation message is the interface

A worker knows only what the orchestrator tells it. The post found that short instructions such as "research the
semiconductor shortage" led workers to misread the task or run the same searches as each other. Its fix was a
checklist for every delegation:

- the objective;
- the output format;
- which tools and sources to use;
- clear boundaries: what is in this worker's scope and what belongs to others.

Without boundaries, workers duplicate work and leave gaps. Without an output format, the synthesis step has to
reconcile shapes before it can reconcile facts.

## Scaling effort to the task

Models are poor judges of how much effort a task deserves. The research system's early versions spawned 50 subagents
for simple queries. The fix was explicit scaling rules in the lead's prompt:

| Task | Workers | Tool calls each |
|---|---|---|
| Simple fact-finding | 1 | 3 to 10 |
| Direct comparison | 2 to 4 | 10 to 15 |
| Complex research | more than 10 | divided by clear responsibility |

Rules like these cap the cost of easy questions, where over-investment was the most common failure.

## The cost and the bottleneck

Cost multiplies. If the orchestrator spends $L$ tokens and spawns $w$ workers that each spend $W$, a run costs about
$L + wW$. With $L = 40{,}000$, $W = 60{,}000$ and $w = 5$, that is 340,000 tokens, against, say, 80,000 for a single
agent. Parallelism buys time, not tokens.

Synchronous orchestration adds a latency trap: the lead waits for every worker in a round, so one slow worker holds up
the rest, the fan-out tail problem again. The post notes that its lead could not steer workers mid-task and that the
whole system could block on one search. Asynchronous designs remove the wait at the price of harder coordination.

## Results that bypass the orchestrator

Every worker result that passes through the lead costs the lead's context and risks a game of telephone. The post's
remedy: workers write substantial outputs, such as code or a report section, to storage and return a short reference
and summary. The lead reasons over summaries and the final step assembles the stored pieces.

## When not to use it

The post names the misfits: tasks where every agent needs the same context, or where subtasks depend heavily on each
other in real time. Most coding tasks have fewer truly parallel parts than research. If the subtasks are known in
advance, fan-out is cheaper; if they are few and sequential, one agent is better.

## Summary

- An orchestrator decides the subtasks at run time; fan-out fixes them in code.
- It wins by spending more tokens in parallel; multi-agent runs cost about 15 times a chat in Anthropic's data.
- Each delegation needs an objective, an output format, tool guidance and boundaries.
- Put effort-scaling rules in the orchestrator's prompt.
- Cost is about $L + wW$; let large worker outputs bypass the orchestrator.
