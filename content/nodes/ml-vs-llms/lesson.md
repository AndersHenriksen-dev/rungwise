Before language models, "AI in banking" mostly meant classic machine learning: credit scores, fraud scores, churn predictions, built from tables of numbers. Those models are still the right tool for much of that work. Language models are better at a different kind of problem. Mixing them up leads to expensive systems that perform worse than what the bank already had.

## What classic ML does

Classic machine learning, such as logistic regression, decision trees and gradient-boosted trees, learns a mapping from structured features to an outcome using labelled history. Give it five years of loans with 50 numeric features each and whether they defaulted, and it learns to score new applications.

Its strengths:

- Strong accuracy on structured, tabular data, often better than language models on the same task.
- Cheap and fast to run: thousands of scores a second.
- Well-understood validation: back-testing, stability checks, and established model risk practice in banks.
- Simpler models can be explained feature by feature.

Its needs: enough labelled history, features prepared by people who know the data, and retraining when the world changes.

## What language models do

A language model is pre-trained on huge amounts of text and follows instructions. It is strong where the input is language or documents: reading contracts, extracting fields from letters, classifying free-text complaints, drafting replies. It can start without task-specific training data, from instructions and a few examples.

Its weaknesses for structured prediction: it is costlier per case, its outputs vary between runs, it is harder to validate in the established way, and on tables of numbers a trained classic model usually does better.

## Choosing

| Question | Points to classic ML | Points to a language model |
|---|---|---|
| What is the input? | Numbers and categories in tables | Text, documents, emails |
| Is there labelled history? | Yes, plenty | Little or none |
| What is the output? | A score or class | Text, fields or a class from text |
| Volume and cost? | Very high volume, low cost per case | Moderate volume, value per case higher |
| How is it validated? | Established model risk methods | Eval sets and graders |

Many systems use both: a language model reads an income statement into fields, and a classic model scores the fields.

```visual
type: flow
caption: "Language models turn documents into features; classic models score them."
nodes:
  - { id: doc, label: Financial statements, kind: data }
  - { id: llm, label: Extract fields, kind: llm }
  - { id: chk, label: Validation rules, kind: gate }
  - { id: ml, label: Credit model score, kind: tool }
  - { id: dec, label: Analyst decision, kind: human }
edges:
  - { from: doc, to: llm }
  - { from: llm, to: chk }
  - { from: chk, to: ml }
  - { from: ml, to: dec }
```

## Regulation and model risk

Models used for credit and capital are closely supervised. The European Banking Authority published a follow-up report in August 2023 on machine learning in internal ratings-based (IRB) models, the models banks use to calculate capital for credit risk. It repeated its recommendations for a prudent use of machine learning in that framework, and asked for clarity on how the GDPR and the AI Act interact with it. Under the AI Act, systems that assess the creditworthiness of natural persons or set their credit score are high-risk, whatever the technique. A language model in that role carries the same duties as a classic one, and is usually harder to validate.

## Summary

- Classic ML learns from labelled structured data; it is cheap, fast and well understood for scores and classes.
- Language models handle text and documents, and can start from instructions without labelled data.
- On tables of numbers, a trained classic model usually beats a language model on accuracy and cost.
- Combine them: language models turn documents into fields, classic models score the fields.
- Credit and capital models face model risk rules and AI Act duties, whatever the technique.
