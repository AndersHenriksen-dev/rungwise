An agent stops in the happy case when the model answers without calling a tool. Everything else that ends a run is something you wrote. The guide says the task often ends on completion, but it is common to add stopping conditions, such as a maximum number of iterations, to keep control. This lesson is about writing those conditions so they fire for the right reasons, and about the two ways a long run goes bad before any of them fire: loops and drift.

## Three ways a run goes wrong

- A loop: the agent repeats an action that does not change anything, such as rerunning the same failing test with the same code.
- Oscillation: it alternates between two states, such as fixing test A by breaking test B and back.
- Drift: it keeps making progress, but on the wrong goal, because the original instruction has faded under thousands of tokens of tool output.

Loops and oscillation waste money in a way you can see in the trace. Drift is worse, because each step looks reasonable on its own. Anthropic's context engineering guide calls the underlying effect context rot: as the window fills, the model's ability to recall information from it declines, so context has diminishing returns.

## Layers of stopping

```visual
type: flow
caption: "Cheap checks run every turn; the hard caps catch whatever they miss."
nodes:
  - { id: turn, label: Turn ends, kind: llm }
  - { id: done, label: "Goal met?", kind: gate }
  - { id: prog, label: "Progress?", kind: gate }
  - { id: cap, label: "Cap hit?", kind: gate }
  - { id: next, label: Next turn, kind: llm }
  - { id: human, label: Escalate, kind: human }
  - { id: end, label: Stop, kind: end }
edges:
  - { from: turn, to: done }
  - { from: done, to: end, label: yes }
  - { from: done, to: prog, label: no }
  - { from: prog, to: human, label: no }
  - { from: prog, to: cap, label: yes }
  - { from: cap, to: human, label: yes }
  - { from: cap, to: next, label: no }
```

1. Success checks. A test suite passes, a schema validates, an evaluator scores above a threshold. Prefer checks in code over the model's own claim that it is done.
2. Progress checks. Stop or escalate when the same tool call with the same arguments repeats, when the diff or state hash has not changed in three turns, or when an evaluator's score stops rising.
3. Hard caps. A turn cap and a spend cap. In the Claude Agent SDK these are max turns and max budget in USD, and hitting either ends the run with an error result subtype rather than a final answer.

The caps are a backstop, not a design. If runs regularly end on the cap, the agent is missing a tool, a success check or a progress check.

Two SDK details matter when you set the caps. The turn count includes the final text-only turn, so a cap of N allows N − 1 tool-using turns plus the answer. And spend is checked after each response arrives, so the response that crosses the budget still completes. Leave headroom for one response, and for any subagents still running.

## Sizing an iteration cap

For evaluator loops, model each round as an independent pass with probability $q$. Then the chance a run is still going after $k$ rounds is

$$(1 - q)^{k}$$

and the expected number of rounds is $1 \div q$. To make sure only a share $\epsilon$ of runs reach the cap, solve for $k$:

$$k = \frac{\ln \epsilon}{\ln (1 - q)}$$

With $q = 0.4$ and $\epsilon = 0.02$, $k = \ln 0.02 \div \ln 0.6 = 7.7$, so a cap of 8 rounds lets 98% of runs finish on their own. In practice rounds are not independent: a draft that failed three times often fails a fourth for the same reason. That is why a plateau check beats a bigger cap. If the score has not risen for two rounds, more rounds rarely help.

## Fighting drift

Drift is a context problem, so the fixes are context fixes.

- Restate the goal. Keep the original task and acceptance criteria in the system prompt or a pinned message, not only in the first user turn.
- Keep a progress file. The context engineering guide describes agents keeping a to-do list or a notes file, so state survives across dozens of tool calls and across compaction.
- Compact with care. A compaction summary must keep the goal, decisions and open findings, or the agent forgets why it was doing what it was doing.
- Checkpoint. On long runs, have a cheap call compare the last few actions against the goal every N turns.

## Loops between components

Loops also appear between parts of a system: two agents handing a case back and forth, or an evaluator and generator that disagree forever because the rubric is ambiguous. The fixes are the same layers: a hop or round limit, a progress check, and a human fallback. A loop that ends on escalation to a person, with the trace attached, is a feature. A loop that ends silently on the cap with no record of why is a bug.

## What to log

Log the reason each run ended: success check, progress stop, turn cap, spend cap, or user stop. A rising share of cap stops is the earliest warning that something changed, such as a tool that started returning errors, a prompt edit, or a new kind of input.

## Summary

- Natural stops happen when the model answers without a tool call; every other stop is code you write.
- Layer success checks, progress checks and hard caps, in that order of preference.
- Turn caps count the final answer turn, and spend caps can be passed by one response.
- Size iteration caps with the geometric tail, then add a plateau check.
- Drift comes from context rot: restate the goal, keep a progress file and compact carefully.
- Log why every run ended, and watch the share that ends on caps.
