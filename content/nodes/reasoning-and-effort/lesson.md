A reasoning model writes hidden working before it answers. That working improves results on hard problems, and it is
billed as output, the most expensive token there is. Controlling how much of it you buy is one of the largest cost and
latency levers in an agent, and on current Claude models the lever is effort, not a token budget.

## Thinking is output, at full length

Thinking tokens are billed as output tokens and count toward max_tokens together with the visible answer. What you
see is not what you pay for. On Claude 5 models the thinking text is omitted by default, and when you ask for it you get
a summary. Either way the bill counts the full thinking the model generated (as of 2026-12-04). The response's usage
reports the thinking share separately, so you can measure it.

A worked example on Sonnet 5.5 (10 USD per MTok out): an answer of 1,500 visible tokens after 12,000 tokens of thinking
bills 13,500 output tokens.

$$\frac{13{,}500 \times 10}{10^6} = 0.135 \text{ USD} \quad \text{against} \quad \frac{1{,}500 \times 10}{10^6} = 0.015 \text{ USD}$$

The thinking costs 8 times the answer, and the call 9 times what the answer alone would. On a single call that is noise; on 50,000 calls a day it is 6,000 USD.

## From budgets to effort

Older models took a thinking budget in tokens. On the Claude 5 family a fixed budget is rejected, and thinking is
adaptive by default: the model decides per request whether to think and how much. You steer it with the effort parameter, which
has five levels:

| Level | Behaviour |
|---|---|
| low | thinks least, skips thinking on simple tasks |
| medium | moderate thinking, may skip simple queries |
| high | thinks on most requests that benefit |
| xhigh | more readily and deeper than high |
| max | no constraint on thinking length |

The default is high on most models and medium on Claude Opus 5.5 and Claude Haiku 5.5, so omitting the parameter does
not mean the same thing on every model. Effort is guidance, not a hard cap: at low effort the model still thinks on a
problem that is hard enough. It also shapes every output token, not just thinking. Lower effort gives fewer and terser
tool calls, which is why the docs suggest low effort for subagents doing simple, well-specified work.

The hard limit is still max_tokens, on thinking and answer together. At high effort and above, set it generously: a
response cut off at the limit wastes everything it generated.

## Steering with words does not work reliably

The docs say plainly that asking Sonnet 5.5 in the system prompt to think less does not reliably reduce its thinking,
and telling Haiku 5.5 to answer directly did not stop it from thinking. If thinking costs too much, lower effort first.
Prompts are for what to think about, effort is for how much.

## Where the thinking happens in a tool loop

In a loop of tool calls, the first request after new user input usually carries most of the reasoning. Requests that
only hand back tool results often skip thinking, even at xhigh and max. Thinking between tool calls (interleaved
thinking) comes automatically with adaptive thinking.

```visual
type: flow
caption: Most thinking happens right after new user input; later steps in the loop often skip it.
nodes:
  - { id: user, label: User input, kind: data }
  - { id: think, label: Think, kind: llm }
  - { id: call, label: Tool call, kind: tool }
  - { id: answer, label: Answer, kind: end }
edges:
  - { from: user, to: think }
  - { from: think, to: call }
  - { from: call, to: think, label: result }
  - { from: think, to: answer }
```

Two rules come with thinking in a loop. When you send tool results back, include the thinking block that came with the
tool call, unmodified: it carries a signature the API checks. And keep the thinking setting and effort level fixed
within a conversation. Both are rendered into the prompt, so changing them can invalidate the prompt cache from that
point on. If a single turn needs more or less, per-message effort (in beta, on supported models) exists for that.

## Choosing a level

Effort is a quality, cost and latency trade-off that only your own evals can price. The docs' advice is to run an
effort sweep on your evals for each new model rather than carry a setting over, because levels are calibrated
differently between models. As a starting point:

- **Hard, long-running agentic or coding work:** high, and xhigh where an eval shows the gain.
- **Well-specified multistep tool use:** medium, moving up for harder tasks.
- **Chat and latency-sensitive paths:** medium or low.
- **Simple subagents, classification and extraction:** low.

A useful mental model: higher effort buys a higher chance that one call gets it right. Whether that beats a cheaper call
plus a check depends on what a wrong answer costs and whether you can detect it, which later lessons on evaluator loops
and compounding reliability make precise.

## Summary

- Thinking is billed as output at its full length, whether you see it, a summary of it, or nothing.
- On Claude 5 models thinking is adaptive; effort (low to max) steers it, and token budgets are rejected.
- Defaults differ: high on most models, medium on Opus 5.5 and Haiku 5.5.
- Lower effort, not a prompt, is the reliable way to buy less thinking.
- Keep effort fixed within a conversation, return thinking blocks unmodified, and sweep effort on your own evals.
