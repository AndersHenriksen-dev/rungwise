## Before go-live, answer yes to each

- Service levels are agreed: targets for availability, latency and quality, and what happens when missed.
- Failures have a path: limited retries, a fallback, and a message the user understands.
- Limits are known: provider rate limits fit peak traffic with headroom.
- Every call is traced: model, prompt version, tokens, latency and result.
- Cost is bounded: spend per feature is monitored and capped.
- Versions are pinned: explicit model and prompt versions, and a plan for the next retirement.
- Changes roll out safely: tested on a fixed set, released gradually, fast rollback.
- Someone is on call: a named owner, a runbook, and alerts that reach them.

## Errors to plan for

| Status | Meaning |
|---|---|
| 429 | Rate limit hit |
| 500 | Internal error |
| 529 | API overloaded across all users |
