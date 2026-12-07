With per-trial success rate $p$ and independent trials:

| Metric | Formula | Meaning | Fits |
|---|---|---|---|
| pass@k | $1 - (1 - p)^k$ | At least one of $k$ trials succeeds | Retries with a reliable check, such as code that passes tests |
| pass^k | $p^k$ | All $k$ trials succeed | Customer-facing use where every run must be right |

Example: $p = 0.75$, $k = 3$ gives pass@3 of about 98% and pass^3 of about 42%.

## Rules

- Run 3 to 5 trials per task where outputs vary.
- One trial is enough for tasks almost always passed or failed.
- Average per-task rates, then the overall score.
- Evaluate with production settings, such as temperature.
- Customer-facing finance uses usually need pass^k.
