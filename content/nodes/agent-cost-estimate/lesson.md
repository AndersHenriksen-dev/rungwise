A chat call costs what its prompt and answer cost. An agent costs what every turn resends. That difference is why an agent that looks cheap in a demo can cost twenty times more in production, and why the estimate has to be built from the loop's shape, not from one call.

## Why agent input grows quadratically

Each turn sends the system prompt and tool definitions, a fixed prefix of $S$ tokens, plus the whole history so far. If each turn adds about $d$ tokens of tool calls and results, turn $k$ sends about $S + k d$ tokens. Over $T$ turns the input adds up to

$$I = T S + d \frac{T (T + 1)}{2}$$

The first term grows with the number of turns. The second grows with its square. Doubling the turns roughly doubles the prefix cost and quadruples the history cost. That is the cost blowup: a run that takes 60 turns instead of 30 costs close to four times as much input once history dominates, not twice.

Take a prefix of 8,000 tokens, 2,000 new tokens a turn, and 30 turns. The prefix adds 240,000 tokens and the history 930,000, so the run sends 1,170,000 input tokens. Output is small by comparison: 30 turns of 400 tokens is 12,000.

## Price it without caching, then with

At Claude Sonnet 5.5 prices, 2 USD per million input tokens and 10 USD per million output, the run above costs 2.34 USD of input and 0.12 USD of output: 2.46 USD.

```visual
type: flow
caption: "With caching, each turn pays full price only for what is new."
nodes:
  - { id: prefix, label: Cached prefix, kind: data }
  - { id: hist, label: Cached history, kind: data }
  - { id: new, label: New tokens, kind: data }
  - { id: call, label: Model call, kind: llm }
  - { id: out, label: Output, kind: end }
edges:
  - { from: prefix, to: call, label: read }
  - { from: hist, to: call, label: read }
  - { from: new, to: call, label: write }
  - { from: call, to: out }
```

With prompt caching, each turn reads everything from the last turn out of the cache and writes only what is new. A 5-minute cache write costs 1.25 times the base input price, and a read costs 0.1 times on most models, or 0.05 times on Opus 5.5 and Sonnet 5.5. For the same run on Sonnet 5.5:

- Writes are the prefix once plus each turn's new tokens: 8,000 + 30 × 2,000 = 68,000 tokens at 2.50 USD per million, 0.17 USD.
- Reads are the rest of the input: 1,102,000 tokens at 0.10 USD per million, 0.11 USD.
- Output is unchanged at 0.12 USD.

The run drops from 2.46 USD to about 0.40 USD. Caching does not change the quadratic shape, but it cuts the price of every re-read token by a factor of 20 here. An agent loop with caching off, or with a cache that keeps breaking, is the most common blowup there is. A timestamp in the system prompt, tools reordered between turns, or a changed tool definition each invalidates the cache from that point on.

## Multiply for agents and attempts

Three multipliers sit on top of a single run.

- Subagents. Each has its own context, so each carries its own prefix and history. Anthropic measured multi-agent systems at about 15 times the tokens of a chat, against about 4 times for a single agent, and found token usage alone explained 80% of the performance variance in its research eval.
- Retries. If a run succeeds with probability $p$ and failures are retried, the cost per success is the cost per run divided by $p$.
- Volume. Price at the tail, not the mean. Because cost grows with the square of turns, the 95th percentile run can cost several times the median.

## Guardrails that bound the bill

- A turn cap bounds $T$, and so bounds the quadratic term. The Agent SDK counts the final answer turn in it.
- A spend cap per run. The SDK checks it after each response, so it can be passed by one response and by subagents still running.
- Compacting old history stops it growing without limit, which bounds the second term.
- Smaller models for subagents and routing. Haiku 5.5 costs 0.10 USD per million input tokens for prompts up to 100,000 tokens, and 0.50 USD above that for the whole request, so watch where long contexts land.
- The Batch API halves input and output prices for work that can wait.

## A worked estimate

Before building, write the estimate down:

1. Measure $S$ from the real system prompt and tool definitions.
2. Measure $d$ and the turn distribution from a few dozen trial runs, not from one demo.
3. Price the median and the 95th percentile run, with caching as it will actually be configured.
4. Multiply by subagents, by $1 \div p$ for retries, and by monthly volume.
5. Set the turn and spend caps from the 95th percentile, and alert when the share of capped runs rises.

## Summary

- Agent input grows with the square of the turn count, because every turn resends the history.
- Caching keeps the quadratic shape but cuts its cost by about 10 to 20 times; a broken cache is the most common blowup.
- Subagents, retries and the tail of the turn distribution multiply the bill.
- Bound it with turn caps, spend caps, context clearing, smaller models where they suffice, and batch where latency allows.
