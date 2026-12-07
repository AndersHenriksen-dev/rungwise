Needs a set of real questions, each paired with the chunks that answer it.

| Metric | Formula | Reads as |
|---|---|---|
| Recall@k | $\frac{\text{relevant chunks in top } k}{\text{all relevant chunks}}$ | Share of answers found. Matters most. |
| Precision@k | $\frac{\text{relevant chunks in top } k}{k}$ | How much of the prompt is relevant |
| MRR | Mean of 1 divided by the rank of the first relevant chunk | Rewards a high first hit |

## Use

- Set $k$ to the number of chunks you pass to the model.
- With one relevant chunk per question, precision@20 is at most 5%. Use precision at small $k$.
- A first hit at rank 1 scores 1, at rank 4 scores 0.25, none scores 0.
- Measure recall after each stage: first-stage candidates, then after reranking.
- Read misses by product, document type and language.
