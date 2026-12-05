A traditional application does what its code says. An application built on a language model also does what its input says, because the model reads instructions and data as the same stream of text. That one fact changes security work. Anyone who can put text in front of the model, a customer, a supplier's email or a web page, can try to steer it. And the model's output is generated, not computed, so it can be wrong, leak something or call a tool nobody meant it to call.

## What carries over and what is new

Most of security still applies: access control, logging, patching, secrets management, supplier checks. What is new:

- **Instructions and data are mixed.** There is no reliable way for the model to tell "text to obey" from "text to read". This is why prompt injection exists.
- **Behaviour is probabilistic.** The same attack can fail 99 times and work on the 100th try.
- **The model can act.** An agent with tools turns a bad answer into a bad action: a payment, an email, a deleted record.
- **New assets to protect.** System prompts, retrieval indexes, embeddings, fine-tuning data and model weights.

## The OWASP Top 10 for LLM applications

The Open Worldwide Application Security Project (OWASP) publishes the most used checklist. The 2025 edition:

| Rank | Risk |
|---|---|
| LLM01 | Prompt injection |
| LLM02 | Sensitive information disclosure |
| LLM03 | Supply chain |
| LLM04 | Data and model poisoning |
| LLM05 | Improper output handling |
| LLM06 | Excessive agency |
| LLM07 | System prompt leakage |
| LLM08 | Vector and embedding weaknesses |
| LLM09 | Misinformation |
| LLM10 | Unbounded consumption |

## What changed in 2026

OWASP announced the 2026 edition on 2 September 2026. As reported by Help Net Security, the ranking weighted 75% expert consensus and 25% data from 6,639 real incidents. The main moves:

- Prompt injection stays first and now covers cross-modal attacks, such as instructions hidden in images or audio.
- Excessive agency rose to third, reflecting how many systems now act through tools.
- Unbounded consumption rose 4 places and misinformation rose 2.
- Improper output handling fell from 5th to 10th.
- System prompt leakage was renamed hidden context exposure.
- Poisoning now includes subverting a model through fine-tuning.

The direction is clear: as models gain tools and autonomy, the risks of what they do have overtaken the risks of what they say.

## Thinking in attack paths

A useful habit is to trace a path, not a single risk:

```visual
type: flow
caption: "Most serious AI incidents chain an untrusted input to a privileged action."
nodes:
  - { id: in, label: Untrusted text, kind: data }
  - { id: llm, label: Model reads it, kind: llm }
  - { id: tool, label: Tool call, kind: tool }
  - { id: harm, label: Data out or money moved, kind: end }
edges:
  - { from: in, to: llm }
  - { from: llm, to: tool }
  - { from: tool, to: harm }
```

Breaking any link stops the attack. The rest of this area covers each link: the input (prompt injection), the model's permissions (excessive agency), what it can reveal (sensitive data), and what happens to its output.

## Summary

- A model treats instructions and data as one stream, so anyone who supplies text can try to steer it.
- New: mixed instructions and data, probabilistic behaviour, actions through tools, new assets such as prompts and indexes.
- OWASP Top 10 for LLMs 2025: injection, disclosure, supply chain, poisoning, output handling, agency, prompt leakage, vectors, misinformation, consumption.
- 2026 edition: injection first, excessive agency third, output handling down to 10th, prompt leakage renamed hidden context exposure.
- Trace attack paths from untrusted input to privileged action, and break a link.
