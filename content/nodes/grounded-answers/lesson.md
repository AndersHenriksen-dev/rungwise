Retrieving the right passages is half the job. The other half is getting the model to answer from them, show where each claim comes from, and say so when the passages do not contain the answer. An answer that sounds right but is not supported by the sources is worse than no answer in a bank, because staff and customers act on it.

## Assembling the prompt

A grounded prompt has four parts:

- The passages, each marked with an identifier and its source: document, section, version.
- The question.
- Instructions: answer only from the passages; cite the passage behind each claim; if the passages do not contain the answer, say so and do not guess.
- The output format: for example, the answer, then a list of cited passages.

Order and clarity matter. Putting long passages first and the question and instructions after them is a common pattern, and quoting the passage identifiers in the citations makes them checkable by code.

```visual
type: flow
caption: "The model answers from labelled passages, cites them, and abstains when they fall short."
nodes:
  - { id: p, label: Labelled passages, kind: data }
  - { id: q, label: Question and rules, kind: data }
  - { id: llm, label: Model answers, kind: llm }
  - { id: has, label: "Answer in passages?", kind: gate }
  - { id: ans, label: Answer with citations, kind: end }
  - { id: no, label: Says it cannot tell, kind: end }
edges:
  - { from: p, to: llm }
  - { from: q, to: llm }
  - { from: llm, to: has }
  - { from: has, to: ans, label: yes }
  - { from: has, to: no, label: no }
```

## Citations

Citations serve three purposes: the reader can check the claim, the system can verify that cited passages exist and were retrieved, and evaluators can check whether the cited passage supports the claim. Lewis and colleagues named provenance, knowing where an answer came from, as one of the main reasons for RAG.

Code can check that every citation points to a retrieved passage. Whether the passage actually supports the claim needs a model judge or a person, as covered in the evaluation area.

## Abstaining

The instruction to say "I cannot find this in the sources" must be meant. Test it with questions whose answers are deliberately not in the index; a system that answers them anyway is guessing from general knowledge. For customer-facing use, route such questions to a person rather than ending with "I don't know".

## Conflicting sources

Retrieval can return passages that disagree: an old and a new version, a policy and a local exception. Give the model the metadata to resolve this, such as version dates, and an instruction: prefer the newest valid version, and mention a conflict when it cannot be resolved. Better still, filter superseded versions out before the prompt.

## Summary

- A grounded prompt holds labelled passages, the question, strict instructions and an output format.
- Instruct the model to answer only from the passages, cite each claim and say when the answer is missing.
- Citations let people check claims and let code verify that cited passages were retrieved.
- Test abstention with questions whose answers are not in the index.
- Resolve conflicting sources with version metadata, and filter superseded versions early.
