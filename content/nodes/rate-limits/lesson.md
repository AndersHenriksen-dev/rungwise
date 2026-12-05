Every model provider limits how much one customer can use. The limits protect the provider's capacity and stop runaway costs, and they are the first wall a successful AI feature hits. A pilot with 20 users never notices them. A launch to 200,000 customers can hit them in the first hour. This lesson uses the Claude API's limits as the worked example; other providers use similar ideas.

## The kinds of limit

Anthropic's documentation (as of 2026-12-05) describes two kinds:

- **Spend limits:** a maximum monthly cost. Each standard tier has a cap, for example USD 500 a month on the Start tier, and you can set your own lower limit.
- **Rate limits:** measured per model as requests per minute (RPM), input tokens per minute (ITPM) and output tokens per minute (OTPM). Hit any one and the call fails with HTTP 429.

Limits are set for the whole organisation, and you can set lower limits per workspace so one team or feature cannot use up everyone's capacity.

## How the limits behave

- **Token bucket:** capacity refills continuously up to the limit, rather than resetting at the top of each minute. A limit of 60 requests a minute may be enforced as 1 a second, so a burst can fail even if the minute's total is under the limit.
- **Cache-aware input limits:** tokens read from the prompt cache do not count toward ITPM. With an 80% cache hit rate, a 2,000,000 ITPM limit lets you process about 10,000,000 input tokens a minute. Caching is a throughput tool as well as a cost tool.
- **Ramp limits:** a sharp increase in usage can return 429 even under the rate limit. Your allowed level rises by a step above your recent peak each minute. Bulk jobs should start slowly and spread their requests evenly.
- **Spend cap reached:** this also returns 429, but with no retry-after header, and retrying fails until the next month or a higher tier. Code must tell this apart from a normal rate limit.

## Planning capacity

Work out peak demand before launch: peak requests a minute, times average input and output tokens per request. Compare each with the limit and keep headroom, for example running below 70% of each limit at the expected peak.

```visual
type: flow
caption: "Check each limit against peak demand, not average demand."
nodes:
  - { id: peak, label: Peak requests a minute, kind: data }
  - { id: tok, label: Tokens per request, kind: data }
  - { id: need, label: Peak tokens a minute, kind: gate }
  - { id: lim, label: Compare with limits, kind: end }
edges:
  - { from: peak, to: need }
  - { from: tok, to: need }
  - { from: need, to: lim }
```

## When demand exceeds the limits

- Cache repeated prompt content, so it stops counting toward input limits.
- Move work that can wait to the batch API, which has its own limits.
- Queue requests and smooth bursts instead of sending them all at once.
- Request a higher tier well before launch; it is not instant.
- Use workspace limits so a batch job cannot starve the customer-facing feature.

## Summary

- Providers set spend limits and rate limits; on the Claude API, rate limits are RPM, ITPM and OTPM per model, and exceeding one returns 429.
- Token bucket refills continuously, so bursts can fail under the minute's total.
- Cached input tokens do not count toward ITPM; caching raises throughput.
- Ramp limits punish sharp increases; a spent monthly cap returns 429 with no retry-after.
- Plan for peak with headroom; use caching, batching, queues, workspace limits and early tier requests.
