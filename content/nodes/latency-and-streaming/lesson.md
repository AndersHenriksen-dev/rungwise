A database query takes milliseconds. A model call takes seconds, and most of that time is spent writing the answer one token at a time. The cost lessons showed that latency follows output length. In production, latency shapes three things: how the feature feels to the user, how many calls run at once, and how timeouts must be set.

## Two numbers, not one

- **Time to first token (TTFT):** how long until the first words appear. This is what makes a feature feel responsive.
- **Total time:** how long until the answer is complete. Roughly TTFT plus output tokens divided by the generation speed.

A 600-token answer generated at 60 tokens a second takes 10 seconds after the first token. Shorten the answer to 200 tokens and it takes about 3.

## Percentiles, not averages

Report latency as percentiles. The median, p50, is the typical user's experience; p95 is the time that the slowest 1 in 20 requests exceed. AI latency has a long tail, because some answers are much longer, some requests use more reasoning, and the provider is sometimes busy. A feature with a 3-second average can have a p95 of 15 seconds, and those 1 in 20 users are the ones who complain.

## Streaming

Streaming sends tokens as they are generated, so the user starts reading after the TTFT instead of waiting for the whole answer. It improves perceived speed without changing total time. Anthropic's documentation also recommends streaming for long-running requests, because a non-streaming request that runs long can hit a timeout before any response starts.

Streaming has a cost in design: an error can arrive after the response has started with a success status, and the SDK does not retry an error that happens mid-stream. The interface must handle an answer that stops halfway, and checks on the output, such as policy or format checks, must either run on the finished text or be able to cut a stream.

## Concurrency: Little's law

How many calls run at the same time? Little's law gives the answer: concurrency equals arrival rate times time in the system. If a feature gets 20 requests a second and each takes 8 seconds, about 160 calls are open at once. Every one holds a connection, a worker and memory in your service. Long latency multiplies the infrastructure you need, even when the provider does the heavy work.

```visual
type: flow
caption: "Longer answers mean more open calls at the same traffic."
nodes:
  - { id: rate, label: Requests per second, kind: data }
  - { id: time, label: Seconds per call, kind: data }
  - { id: conc, label: Open calls at once, kind: gate }
  - { id: infra, label: Workers and memory, kind: end }
edges:
  - { from: rate, to: conc }
  - { from: time, to: conc }
  - { from: conc, to: infra }
```

## Timeouts

Set a timeout on every call, longer than the normal p99 but short enough that a stuck call does not hold a worker for minutes. A timeout with no plan for what happens next is only half a design; the retries and fallbacks lessons cover the rest.

## Summary

- Measure time to first token and total time; total time grows with output length.
- Report p50 and p95; AI latency has a long tail.
- Streaming improves perceived speed and is recommended for long requests, but errors can arrive mid-stream and are not retried by the SDK.
- Little's law: open calls equal arrival rate times seconds per call.
- Set a timeout on every call, above the normal p99.
