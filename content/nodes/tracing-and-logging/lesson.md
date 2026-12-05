When a customer says "the assistant told me something wrong yesterday", the team needs to find that exact conversation and see what happened: which model answered, which prompt version was used, which documents were retrieved, which tools were called, and how long each step took. That requires tracing: recording each request as a tree of steps, linked by one identifier.

## Traces and spans

A **trace** is the record of one request from start to finish. It is made of **spans**, one for each step, each with a start time, an end time and attributes. An agent answering one question might produce a trace like this:

```visual
type: flow
caption: "One trace, many spans: every step is timed and described."
nodes:
  - { id: req, label: User request, kind: data }
  - { id: ret, label: Retrieval span, kind: tool }
  - { id: llm1, label: Model call span, kind: llm }
  - { id: tool, label: Tool call span, kind: tool }
  - { id: llm2, label: Final model call, kind: llm }
edges:
  - { from: req, to: ret }
  - { from: ret, to: llm1 }
  - { from: llm1, to: tool }
  - { from: tool, to: llm2 }
```

## A shared vocabulary

OpenTelemetry is the open standard most monitoring tools support. Its semantic conventions for generative AI define standard names for what to record on model calls, agent steps and tool calls: the operation, the provider, the requested and responding model, token usage, and why generation stopped. As of 2026-12-05 these conventions are still marked as in development, so names can change, but using them means your traces work across tools and vendors instead of being locked to one.

Record, for each model call at least:

| Attribute | Why |
|---|---|
| Model requested and model that responded | Shows exactly which model produced the answer |
| Configuration version | Links the answer to a prompt and settings version |
| Input and output tokens, including cache reads | Cost and rate limit analysis |
| Latency, including time to first token | Performance and SLOs |
| Finish reason | Spots answers cut off by the token limit |
| Provider request ID | Anthropic returns a request_id with every response; support needs it to investigate |
| Error type, if any | Retries, fallbacks and outages |

## Content is sensitive

Prompts and answers often contain personal data. The OpenTelemetry conventions treat message content as sensitive and recommend not capturing it by default: recording it should be an explicit opt-in. A bank should decide per feature: store metadata always; store content only where needed for quality review or complaints, with access control, a retention limit, and masking of fields like CPR numbers. Under GDPR, logs with personal data are personal data.

## Using the traces

- **Debugging:** find one conversation and replay what happened.
- **Quality:** sample traces for grading, which the online evaluation lesson covers.
- **Cost:** sum tokens by feature, user group and version.
- **Incidents:** set the blast radius of a problem from tool-call spans, as the security area's incident lesson describes.

## Summary

- A trace records one request as a tree of timed spans: retrieval, model calls, tool calls.
- OpenTelemetry's generative AI conventions give standard names; they are still in development as of December 2026.
- Record model, configuration version, tokens, latency, finish reason, provider request ID and errors on every call.
- Treat prompt and answer content as sensitive: opt-in, access-controlled, time-limited, masked.
- Traces serve debugging, quality sampling, cost analysis and incident response.
