## Method

1. Before indexing, have a model read each chunk with its whole document.
2. It writes 50 to 100 tokens saying where the chunk sits and what it is about.
3. Prepend that context to the chunk.
4. Use the combined text for the embedding and for the BM25 index.
5. Use prompt caching so the document is loaded once for all its chunks.
6. Pass 20 chunks to the answer model, not 5 or 10.

## Top-20 retrieval failure (Anthropic's tests)

| Setup | Failure | Reduction |
|---|---|---|
| Standard embeddings | 5.7% | |
| Contextual embeddings | 3.7% | 35% |
| Plus contextual BM25 | 2.9% | 49% |
| Plus reranking | 1.9% | 67% |

## Use when

- Chunks depend on titles and headings: reports, policies, contracts, filings.
- Many similar documents, such as one filing per company per quarter.
- Skip for self-contained items such as FAQ entries.

Measure on your own eval set before and after.
