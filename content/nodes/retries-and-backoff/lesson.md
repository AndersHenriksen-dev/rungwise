Many model call failures are temporary: a rate limit, a moment of overload, a dropped connection. Retrying fixes them. Retrying badly makes things worse: it multiplies load on a provider that is already struggling, delays the user, and can repeat an action that already happened. This lesson covers how to retry well.

## Which errors to retry

Anthropic's documentation (as of 2026-12-05) describes what its SDKs do, which is a good default:

- If the response has an **x-should-retry** header, follow it.
- Otherwise retry connection errors, timeouts, and statuses 408, 409, 429 and 500 and above, which includes 529 overloaded.
- If there is a **retry-after** header, wait that long; otherwise back off exponentially, from 0.5 up to 8 seconds.
- Do not retry errors in your request, such as 400 invalid request or 401 authentication. They will fail again.
- A 429 from a spent monthly cap carries no retry-after and keeps failing; limit retries after a 429.

## Exponential backoff with jitter

Exponential backoff doubles the wait after each failure: 0.5, 1, 2, 4 seconds. Jitter adds randomness to each wait. The Amazon Builders' Library explains why both matter: without backoff, clients hammer a struggling service; without jitter, thousands of clients that failed at the same moment retry at the same moment, and the service gets hit by synchronised waves.

Always cap the number of retries, for example 3. An endless retry loop is a runaway cost and a stuck user.

## Retries multiply across layers

If your app retries 3 times, and the service it calls also retries 3 times, one failing request can cause 4 × 4 = 16 calls to the model. Amazon's advice is to retry at a single point in the stack. A common choice is the layer closest to the failing dependency, because a retry higher up repeats work that already succeeded. In AI systems this hides in agent frameworks, SDKs and gateways that each retry by default.

## Idempotency: retrying actions safely

A model call that only generates text is safe to retry. A tool call that sends a payment or an email is not: if the first attempt succeeded but the response was lost, a retry does it twice. Make actions idempotent by giving each one a unique key, such as a payment reference generated once, so the receiving system ignores a duplicate.

```visual
type: flow
caption: "Retry only what is temporary, wait longer each time, and stop."
nodes:
  - { id: err, label: Call fails, kind: data }
  - { id: kind, label: "Retryable?", kind: gate }
  - { id: wait, label: Backoff with jitter, kind: tool }
  - { id: again, label: Retry up to a cap, kind: llm }
  - { id: fb, label: Fallback, kind: end }
edges:
  - { from: err, to: kind }
  - { from: kind, to: wait, label: yes }
  - { from: kind, to: fb, label: no }
  - { from: wait, to: again }
  - { from: again, to: fb, label: cap reached }
```

## Streams

An error can arrive in the middle of a streamed answer, after a success status. Anthropic's SDK does not retry it. The application decides: show what arrived with a notice, or discard it and retry the whole request.

## Summary

- Retry temporary errors (429, 5xx including 529, timeouts); do not retry request errors such as 400 or 401.
- Follow x-should-retry and retry-after; otherwise back off exponentially with jitter, and cap retries.
- Retries multiply across layers; retry at one layer only.
- Make actions idempotent with a unique key so a retry cannot pay twice.
- Mid-stream errors are not retried by the SDK; the app must decide.
