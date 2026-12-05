When a RAG answer is wrong, the first question is whether the right passage was retrieved. Retrieval metrics answer that question across hundreds of test questions at once, and they let you compare chunk sizes, embedding models, hybrid search and reranking without reading every answer.

## What you need

A retrieval eval set: questions, each paired with the passage or passages that contain the answer. Experts mark the relevant chunks once; after re-chunking, map them again by document and section. Questions should come from real use, as in any eval set.

## Recall at k

Recall@k is the share of relevant chunks that appear in the top $k$ retrieved:

$$\text{recall@}k = \frac{\text{relevant chunks in top } k}{\text{all relevant chunks}}$$

For a question with one relevant chunk, it is simply 1 if that chunk is in the top $k$, else 0; averaged over questions, it is the share of questions where retrieval found the answer. Anthropic's contextual retrieval results are reported as $1 - \text{recall@20}$, the share of relevant chunks missed in the top 20.

Recall@k is the metric that matters most for RAG, because a passage that is not retrieved cannot be used. Choose $k$ to match what you actually pass to the model.

## Precision at k

Precision@k is the share of the top $k$ that are relevant:

$$\text{precision@}k = \frac{\text{relevant chunks in top } k}{k}$$

Low precision means the prompt is padded with irrelevant passages. That costs tokens and can distract the model or feed it misleading text. With one relevant chunk per question, precision@20 can be at most 5%, so precision is more useful at small $k$ or for questions with many relevant chunks.

## Rank-aware: mean reciprocal rank

Mean reciprocal rank (MRR) rewards putting the first relevant chunk high. For each question, take 1 divided by the rank of the first relevant chunk (0 if none is retrieved), and average over questions. A relevant chunk at rank 1 scores 1, at rank 4 scores 0.25.

```visual
type: flow
caption: "Compare retrieved chunks with the marked relevant ones, per question, then average."
nodes:
  - { id: q, label: Test question, kind: data }
  - { id: ret, label: Retrieved top k, kind: tool }
  - { id: gold, label: Marked relevant chunks, kind: human }
  - { id: cmp, label: Compare, kind: gate }
  - { id: m, label: "Recall, precision, MRR", kind: end }
edges:
  - { from: q, to: ret }
  - { from: ret, to: cmp }
  - { from: gold, to: cmp }
  - { from: cmp, to: m }
```

## Using the metrics

- Measure recall at each stage: at the candidate count after first-stage search, and at the prompt size after reranking.
- Compare configurations on the same questions, with paired differences and error bars, as for any eval.
- Look at misses by segment: product, document type, language. A good average can hide a segment where recall is poor.

## Summary

- A retrieval eval set pairs real questions with the chunks that answer them.
- Recall@k, the share of relevant chunks in the top $k$, matters most: unretrieved passages cannot be used.
- Precision@k measures how much of the prompt is relevant; most useful at small $k$.
- MRR rewards ranking the first relevant chunk high.
- Measure at each stage, compare configurations on the same questions, and read misses by segment.
