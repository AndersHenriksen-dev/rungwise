The regulation area's DORA lesson lists the clauses a bank's ICT contracts must contain. This lesson covers the commercial terms that decide how much risk you carry when you build on a model provider or buy an AI product: what happens to your data, who owns the output, who pays if the output infringes someone's rights, and what the vendor can change without asking. Read the standard terms first; they are often better or worse than people assume.

## The terms to check

| Term | What to look for | Example from Anthropic's commercial terms (as of 2026-12-07) |
|---|---|---|
| Training on your data | Whether inputs and outputs may be used to train models | Anthropic may not train models on customer content from its services |
| Output ownership | Who owns what the model produces | The customer owns its outputs; Anthropic assigns any rights it has in them |
| IP indemnity | Whether the vendor defends you if output infringes a third party's IP | Anthropic defends paid use against IP claims, with exclusions, for example for your own inputs, your modifications, or knowing infringement |
| Changes to terms | How and when the vendor can change the deal | Updates take effect 30 days after notice, sooner where law requires |
| Price changes | Notice before prices move | A similar 30-day rule applies to fees |
| Data processing | A data processing agreement when personal data is involved | Check that one is in place before sending personal data |

Exclusions matter as much as headlines. An indemnity that excludes claims based on your inputs gives no help if your prompts contained the infringing material.

## GDPR: the data processing agreement

When a provider processes personal data for you, it is your processor, and GDPR Article 28 requires a contract with set content: the provider acts only on your documented instructions, keeps the data confidential, has appropriate security, uses sub-processors only with your authorisation, helps you meet data subjects' rights, deletes or returns data at the end, and allows audits. Without a data processing agreement, sending customer data to a model is a compliance gap, however good the model.

## What to negotiate for important uses

- **Model change notice:** advance notice before the model behind a product changes, and a period on a pinned version.
- **Retention limits:** how long prompts and outputs are kept, and zero retention where available and needed. Shorter retention also supports GDPR data minimisation.
- **Service levels:** availability targets and credits, with the provider's status data shared.
- **Liability caps:** standard caps can be as low as a few months of fees; for critical uses, push for more or for specific carve-outs such as data breaches.
- **Exit and data return:** export of your data, prompts, fine-tuned assets and logs in usable formats, and a transition period.

```visual
type: flow
caption: "Read the standard terms, find the gaps for your use, negotiate those."
nodes:
  - { id: std, label: Standard terms, kind: data }
  - { id: use, label: Your use and risks, kind: data }
  - { id: gap, label: Gaps, kind: gate }
  - { id: neg, label: Negotiate, kind: human }
  - { id: rec, label: Record in register, kind: end }
edges:
  - { from: std, to: gap }
  - { from: use, to: gap }
  - { from: gap, to: neg }
  - { from: neg, to: rec }
```

## Toolkit: contract review checklist

1. Can the vendor train on our inputs or outputs? Where is that stated?
2. Who owns outputs? Any restrictions on how we use them?
3. Is there an IP indemnity? What does it exclude?
4. Is a GDPR Article 28 data processing agreement in place, with the sub-processor list?
5. How long are prompts and outputs retained? Can it be shortened?
6. What notice do we get before changes to terms, prices and models?
7. What are the service levels and credits?
8. What is the liability cap, and what is carved out?
9. What do we get back on exit, in what format, and over what period?
10. For a financial entity: are the DORA clauses covered? (See the DORA lesson.)

## Summary

- Check training on your data, output ownership, IP indemnity and its exclusions, change notice and price notice.
- Anthropic's commercial terms, for example, bar training on customer content and give customers ownership of outputs.
- Personal data needs a GDPR Article 28 data processing agreement.
- For important uses, negotiate model change notice, retention, service levels, liability and exit.
- Use the ten-question checklist on every AI contract.
