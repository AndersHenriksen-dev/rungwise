First-stage search has to be fast because it scans the whole index. That speed comes from comparing pre-computed vectors or word counts, which is a rough measure of relevance. Reranking adds a second, slower and more precise stage: take the top candidates from the first stage, score each one against the question with a stronger model, and keep only the best.

## How it works

```visual
type: flow
caption: "Cast a wide net quickly, then score the catch carefully."
nodes:
  - { id: q, label: Question, kind: data }
  - { id: s1, label: Hybrid search, kind: tool }
  - { id: c150, label: Top 150 candidates, kind: data }
  - { id: rr, label: Reranking model, kind: llm }
  - { id: c20, label: Top 20 to the prompt, kind: end }
edges:
  - { from: q, to: s1 }
  - { from: s1, to: c150 }
  - { from: c150, to: rr }
  - { from: q, to: rr }
  - { from: rr, to: c20 }
```

In Anthropic's contextual retrieval experiments, the first stage retrieved the top 150 chunks, a reranking model scored them, and the top 20 went to the answer model. Adding reranking took the reduction in retrieval failures from 49% to 67%.

The difference from first-stage search: an embedding compares a question vector with a chunk vector computed in advance, separately. A reranker reads the question and the chunk together, so it can judge whether this chunk actually answers this question, not only whether they are about the same topic.

## The trade-offs

- Latency: the reranker runs on every candidate for every question. Scoring 150 chunks adds time; Anthropic notes the number of chunks reranked is a trade-off between quality and speed.
- Cost: reranking is priced per call or per candidate.
- Candidate count: rerank too few and the right chunk may not be among them; too many and latency grows. The first stage must still put the right chunk somewhere in the candidate list, because a reranker can only reorder what it is given.

## Recall and precision across the stages

Think of the two stages as having different jobs. The first stage is tuned for recall: get the right chunk into the top 150. The reranker is tuned for precision: put it in the top 20, or top 5. Measuring recall at 150 after the first stage and recall at 20 after reranking shows which stage to improve.

## Alternatives

- A language model can act as reranker, asked to score or select relevant chunks, at higher cost and latency.
- Metadata rules, such as preferring the newest version or the user's own product, can reorder cheaply.
- For small indexes or high-latency tolerance, simply passing more chunks to the answer model can do the same job.

## Summary

- Reranking rescores first-stage candidates with a model that reads the question and chunk together.
- Anthropic retrieved 150, reranked, and kept 20; reranking moved the failure reduction from 49% to 67%.
- It costs latency and money per candidate; the candidate count is a trade-off.
- The first stage must reach the right chunk; the reranker can only reorder.
- Measure recall after each stage to see which needs work.
