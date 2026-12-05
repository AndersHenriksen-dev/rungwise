Keyword search finds documents that contain the words you typed. Semantic search finds documents that mean what you asked, even in different words. "Can I pay off my mortgage early?" should find a section titled "Prepayment of loans", which shares no keywords with the question. Embeddings make that possible, and they are the core of most RAG systems.

## What an embedding is

An embedding model turns a piece of text into a list of numbers, a vector, typically with hundreds to a few thousand dimensions. It is trained so that texts with similar meaning get vectors that point in similar directions. "Prepayment of loans" and "paying off a mortgage early" end up close together; "prepayment of loans" and "card fraud" end up far apart.

The retriever Lewis and colleagues used in the original RAG work was exactly this kind of dense vector index: Wikipedia passages embedded once, and each question embedded and compared with them.

## Measuring closeness

The usual measure is cosine similarity, the cosine of the angle between two vectors:

$$\text{cosine}(a, b) = \frac{a \cdot b}{|a| \times |b|}$$

It is 1 for vectors pointing the same way, around 0 for unrelated ones. Many embedding models return vectors of length 1, in which case cosine similarity is simply the dot product: multiply the vectors element by element and add up.

## Searching

```visual
type: flow
caption: "The question is embedded with the same model and compared with every chunk's vector."
nodes:
  - { id: q, label: Question, kind: data }
  - { id: emb, label: Embedding model, kind: llm }
  - { id: idx, label: Vector index, kind: data }
  - { id: near, label: Nearest chunks, kind: tool }
  - { id: top, label: Top k results, kind: end }
edges:
  - { from: q, to: emb }
  - { from: emb, to: near }
  - { from: idx, to: near }
  - { from: near, to: top }
```

The question is embedded with the same model used for the chunks, and the chunks with the highest similarity are returned: the top k. Comparing against every chunk is exact but slow for millions of chunks, so vector databases use approximate nearest-neighbour indexes that find almost all of the closest chunks much faster. The trade-off between speed and recall can usually be tuned.

## Choosing an embedding model

- Quality on your documents: Anthropic's tests found clear differences between embedding models on the same retrieval tasks. Test two or three on your eval set.
- Languages: a bank in Denmark needs good Danish and English, and questions in one language that should find documents in the other.
- Domain vocabulary: financial and legal terms, product names.
- Cost and hosting: per-token price, and whether text can leave your environment.

Changing the embedding model means re-embedding every chunk, because vectors from different models cannot be compared.

## Where embeddings are weak

Embeddings capture meaning, not exact strings. They can miss a specific product code, an account number format or an error code, and they can rank a chunk about a similar product above the right one. The next lesson covers keyword search, which is strong exactly there.

## Summary

- An embedding turns text into a vector so that similar meanings lie close together.
- Cosine similarity measures closeness; for unit-length vectors it equals the dot product.
- Search embeds the question with the same model and returns the nearest chunks, often with approximate indexes.
- Choose the embedding model by testing on your documents and languages; changing it means re-embedding everything.
- Embeddings can miss exact identifiers such as codes and numbers.
