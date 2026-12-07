## What to retry

| Case | Action |
|---|---|
| x-should-retry header | Follow it |
| Connection errors, timeouts, 408, 409, 429, 500 and above (529 included) | Retry |
| retry-after header | Wait that long |
| No retry-after | Back off exponentially, 0.5 up to 8 seconds, with jitter |
| 400 invalid request, 401 authentication | Do not retry |
| 429 from a spent monthly cap | No retry-after; limit retries |

## Rules

- Cap retries, for example at 3.
- Retry at one layer only. 3 retries at two layers gives 4 × 4 = 16 calls.
- Give each action a unique key so a retry cannot repeat it, such as a payment.
- Text-only calls are safe to retry.
- A mid-stream error is not retried by the SDK. The app shows the partial answer with a notice, or retries the whole request.
