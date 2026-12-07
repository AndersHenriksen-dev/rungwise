## Ladder, best to safest

| Step | Example for a customer Q&A assistant |
|---|---|
| Same model, retried | Normal path with retries and backoff |
| Another model | A smaller, faster model from the same provider |
| Another provider or region | The same model through a cloud platform |
| No model | FAQ search results or a cached answer |
| A person | A message saying how to reach us |

## Rules

- Build the no-model and person steps first.
- Evaluate every fallback model on your test set.
- Circuit breaker: open on a failure threshold, send traffic to the fallback, test with a few requests after a pause, close when they succeed.
- Shed load by priority: customer-facing before internal, live chat before batch.
- Tell the user when an answer is degraded.
- Alert when fallback use rises.
