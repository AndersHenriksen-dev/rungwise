## Estimate before building

1. Measure $S$ from the real system prompt and tool definitions.
2. Measure $d$ and the turn distribution from a few dozen trial runs, not one demo.
3. Price the median and the 95th percentile run, with caching as configured.
4. Multiply by subagents, by $1 \div p$ for retries, and by monthly volume.
5. Set turn and spend caps from the 95th percentile, and alert when the share of capped runs rises.

## Multipliers

- Single agent: about 4 times the tokens of a chat. Multi-agent: about 15 times.
- Cost per success is cost per run divided by $p$.

## Guardrails

- Turn cap and spend cap per run.
- Compact old history.
- Smaller models for subagents and routing.
- Batch API halves prices for work that can wait.
- A cache that keeps breaking is the most common blowup.
