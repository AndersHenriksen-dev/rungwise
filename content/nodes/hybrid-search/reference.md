| | Embedding search | BM25 keyword search |
|---|---|---|
| Finds | Same meaning, different words | Exact words and codes |
| Example win | "pay off early" finds "prepayment" | "KF-2041" finds KF-2041 |
| Weak at | Exact identifiers, rare names | Synonyms, paraphrases, other languages |

## Reciprocal rank fusion

Scores from the two searches are on different scales, so merge by rank:

$$\text{score} = \sum \frac{1}{k + \text{rank}}$$

Sum over the lists a chunk appears in. $k$ is a constant, often 60.

## Practical points

- Match keyword language handling to the documents: compound words, inflections, stop words.
- Apply metadata filters to both searches.
- Weighted fusion is an option, tuned on an eval set.
