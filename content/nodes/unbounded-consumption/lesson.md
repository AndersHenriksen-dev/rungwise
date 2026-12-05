Every call to a language model costs money and compute, and the cost depends on how much text goes in and comes out. That opens attacks that a normal web service does not face: an attacker can make your system expensive or slow without ever breaking in. OWASP calls this unbounded consumption. It was tenth in the 2025 list and rose 4 places in 2026, as agents that loop and call tools made runaway costs more common.

## Forms of the attack

| Form | How it works |
|---|---|
| Denial of wallet | Many or very long requests run up the token bill |
| Denial of service | Expensive requests fill capacity so real users wait or fail |
| Runaway agents | A prompt or a poisoned page sends an agent into a long loop of tool calls |
| Context stuffing | Huge inputs, such as a 300-page upload, push every call to the maximum context |
| Model extraction | Large numbers of queries used to copy the model's behaviour into a cheaper model |

A company's own bugs cause the same damage. An agent retrying a failing tool forever costs as much as an attacker.

## Controls

- **Limits per user and per key:** requests per minute, tokens per day and a spend cap, enforced at the gateway.
- **Limits per request:** maximum input size, maximum output tokens and a timeout.
- **Limits per agent run:** a maximum number of steps and tool calls, and a budget in kr after which the run stops.
- **Authentication:** anonymous access to an expensive endpoint invites abuse. If a public tool must stay anonymous, limit per IP address and in total, and keep inputs and outputs small.
- **Monitoring and alerts:** cost per user, per feature and per hour, with an alert when a line jumps.
- **Provider spend caps:** most providers let you set a monthly limit for an account, a last line of defence. When it is hit, every feature on the account stops, so it should never be the limit you reach first.

```visual
type: flow
caption: "Limits at each level catch what the others miss."
nodes:
  - { id: req, label: Request, kind: data }
  - { id: user, label: User and key limits, kind: gate }
  - { id: size, label: Request size limits, kind: gate }
  - { id: agent, label: Agent step budget, kind: gate }
  - { id: llm, label: Model, kind: llm }
edges:
  - { from: req, to: user }
  - { from: user, to: size }
  - { from: size, to: agent }
  - { from: agent, to: llm }
```

## Doing the arithmetic

Cost per call is roughly input tokens times the input price plus output tokens times the output price. Multiply by calls per user and by the number of users who can reach the endpoint. If an anonymous endpoint allows 1,000 calls an hour at 0.20 kr per call, one script can cost 200 kr an hour, or 4,800 kr a day, before anyone notices. Do this sum for the worst realistic case before launch, and set the limits so the worst case is a number you can accept.

## Summary

- Unbounded consumption: attacks on your bill and capacity, not your data; OWASP 2026 moved it up 4 places.
- Forms: denial of wallet, denial of service, runaway agents, context stuffing, model extraction.
- Your own bugs, such as endless retries, cost the same as attacks.
- Controls: limits per user, per request and per agent run, authentication, cost monitoring, provider spend caps.
- Work out the worst-case cost before launch and set limits to make it acceptable.
