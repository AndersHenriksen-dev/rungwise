Before embeddings, search engines ranked documents by the words they share with the query. That approach is still the best tool for exact matches: product codes, account types, legal references, error codes, names. Most strong RAG systems now run keyword search and embedding search side by side and combine the results. This is called hybrid search.

## BM25

The standard keyword ranking function is BM25. Anthropic describes it as building on TF-IDF, which scores a document higher when it contains the query's words often, and when those words are rare across the whole collection. BM25 adds two refinements: repeated words count less and less, so a chunk that repeats "loan" fifty times does not dominate, and longer documents are adjusted for length so they do not win simply by containing more words.

The effect: a query for "TS-999" or "§ 7, stk. 2" ranks the chunks that contain that exact string at the top. Anthropic uses the example of an error code that embedding search may miss but BM25 finds.

## Strengths side by side

| | Embedding search | BM25 keyword search |
|---|---|---|
| Finds | Same meaning, different words | Exact words and codes |
| Example win | "pay off early" finds "prepayment" | "KF-2041" finds KF-2041 |
| Weak at | Exact identifiers, rare names | Synonyms, paraphrases, other languages |

## Combining the two

```visual
type: flow
caption: "Run both searches, merge the ranked lists, pass the best candidates on."
nodes:
  - { id: q, label: Question, kind: data }
  - { id: vec, label: Embedding search, kind: tool }
  - { id: kw, label: BM25 search, kind: tool }
  - { id: fuse, label: Merge rankings, kind: gate }
  - { id: top, label: Candidates, kind: end }
edges:
  - { from: q, to: vec }
  - { from: q, to: kw }
  - { from: vec, to: fuse }
  - { from: kw, to: fuse }
  - { from: fuse, to: top }
```

The two searches score on different scales, so their scores cannot simply be added. A common, simple way to merge is reciprocal rank fusion: each chunk gets a score from its rank in each list,

$$\text{score} = \sum \frac{1}{k + \text{rank}}$$

summed over the lists it appears in, with $k$ a constant, often 60. A chunk ranked high in both lists rises to the top; one found by only one search still has a chance. Weighted fusion, giving one search more influence, is another option, tuned on an eval set.

## Practical points

- Keyword search needs the same language handling as the documents: Danish compound words, inflections and stop words affect what matches.
- Metadata filters, such as product, date or access group, apply to both searches.
- Anthropic's retrieval experiments found that combining embeddings with BM25 reduced retrieval failures more than embeddings alone.

## Summary

- BM25 ranks by shared words, weighting rare words more, damping repeats and adjusting for length.
- It excels at exact identifiers; embeddings excel at meaning in different words.
- Hybrid search runs both and merges the ranked lists, for example with reciprocal rank fusion.
- Language handling and metadata filters matter for both searches.
- Combining embeddings and BM25 reduced retrieval failures in Anthropic's tests.
