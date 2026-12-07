## Indexing (when documents change)

| Step | Output | Typical failure |
|---|---|---|
| Load | Documents from their sources | Source missing |
| Extract text | Clean text with headings and tables | Scan as gibberish, flattened table |
| Chunk | Passages of a few hundred tokens | Table cut in half |
| Embed and index | Embeddings plus a keyword index | Exact codes missed |
| Metadata | Source, version, date, access rights | Old version served |

## Querying (every question)

1. Search: embeddings, often plus keywords.
2. Filter: drop chunks the user may not see and superseded versions.
3. Rerank (optional): keep the best candidates.
4. Assemble: passages, references, instructions.
5. Generate: answer with citations.
6. Return and log: keep question, chunks and answer.

First question on a bad answer: was the right passage retrieved?
