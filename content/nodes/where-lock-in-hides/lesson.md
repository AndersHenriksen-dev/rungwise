Lock-in is the cost of leaving. Some of it is fine: every real choice creates some. The danger is lock-in you did not notice, which shows up only when a price rises, a model is retired or a better option appears and moving turns out to take a year. In AI systems lock-in hides in more places than the contract.

## Where it hides

| Place | Why it locks you in |
|---|---|
| Prompts | Tuned for one model's habits; another model may need them rewritten and retested |
| Provider-specific features | Caching, structured output, tool-call formats and hosted agent features differ between providers |
| Embeddings | Vectors from one embedding model cannot be searched with another; switching means re-embedding every document |
| Hosted vector stores and agents | Your index, memory or agent setup lives in the vendor's format |
| Fine-tuned models | Weights trained on a provider's platform may not be exportable |
| Logs and traces | A tracing tool's own format makes history hard to move |
| Commitments | Prepaid spend or minimum terms in the contract |
| Skills | The team knows one provider's tools and quirks |

## Mitigations that cost little

- **One internal interface for model calls.** Application code calls your own gateway, not the provider directly. Switching then changes one place.
- **Your evaluation set is your most portable asset.** It lets you qualify a replacement in days instead of months.
- **Use open standards where they exist.** The Model Context Protocol (MCP) describes tools in a provider-neutral way, so the same tool server works with many clients. OpenTelemetry gives traces a vendor-neutral format.
- **Keep the source data.** Store original documents and chunk text alongside the vectors, so you can re-embed with another model.
- **Prefer prompts and data you hold** over vendor-hosted state where the difference in effort is small.

Mitigations that cost a lot, such as building for two providers at once, are worth it only for critical functions.

```visual
type: flow
caption: "An internal gateway keeps the switch in one place."
nodes:
  - { id: app, label: Applications, kind: data }
  - { id: gw, label: Internal gateway, kind: gate }
  - { id: a, label: Provider A, kind: llm }
  - { id: b, label: Provider B, kind: llm }
edges:
  - { from: app, to: gw }
  - { from: gw, to: a }
  - { from: gw, to: b }
```

## Estimate the switching cost

Write down, for each important system, what a switch would take: prompts to retest, documents to re-embed, features to rebuild, contracts to end, people to retrain. Put a number of weeks and kr on it. Re-embedding is often the surprise: a library of 2 million chunks must be embedded again, and every chunk retested in retrieval evaluations. Model retirements force migrations anyway, as the production area shows, so a system that is cheap to move also handles retirements better.

## Toolkit: lock-in review questions

1. Does application code call the provider directly, or through our own interface?
2. Which provider-only features do we use, and what would replace each?
3. Do we keep source text next to our vectors?
4. Can we export fine-tuned assets, indexes and logs?
5. Do we have an evaluation set that would qualify a replacement?
6. What would a switch cost in weeks and kr, and is that acceptable for this system?

## Summary

- Lock-in is the cost of leaving; the danger is lock-in nobody noticed.
- It hides in prompts, provider features, embeddings, hosted stores, fine-tuned weights, logs, commitments and skills.
- Cheap mitigations: an internal gateway, a portable evaluation set, open standards such as MCP and OpenTelemetry, kept source text.
- Estimate the switching cost per important system, in weeks and kr.
- Systems that are cheap to move also handle model retirements better.
