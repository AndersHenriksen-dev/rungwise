## The four golden signals

| Signal | For an AI feature |
|---|---|
| Latency | Time to first token and total time, p50 and p95, successes and errors separately |
| Traffic | Requests per minute per feature, tokens per minute against limits |
| Errors | Failed calls and wrong answers caught by checks or users |
| Saturation | Closeness to rate limits, spend limits and worker capacity |

## Add for AI

- Quality and safety: share of sampled answers graded correct or flagged.
- Fallback rate, finish reasons, cost per task.
- Input mix: topics, languages, lengths.

## Alerts

- Page a person only for real, urgent problems that need a human.
- Alert on symptoms users feel, not every internal cause.
- Link each alert to a runbook: kill switch, tool switches, rollback flag.
- Fast signals alert. Slow quality signals go to a review, triggered early by complaints or thumbs-down spikes.
