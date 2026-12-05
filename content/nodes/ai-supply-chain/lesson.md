An AI system is built from parts you did not make: a base model, model files downloaded from a hub, fine-tuning data, open source libraries, plugins, embedding models and a document index. Each part can be tampered with. OWASP groups the risks under three headings in its 2025 list: supply chain (LLM03), data and model poisoning (LLM04), and vector and embedding weaknesses (LLM08). The 2026 edition widened poisoning to include subverting a model through fine-tuning.

## Supply chain

| Part | What can go wrong |
|---|---|
| Model files from a public hub | A file format that runs code when loaded; a model renamed to look like a well-known one |
| Libraries and plugins | A compromised package or a plugin that sends data elsewhere |
| Hosted model APIs | The provider changes the model, its terms or its data handling |
| Fine-tuning adapters | Small add-on files that change a model's behaviour, shared with little review |

Controls are mostly familiar: an inventory of every model and dataset in use (a bill of materials), downloads only from trusted sources with checksums, safe file formats that hold only weights and cannot run code, pinned versions of libraries, and supplier due diligence for hosted models. Under DORA, a hosted model provider supporting important functions is an ICT third-party provider like any other.

## Poisoning

Poisoning means changing what a model learns so that it behaves badly later. An attacker who can add data to a training or fine-tuning set can plant a **backdoor**: the model behaves normally until it sees a trigger phrase, then does what the attacker wants. Fine-tuning subversion, added in 2026, covers using a fine-tuning job itself to remove safety behaviour or add hidden behaviour.

For most banks the realistic exposure is not the base model, which the provider trains, but data you collect and fine-tune on: customer feedback, labelled tickets, scraped documents. Check who can add to these sets, and evaluate a fine-tuned model against the base model on a fixed test set before using it.

## Vector and embedding weaknesses

A retrieval index is a new data store. Its weaknesses:

- **Poisoned documents:** anyone who can add a document to the index can plant text built to rank highly for certain questions and carry an injection.
- **Weak access control:** one index shared across users or clients without filtering by rights.
- **Data in embeddings:** embeddings are not anonymous; research has shown that text can be partly reconstructed from them, so treat them as sensitive as the source.

```visual
type: flow
caption: "Every part you take in is a place to check provenance."
nodes:
  - { id: hub, label: Model files, kind: data }
  - { id: lib, label: Libraries, kind: data }
  - { id: ft, label: Fine-tuning data, kind: data }
  - { id: docs, label: Indexed documents, kind: data }
  - { id: sys, label: Your AI system, kind: llm }
edges:
  - { from: hub, to: sys }
  - { from: lib, to: sys }
  - { from: ft, to: sys }
  - { from: docs, to: sys }
```

## Summary

- AI systems are assembled from models, data, libraries, plugins and indexes you did not make.
- Supply chain: keep an inventory, use trusted sources, checksums, safe file formats, pinned versions and supplier checks.
- Poisoning plants backdoors through training or fine-tuning data; control who can add data and test fine-tuned models.
- Vector weaknesses: poisoned documents, shared indexes without rights filtering, and embeddings that leak their text.
