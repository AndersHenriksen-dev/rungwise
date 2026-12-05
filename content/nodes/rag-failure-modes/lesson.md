RAG systems fail in recognisable ways. Knowing the list makes it faster to diagnose a bad answer and to design tests that catch each failure before users do. Most failures sit in the documents and the retrieval, not the model.

## Failures in the documents

- Missing content: the answer is not in any indexed document, often because the knowledge lives in people's heads or in an email thread. The system either abstains or, worse, guesses.
- Outdated content: the old version of a policy is still indexed, or the new one has not been loaded yet.
- Conflicting content: two documents disagree, such as a group policy and a local exception.
- Poor extraction: scanned PDFs, tables and footnotes extracted badly into the index.

## Failures in retrieval

- Missed passage: the right chunk exists but is not in the top $k$, because of vocabulary mismatch, a lost context, or an exact code that embeddings did not match.
- Wrong passage ranked first: a chunk on a similar product or an older year outranks the right one.
- Split answer: the answer needs two chunks, and only one is retrieved.
- Leaked passage: a chunk the user should not see reaches the prompt because access filters were missing or wrong.

## Failures in generation

- Unsupported claims: the model adds facts from general knowledge or invents details.
- Ignored context: the model answers from its training data instead of the passage.
- Wrong combination: it mixes figures from two products or years.
- Instructions in documents: text inside a retrieved document, such as an email or a web page, contains instructions that the model follows. This is indirect prompt injection, covered in the security area.

```visual
type: flow
caption: "Trace a bad answer back through the stages to find where it went wrong."
nodes:
  - { id: bad, label: Bad answer, kind: data }
  - { id: gen, label: "Supported by context?", kind: gate }
  - { id: ret, label: "Right chunk retrieved?", kind: gate }
  - { id: doc, label: "Right doc indexed?", kind: gate }
  - { id: fix, label: Fix that stage, kind: human }
edges:
  - { from: bad, to: gen }
  - { from: gen, to: ret, label: yes }
  - { from: gen, to: fix, label: no }
  - { from: ret, to: doc, label: no }
  - { from: ret, to: fix, label: yes }
  - { from: doc, to: fix }
```

## A diagnostic order

For a bad answer, ask in order:

1. Is every claim supported by the retrieved passages? If not, the fault is in generation.
2. If supported but wrong, were the right passages retrieved? If not, the fault is in retrieval: check chunking, search and filters.
3. If the right passages were not retrieved, does the right document exist in the index, current and readable? If not, the fault is in the documents.
4. If the right passages were retrieved and the answer is faithful but still wrong, the documents themselves are wrong.

## Tests for each failure

Turn each failure into eval tasks: questions on deleted or replaced documents, questions with conflicting sources, questions needing two passages, questions on restricted documents asked by an unauthorised user, and documents containing planted instructions. Every new failure found in production becomes a task.

## Summary

- Failures sit in documents (missing, outdated, conflicting, badly extracted), retrieval (missed, misranked, split, leaked) or generation (unsupported, ignoring context, mixing, following injected instructions).
- Diagnose in order: supported by context, right passages retrieved, right document indexed.
- Faithful but wrong answers point to the documents.
- Build eval tasks for each failure, and add every new production failure.
