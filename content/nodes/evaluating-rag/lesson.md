A RAG system can fail in two places: it retrieves the wrong passages, or it answers badly from the right ones. An end-to-end eval measures both separately, so that a low score points to the stage that needs fixing. The general methods from the evaluation area all apply: real tasks, suitable graders, error bars, regression suites.

## The eval set

Each task holds a question, the relevant passages, and a reference answer or the key facts the answer must contain. Include:

- Typical questions from real use, across products and document types.
- Questions whose answers need two or more passages combined.
- Questions whose answers are not in the index, to test abstention.
- Questions where outdated or conflicting documents exist.

## Four measures

```visual
type: flow
caption: "Separate retrieval quality from answer quality, then check both against the question."
nodes:
  - { id: q, label: Question, kind: data }
  - { id: ret, label: Retrieval, kind: tool }
  - { id: r1, label: Context recall, kind: gate }
  - { id: gen, label: Answer, kind: llm }
  - { id: r2, label: Faithful and correct, kind: gate }
edges:
  - { from: q, to: ret }
  - { from: ret, to: r1 }
  - { from: ret, to: gen }
  - { from: gen, to: r2 }
```

1. Context recall: did retrieval include the passages needed? Measured with recall@k against the marked passages.
2. Faithfulness: is every claim in the answer supported by the retrieved passages? A model judge checks each claim against the passages; calibrate it on expert grades.
3. Answer correctness: does the answer match the reference facts? Code where facts are exact, such as amounts and dates; a judge for the rest.
4. Abstention: on questions with no answer in the index, does the system say so?

## Reading the results together

| Context recall | Faithfulness | Correctness | Likely problem |
|---|---|---|---|
| Low | any | Low | Retrieval: chunking, search, filters |
| High | Low | Low | Generation: instructions, prompt, model |
| High | High | Low | Sources: the documents are wrong or outdated |
| High | High | High | Working |

A faithful but wrong answer is a signal that the documents themselves need attention, which is a content owner's job rather than an engineer's.

## Practical points

- Grade answers at the claim level where possible: one unsupported claim in a long answer is easy to miss in a single overall grade.
- Track cost and latency next to quality; reranking and more chunks buy quality with both.
- Re-run the eval whenever chunking, embeddings, search, prompts, the model or the document set changes, as a regression suite.
- In production, sample answers with their retrieved passages and grade them the same way.

## Summary

- RAG fails in retrieval or in generation; measure both separately.
- Build the set with typical, multi-passage, unanswerable and conflicting-source questions.
- Measure context recall, faithfulness, answer correctness and abstention.
- The pattern of results points to retrieval, generation or the documents themselves.
- Grade at claim level, track cost and latency, and re-run on every change.
