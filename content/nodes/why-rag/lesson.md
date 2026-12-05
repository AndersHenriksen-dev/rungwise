A language model knows what was in its training data, up to a cutoff date. It does not know your bank's credit policy, last week's product change or the terms of a specific customer's contract. Ask it anyway and it may answer fluently from general knowledge, which is often wrong for your case. Retrieval-augmented generation, RAG, fixes this by finding the relevant passages in your own documents and putting them into the prompt, so the model answers from them.

## Two kinds of memory

The term comes from a 2020 paper by Lewis and colleagues at Facebook AI Research and University College London. They pointed out that a model stores facts in its parameters, its parametric memory, where they are hard to inspect, update or trace. They paired the model with a non-parametric memory: a searchable index of documents, from which relevant passages are retrieved for each question. The benefits they named still define why companies use RAG:

- Knowledge can be updated by changing the documents, without retraining the model.
- Answers can point to the passages they came from, so a person can check them.
- Answers on knowledge-heavy questions become more specific and factual.

## What it looks like

```visual
type: flow
caption: "Retrieval finds the relevant passages; the model answers from them and cites them."
nodes:
  - { id: q, label: Question, kind: data }
  - { id: ret, label: Search the documents, kind: tool }
  - { id: ctx, label: Relevant passages, kind: data }
  - { id: llm, label: Answer from passages, kind: llm }
  - { id: ans, label: Answer with sources, kind: end }
edges:
  - { from: q, to: ret }
  - { from: ret, to: ctx }
  - { from: ctx, to: llm }
  - { from: q, to: llm }
  - { from: llm, to: ans }
```

A staff member asks "what is the maximum loan-to-value for a holiday home?". The system searches the lending policy, finds the section on holiday homes, adds it to the prompt with an instruction to answer only from it, and returns the answer with a reference to the section.

## Typical uses in finance

- Internal assistants over policies, procedures and product terms.
- Customer service answers grounded in current terms and fees.
- Questions over large document sets: contracts, credit files, regulatory texts.
- Drafting with references, such as a credit memo that cites the documents it used.

## When you do not need it

RAG adds moving parts: an index, a search step, and new ways to fail. Anthropic noted in 2024 that if a knowledge base is smaller than about 200,000 tokens, roughly 500 pages, it can simply be put in the prompt in full (check the context limits of the models you use today), and prompt caching makes repeated use of it much faster and cheaper. RAG becomes necessary when the documents are too many to fit, change often, or must be filtered by who is asking.

## Summary

- Models know their training data, not your documents; RAG retrieves your passages and puts them in the prompt.
- Lewis et al. (2020) paired a model's parametric memory with a searchable document index.
- Benefits: update knowledge by changing documents, trace answers to sources, more factual answers.
- Common uses: policy assistants, grounded customer answers, questions over large document sets.
- Under about 200,000 tokens of knowledge (Anthropic's 2024 guide), putting it all in the prompt with caching may be simpler.
