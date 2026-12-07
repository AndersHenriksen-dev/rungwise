## Four measures

- Context recall: were the needed passages retrieved (recall@k)?
- Faithfulness: is every claim supported by the retrieved passages?
- Answer correctness: does it match the reference facts?
- Abstention: does it say so when the index has no answer?

## Reading them together

| Context recall | Faithfulness | Correctness | Likely problem |
|---|---|---|---|
| Low | any | Low | Retrieval: chunking, search, filters |
| High | Low | Low | Generation: instructions, prompt, model |
| High | High | Low | Sources: documents wrong or outdated |
| High | High | High | Working |

## Eval set

- Typical questions from real use.
- Questions needing two or more passages.
- Questions with no answer in the index.
- Questions with outdated or conflicting documents.

Re-run on every change to chunking, embeddings, search, prompts, model or documents.
