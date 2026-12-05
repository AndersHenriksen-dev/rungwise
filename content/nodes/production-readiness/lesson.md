The adoption area's lesson on moving from pilot to production covers the business side: integration, owners, support and the gates a project must pass. This area covers the engineering side: how to run an AI feature so that it stays up, fast, affordable and correct when thousands of people depend on it. Much of it is classic site reliability engineering. Some of it is new, because an AI feature depends on a model that behaves unlike a normal software component.

## Five ways an AI service differs

| Property | Normal service | AI service |
|---|---|---|
| Dependency | Your own code and database | A model provider you do not control, with rate limits and outages |
| Output | Same input, same output | Varies from call to call; quality can drift silently |
| Latency | Milliseconds, fairly stable | Seconds, and grows with the length of the answer |
| Cost | Mostly fixed servers | Per call, per token, and can spike with usage or bugs |
| Lifespan of parts | Libraries you upgrade when you choose | Models are retired on the provider's schedule; Anthropic gives at least 60 days' notice for public models |

The 60 days go faster than they sound: testing a replacement and rolling it out in stages can take several weeks. Each row becomes a lesson in this area: rate limits, retries and fallbacks for the dependency; tracing and monitoring for the output; latency and streaming; cost control; and model and prompt versioning for the lifespan.

## The first principle: plan for failure

The provider's API will return errors. Anthropic's documentation lists, among others, 429 when you hit a rate limit, 500 for an internal error and 529 when the API is overloaded across all users. None of these are bugs in your code, and all will happen at scale. A production design answers in advance: what does the user see when the model call fails, is slow, or returns something unusable?

```visual
type: flow
caption: "Every call has three outcomes to design for, not one."
nodes:
  - { id: call, label: Model call, kind: llm }
  - { id: ok, label: Good answer, kind: end }
  - { id: bad, label: Unusable answer, kind: gate }
  - { id: fail, label: Error or timeout, kind: gate }
  - { id: fb, label: Fallback path, kind: tool }
edges:
  - { from: call, to: ok }
  - { from: call, to: bad }
  - { from: call, to: fail }
  - { from: bad, to: fb }
  - { from: fail, to: fb }
```

## A readiness checklist

Before a feature goes live, the team should be able to answer yes to each:

1. **Service levels are agreed:** a target for availability, latency and quality, and what happens when it is missed.
2. **Failures have a path:** retries with limits, a fallback, and a message the user understands.
3. **Limits are known:** the provider's rate limits fit peak traffic with headroom.
4. **Every call is traced:** model, prompt version, tokens, latency and result can be found for any request.
5. **Cost is bounded:** spend per feature is monitored and capped.
6. **Versions are pinned:** model and prompt versions are explicit, and there is a plan for the next retirement.
7. **Changes roll out safely:** new versions are tested on a fixed set and released gradually, with a fast rollback.
8. **Someone is on call:** a named owner, a runbook, and alerts that reach them.

## Summary

- This area is the engineering side of running AI; the adoption area covers the business side.
- AI services differ in five ways: an outside dependency, varying output, long latency, per-call cost, and models retired on the provider's schedule.
- Plan for failure: every call can succeed, return something unusable, or fail.
- An eight-point readiness checklist: service levels, failure paths, limits, tracing, cost, pinned versions, safe rollout, on-call owner.
