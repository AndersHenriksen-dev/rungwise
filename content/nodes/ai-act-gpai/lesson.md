Large language models are not AI systems in the Act's sense on their own. They are general-purpose AI models: models that display significant generality and can competently perform a wide range of distinct tasks, and that can be integrated into many downstream systems. Chapter V puts duties on the providers of these models, and the duties have applied since 2 August 2025. For most companies the key question is the reverse one: when does using, fine-tuning or wrapping a model make you a model provider? Usually it does not.

## What counts as a general-purpose model

The Commission's guidelines give an indicative criterion: training compute above $10^{23}$ floating-point operations, together with the ability to generate language, text-to-image or text-to-video. It is an indication, not an absolute rule. A small model trained for one narrow task, such as classifying transactions, is not a general-purpose model even if it uses a transformer.

## Duties for every model provider

Article 53(1) requires model providers to:

1. Keep up-to-date technical documentation of the model, including training, testing and evaluation results, for the AI Office and national authorities on request.
2. Give providers who integrate the model the information they need to understand its capabilities and limitations, while protecting trade secrets.
3. Put in place a policy to comply with EU copyright law, including respecting text-and-data-mining opt-outs.
4. Publish a sufficiently detailed summary of the content used for training, using the AI Office template.

Models released under a free and open-source licence with public weights are exempt from the first two, but not from the copyright policy or the training summary, and not at all if the model has systemic risk.

## Models with systemic risk

```visual
type: flow
caption: "Compute triggers the presumption; the Commission can also designate."
nodes:
  - { id: m, label: GPAI model, kind: llm }
  - { id: c, label: "Over 10^25?", kind: gate }
  - { id: d, label: "Designated?", kind: gate }
  - { id: base, label: Art 53 duties, kind: data }
  - { id: sys, label: Plus Art 55, kind: tool }
edges:
  - { from: m, to: c }
  - { from: c, to: sys, label: yes }
  - { from: c, to: d, label: no }
  - { from: d, to: sys, label: yes }
  - { from: d, to: base, label: no }
```

Under Article 51, a model has systemic risk if it has high-impact capabilities, or if the Commission designates it as having equivalent capabilities or impact. High-impact capabilities are presumed when cumulative training compute exceeds $10^{25}$ floating-point operations. The Commission can update the threshold by delegated act.

Article 55 adds four duties for these models: evaluate the model with state-of-the-art methods including documented adversarial testing; assess and mitigate systemic risks at EU level; track and report serious incidents to the AI Office without undue delay; and ensure adequate cybersecurity for the model and its infrastructure.

## The Code of Practice

Until harmonised standards exist, providers can rely on codes of practice to show compliance. The General-Purpose AI Code of Practice covers transparency, copyright and, for systemic-risk models, safety and security. The Commission enforces the model duties directly through the AI Office, and fines of up to 3% of worldwide turnover or EUR 15 million, whichever is higher, apply from 2 August 2026. Models placed on the market before 2 August 2025 have until 2 August 2027 to comply.

## When a downstream company becomes a model provider

| What a bank does | Model provider? |
|---|---|
| Calls a vendor model through an API | No; the bank is at most provider or deployer of its own system |
| Builds a RAG assistant on a vendor model | No, for the model; yes for the assistant system |
| Fine-tunes a vendor model for its own tone and products | Usually no |
| Retrains an open model using more than a third of its original training compute | Yes, for the modified model |

The Commission's guidelines treat a downstream modifier as a new model provider only in exceptional cases: when the modification or fine-tuning uses more than one third of the original model's training compute. Ordinary fine-tuning uses a tiny fraction of that.

The bank's real duties sit at the system level: the tier of the system it builds, its transparency duties, and whether that system is high-risk. The model provider's Article 53 information is what lets the bank meet those duties, which is why contracts with model vendors should require it.

## Summary

- General-purpose models are indicated by training compute above $10^{23}$ FLOP and broad generative ability.
- All model providers keep documentation, inform downstream providers, keep a copyright policy and publish a training summary.
- Above $10^{25}$ FLOP, or by designation, a model has systemic risk and adds evaluation, risk mitigation, incident reporting and cybersecurity.
- Duties apply since August 2025, with Commission fines since August 2026 and legacy models due by August 2027.
- A company becomes a model provider only by modifying with more than a third of the original training compute.
