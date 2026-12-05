A RAG system has two halves that run at different times. Indexing prepares the documents once, and again whenever they change. Querying runs for every question. Most quality problems can be traced to one specific step in one of the halves, so it pays to know them all.

## Indexing: preparing the documents

```visual
type: flow
caption: "Indexing runs when documents change; its output is the searchable index."
nodes:
  - { id: load, label: Load documents, kind: data }
  - { id: parse, label: Extract text, kind: tool }
  - { id: chunk, label: Split into chunks, kind: tool }
  - { id: embed, label: Embed and index, kind: llm }
  - { id: store, label: Index with metadata, kind: data }
edges:
  - { from: load, to: parse }
  - { from: parse, to: chunk }
  - { from: chunk, to: embed }
  - { from: embed, to: store }
```

1. Load: collect documents from their sources: policy portals, document management, shared drives.
2. Extract text: turn PDFs, scans, Word files and web pages into clean text, keeping headings and tables where possible. Poor extraction, such as tables flattened into a stream of numbers, is a frequent hidden cause of bad answers.
3. Chunk: split each document into passages of a few hundred tokens, so a search can return the relevant part rather than a whole 80-page document.
4. Embed and index: turn each chunk into an embedding, a list of numbers that captures its meaning, and build a keyword index as well. Both are stored for search.
5. Metadata: store with each chunk where it came from (document, section, page), its version and date, and who may see it. Metadata makes citations, freshness filters and access control possible.

## Querying: answering a question

1. Search: turn the question into an embedding and find the nearest chunks; often also run a keyword search, and combine.
2. Filter: drop chunks the user may not see, superseded versions and anything out of scope.
3. Rerank: optionally rescore the candidates with a more precise model and keep the best.
4. Assemble: put the selected chunks into the prompt with their references and instructions: answer only from these passages, cite them, say when the answer is not there.
5. Generate: the model writes the answer with citations.
6. Return and log: show the answer with links to the sources, and log the question, retrieved chunks and answer for evaluation.

## Where things go wrong

Each step has its own failure: a scan that extracted as gibberish, a chunk that cut a table in half, a search that missed a product code, a filter that let an old version through, a prompt that did not tell the model to stay within the sources. Logging what was retrieved for each answer is what makes these failures visible. When an answer is wrong, the first question is always: was the right passage retrieved?

## Summary

- Indexing prepares documents: load, extract text, chunk, embed and index, store metadata.
- Querying runs per question: search, filter, rerank, assemble the prompt, generate, return and log.
- Text extraction quality is a common hidden cause of bad answers.
- Metadata on each chunk enables citations, freshness and access control.
- Log retrieved chunks with every answer, and first ask whether the right passage was retrieved.
