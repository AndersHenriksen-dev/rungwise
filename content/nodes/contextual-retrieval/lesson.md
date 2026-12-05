Chunking cuts passages away from the context that makes them findable: the company name in the title, the quarter in the heading, the product in the section above. In September 2024 Anthropic published a technique called contextual retrieval that puts that context back, and measured how much it helps. It is a good example of a cheap, well-tested improvement to a RAG system.

## The method

Before indexing, a language model reads each chunk together with its whole document and writes a short context for it, about 50 to 100 tokens, saying where the chunk sits and what it is about. That context is prepended to the chunk, and the combined text is used for both the embedding (contextual embeddings) and the keyword index (contextual BM25).

For example, the bare chunk "Revenue grew 3% over the previous quarter" becomes: "This chunk is from ACME Corp's filing for Q2 2023; the previous quarter's revenue was 314 million. Revenue grew 3% over the previous quarter." Now a question naming ACME and Q2 can find it by meaning and by keyword.

```visual
type: flow
caption: "A model adds a short context to each chunk before it is embedded and indexed."
nodes:
  - { id: doc, label: Whole document, kind: data }
  - { id: ch, label: Chunk, kind: data }
  - { id: llm, label: Write chunk context, kind: llm }
  - { id: cc, label: Context plus chunk, kind: data }
  - { id: idx, label: Embedding and BM25, kind: tool }
edges:
  - { from: doc, to: llm }
  - { from: ch, to: llm }
  - { from: llm, to: cc }
  - { from: ch, to: cc }
  - { from: cc, to: idx }
```

## The results

Anthropic measured the share of relevant chunks missing from the top 20 retrieved, across several knowledge domains:

| Setup | Top-20 retrieval failure | Reduction |
|---|---|---|
| Standard embeddings | 5.7% | |
| Contextual embeddings | 3.7% | 35% |
| Contextual embeddings and contextual BM25 | 2.9% | 49% |
| Plus reranking | 1.9% | 67% |

The improvement held across every embedding model they tested. They also found that passing 20 chunks to the model worked better than 5 or 10.

## The cost

Generating a context for every chunk means one model call per chunk at indexing time. Each call needs the whole document, which would be expensive, but prompt caching lets the document be loaded once and reused for all its chunks. Anthropic estimated the one-time cost at about USD 1.02 per million document tokens, under their assumptions of 800-token chunks, 8,000-token documents, 50 tokens of instructions and 100 tokens of context per chunk. The cost recurs only when documents change.

## When to use it

- Documents whose chunks depend on titles and headings: reports, policies, contracts, filings.
- Collections with many similar documents, such as one filing per company per quarter, where chunks look alike without their context.
- Less needed for short, self-contained items such as FAQ entries.

As with every retrieval change, measure it on your own eval set before and after.

## Summary

- Contextual retrieval has a model write 50 to 100 tokens of context per chunk, prepended before embedding and BM25 indexing.
- In Anthropic's tests, it cut top-20 retrieval failures by 35% with embeddings, 49% with BM25 too, and 67% with reranking.
- Passing 20 chunks beat 5 or 10 in their tests.
- With prompt caching, the one-time cost was about USD 1.02 per million document tokens.
- It helps most where chunks depend on document context; verify on your own eval set.
