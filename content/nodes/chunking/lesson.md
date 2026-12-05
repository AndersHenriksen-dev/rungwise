How documents are cut into chunks decides what search can find. Cut too large, and a chunk mixes several topics so it matches many questions weakly. Cut too small, and the answer is spread over pieces that are never retrieved together. Cut in the wrong place, and a table loses its header or a rule loses its exception. Anthropic's work on retrieval notes that chunk size, boundaries and overlap all affect results, and recommends testing settings on your own data.

## Size

Chunks are usually no more than a few hundred tokens. As a starting point:

- Smaller chunks, around 200 to 400 tokens, give precise matches for short factual questions, such as a fee or a limit.
- Larger chunks, around 500 to 1,000 tokens, keep more context together, which helps with questions that need a paragraph of reasoning, such as how an exception applies.

There is no universal best size. Run your eval set at two or three sizes and compare retrieval results.

## Boundaries

Fixed-length cuts every N tokens are simple but blind: they split sentences, tables and lists. Better boundaries follow the document's structure:

- Headings and sections: a policy's section 4.2 becomes one or more chunks, never mixed with 4.3.
- Paragraphs and list items: keep them whole.
- Tables: keep each table with its header row, or turn each row into a sentence that repeats the column names.
- Legal and contract text: keep a clause with its sub-clauses and exceptions.

## Overlap

Overlap repeats the last part of one chunk at the start of the next, for example 10% to 20% of the chunk length. It reduces the chance that an answer falls exactly on a boundary. It also increases the number of chunks and the index size.

$$\text{chunks} \approx \frac{\text{document tokens}}{\text{chunk size} - \text{overlap}}$$

## The context problem

```visual
type: flow
caption: "A chunk cut from its document can lose the facts that make it findable."
nodes:
  - { id: doc, label: Full annual report, kind: data }
  - { id: cut, label: Chunking, kind: tool }
  - { id: ch, label: "Revenue grew 3%", kind: data }
  - { id: q, label: "Q: ACME Q2 growth?", kind: human }
  - { id: miss, label: Search misses it, kind: end }
edges:
  - { from: doc, to: cut }
  - { from: cut, to: ch }
  - { from: q, to: miss }
  - { from: ch, to: miss }
```

Anthropic gives the example of a chunk that says revenue grew 3% over the previous quarter, but does not say which company or which quarter: that was in the document's title and an earlier heading. A question naming the company and quarter may not find it. Common fixes are to add the document title and section heading to every chunk, and the contextual retrieval technique covered later in this area.

## Summary

- Chunk size, boundaries and overlap all affect retrieval; test them on your own eval set.
- Smaller chunks suit short factual questions; larger ones keep reasoning together.
- Cut along structure: sections, paragraphs, whole tables with headers, clauses with their exceptions.
- Overlap of 10% to 20% protects answers on boundaries, at the cost of more chunks.
- Chunks lose context from their document; add titles and headings, or use contextual retrieval.
