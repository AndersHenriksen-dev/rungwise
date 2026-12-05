Retries handle short blips. When the model is down for longer, too slow, over its limits or returning unusable output, the feature needs somewhere else to go. A fallback is that somewhere. Graceful degradation is the idea that a feature gets less clever under stress instead of failing outright.

## A ladder of fallbacks

Design fallbacks as a ladder, from closest to the full experience down to the safest minimum:

| Step | Example for a customer Q&A assistant |
|---|---|
| Same model, retried | The normal path with retries and backoff |
| Another model | A smaller, faster model from the same provider |
| Another provider or region | The same model through a cloud platform that hosts it |
| No model | Search results from the FAQ, or a cached answer to a common question |
| A person | "We could not answer right now; here is how to reach us" |

Each step down loses some quality, but the user can still move forward. Build the bottom steps first: a no-model path and a route to a person always work and need no new model to evaluate. A second provider is worth it only for critical features, because it doubles the integration and evaluation work. Two cautions. First, a fallback model must be evaluated on your test set too; a smaller model may be worse at exactly the cases that matter. Second, rate limits often apply per model, and on the Claude API different model classes have separate limits, so a fallback model may have capacity when the main one does not.

## Circuit breakers

If the main model is failing, sending every request to it first and waiting for the failure wastes time for every user. A circuit breaker watches the error rate. When failures pass a threshold, it opens and sends traffic straight to the fallback for a while. After a pause it lets a few test requests through; if they succeed, it closes and normal traffic resumes.

```visual
type: flow
caption: "The breaker skips a failing dependency instead of waiting on it."
nodes:
  - { id: req, label: Request, kind: data }
  - { id: cb, label: "Breaker open?", kind: gate }
  - { id: main, label: Main model, kind: llm }
  - { id: fb, label: Fallback, kind: tool }
  - { id: out, label: Answer, kind: end }
edges:
  - { from: req, to: cb }
  - { from: cb, to: main, label: closed }
  - { from: cb, to: fb, label: open }
  - { from: main, to: out }
  - { from: fb, to: out }
```

## Load shedding

When demand exceeds capacity, decide in advance what to drop. Customer-facing requests come before internal summaries; batch jobs pause before live chat does. The Amazon Builders' Library makes a related point: under overload, it is better to reject some requests quickly than to make all requests slow.

## Be honest with the user

A degraded answer should say so. "This answer comes from our FAQ because the assistant is unavailable" keeps trust. Silently serving a weaker model's answer as if nothing changed can mislead, especially in regulated advice.

## Watch the fallbacks

A fallback that is used every day is no longer a fallback; it is a hidden outage. Track how often each step of the ladder is used, and alert when fallback use rises.

## Summary

- Design a ladder: retry, another model, another provider or region, no model, a person.
- Evaluate fallback models on your test set; they may fail where it matters.
- Circuit breakers skip a failing dependency and test it before resuming.
- Shed load by priority; reject fast rather than slow everything.
- Tell the user when an answer is degraded, and alert when fallback use rises.
