RAG is one way to give a model knowledge it does not have. There are others, and each fits a different kind of knowledge. An AI lead should be able to say why RAG is, or is not, the right answer for a given use case.

## The options

| Option | What it does | Fits |
|---|---|---|
| Long context | Put all the documents in the prompt | Small, stable knowledge, under about 200,000 tokens |
| RAG | Retrieve the relevant passages per question | Large or changing document sets, per-user access |
| Tools and queries | The model calls a system or writes a database query | Structured, live data: balances, transactions, positions |
| Fine-tuning | Further train the model on examples | Style, format and narrow task behaviour, not facts that change |

## Long context

Anthropic noted in 2024 that a knowledge base under about 200,000 tokens can be put in the prompt in full, and that prompt caching cuts cost and latency for repeated use. No index, no chunking, no retrieval failures. Check the context limits of current models. The limits: size, cost per question on very large prompts, and no per-user filtering within one prompt.

## Tools for structured data

"What is this customer's balance?" or "how many loans over EUR 1 million did we grant last quarter?" are not document questions. The answer lives in a database, and it changes every minute. Retrieving text about balances is the wrong tool; the model should call an API or run a query with the user's permissions and read the result. Many assistants need both: RAG for policies, tools for data.

## Fine-tuning

Fine-tuning changes the model's behaviour by training on examples. It can teach a format, a tone or a narrow classification. It is a poor way to add facts: knowledge in parameters is hard to update, cannot be cited, and cannot be filtered by user, the very problems Lewis and colleagues introduced RAG to solve. If the facts change, a fine-tuned model is out of date until it is trained again.

```visual
type: flow
caption: "Ask what kind of knowledge it is before choosing how to supply it."
nodes:
  - { id: k, label: Knowledge needed, kind: data }
  - { id: s, label: "Structured and live?", kind: gate }
  - { id: tool, label: Tools and queries, kind: tool }
  - { id: size, label: "Small and stable?", kind: gate }
  - { id: lc, label: Long context, kind: llm }
  - { id: rag, label: RAG, kind: tool }
edges:
  - { from: k, to: s }
  - { from: s, to: tool, label: yes }
  - { from: s, to: size, label: no }
  - { from: size, to: lc, label: yes }
  - { from: size, to: rag, label: no }
```

## Combining

Real assistants combine: a customer service assistant may hold the short product terms in its prompt, retrieve from a large knowledge base of procedures, and call tools for the customer's own account data. Each kind of knowledge goes through the channel that suits it.

## Summary

- Long context suits small, stable knowledge; RAG suits large, changing or access-restricted documents.
- Structured, live data belongs behind tools and queries, not in a text index.
- Fine-tuning shapes behaviour and format; it is a poor way to add changing facts.
- Choose by the kind of knowledge, and combine channels in one assistant.
