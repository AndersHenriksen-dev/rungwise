Every pattern so far had a path fixed in code. An agent hands the path to the model. Anthropic's guide draws the line
exactly there: workflows run models and tools through predefined code paths, while agents let the model direct its own
process and tool use. Under the hood an agent is short: a model calling tools in a loop, reading the results, until it
decides it is done.

## The loop

```visual
type: flow
caption: The model chooses each step from what the last one returned; code owns the limits.
nodes:
  - { id: goal, label: Goal, kind: data }
  - { id: model, label: Model, kind: llm }
  - { id: calls, label: "Tool calls?", kind: gate }
  - { id: tools, label: Run tools, kind: tool }
  - { id: limit, label: "Limit hit?", kind: gate }
  - { id: done, label: Answer, kind: end }
edges:
  - { from: goal, to: model }
  - { from: model, to: calls }
  - { from: calls, to: tools, label: yes }
  - { from: tools, to: limit }
  - { from: limit, to: model, label: no }
  - { from: calls, to: done, label: no }
```

1. Send the goal, the tools and the history.
2. If the response contains tool calls, run them and append the calls and their results to the history.
3. Repeat until the model answers with no tool call, or a limit in your code stops it.

That is the whole mechanism. The Claude Agent SDK calls one pass a turn: the model produces output, the SDK runs any
tool calls, and the results go straight back to the model without returning control to your code. The run ends with a
final answer and a result message carrying the cost, token usage and turn count.

## Ground truth at every step

What makes the loop work is not the model planning well up front but the model seeing what actually happened. The
guide says agents must get "ground truth" from the environment at each step, such as tool results or code execution,
to judge their progress. A test run that fails, a file that is not where it was expected, an API error: each is
feedback that a workflow's fixed path could not use, and an agent can.

So the quality of an agent depends heavily on the quality of the feedback its tools return. A tool that returns
"error" teaches nothing; one that returns "no file at src/auth.ts; did you mean src/lib/auth.ts?" lets the next step
recover. The compounding reliability lesson showed why: errors the agent can see get retried, silent errors compound.

## Who owns the exits

The model decides when the task is done. Your code decides when the run must stop anyway. The guide recommends
stopping conditions such as a maximum number of iterations to keep control, and the Agent SDK exposes two:

- **Maximum turns.** Count each turn with tool calls plus one for the final answer. Set it one short and the run ends with an "error max turns" result and no answer at all.
- **Maximum budget in USD.** The SDK checks spend after each response arrives, so the response that crosses the cap still completes and is billed. A cap is a stop signal, not a guarantee that spend never exceeds it.

Both end with a result whose subtype says why: success, max turns, max budget, or an error during execution. Only a
success carries the final text, so check the subtype before reading the answer. Add a wall-clock timeout of your own
for anything a person waits on.

## What a run costs

The cost model lesson's formula applies in full: each turn resends the system prompt, tools and the whole history, so
input grows with the square of the number of turns. An agent that takes 12 turns on an easy task and 60 on a hard one
does not cost 5 times as much on the hard one, it costs closer to 25 times as much in input. Prompt caching is not
optional for agents; it is what makes long runs affordable.

Turn counts are a distribution, not a number. Look at the 90th and 99th percentiles of turns and cost per run, because
budgets are blown by the tail: the run that loops on a flaky test, or keeps searching for a source that does not exist.

## Concurrency inside a turn

When the model asks for several tools in one turn, read-only calls can run at the same time; the Agent SDK runs
read-only tools such as file reads and searches concurrently, and tools that change state in order. Parallel calls cut
the wall-clock time of a turn without changing its token cost.

## When an agent is the right tool

The guide's test: use an agent for open-ended problems where the number of steps cannot be predicted and the path
cannot be hard-coded, in an environment you trust, with a model whose decisions you trust. The price is higher cost and
the potential for compounding errors, which is why it recommends extensive testing in sandboxed environments. When the
path can be written down, a workflow is cheaper, faster and easier to test.

## Summary

- An agent is a model calling tools in a loop on environmental feedback; a workflow's path is fixed in code.
- Tools must return feedback the model can act on, because that is what the loop runs on.
- The model ends the run when done; your code ends it on max turns, budget or time, and checks the result subtype.
- Input grows with the square of turns, so caching is essential and budgets must cover the tail.
- Use an agent when the steps cannot be predicted; otherwise use a workflow.
