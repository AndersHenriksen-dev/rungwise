The AI Act sits on top of the GDPR, not instead of it. Whenever an AI system touches personal data, in training, fine-tuning, retrieval or use, the GDPR applies in full, with fines of up to EUR 20 million or 4% of worldwide annual turnover. For AI teams, three GDPR questions come up on every project: which lawful basis, does the new use fit the original purpose, and is the data limited to what is needed?

## Two phases, two assessments

```visual
type: flow
caption: "Development and deployment are separate processing, each needing its own basis."
nodes:
  - { id: data, label: Personal data, kind: data }
  - { id: dev, label: Train or tune, kind: tool }
  - { id: model, label: Model, kind: llm }
  - { id: dep, label: Use on people, kind: tool }
  - { id: anon, label: "Anonymous?", kind: gate }
  - { id: gdpr, label: GDPR applies, kind: human }
edges:
  - { from: data, to: dev, label: basis 1 }
  - { from: dev, to: model }
  - { from: model, to: anon }
  - { from: anon, to: gdpr, label: no }
  - { from: model, to: dep, label: basis 2 }
```

The European Data Protection Board's Opinion 28/2024, from December 2024, treats developing a model and deploying it as distinct phases. Each needs a lawful basis, and the outcome of one can affect the other.

## Is a trained model personal data?

Not automatically, and not automatically not. The EDPB's test is that a model is anonymous only if it is very unlikely that people whose data was used in training can be identified, directly or indirectly, and very unlikely that their personal data can be extracted through queries. Whether a model meets that test is assessed case by case. A credit model trained on customer records, or a language model fine-tuned on support transcripts, can memorise and leak personal data, so the claim "it is just weights" needs evidence, such as extraction testing.

This matters because the EDPB also says that if a model was developed with unlawfully processed personal data, that can affect the lawfulness of deploying it, unless the model has been duly anonymised. A bank buying a model should ask how its training data was obtained.

## Choosing a lawful basis

Article 6 gives six bases. For AI in a bank, three do most of the work:

- Contract, when the processing is necessary to perform a contract with the person, such as checking an applicant's income to grant the loan they asked for.
- Legal obligation, such as anti-money-laundering checks the bank must perform.
- Legitimate interests, for much model development and many internal uses.

Legitimate interests requires a three-step test, which the EDPB applies to AI:

1. Is the interest legitimate: lawful, clearly articulated, real and present?
2. Is the processing necessary for it, with no less intrusive way that works?
3. Do the person's interests, rights and freedoms override it? Here, reasonable expectations count: whether the data was public, the relationship with the controller, the context and source of collection, and possible further uses of the model.

When the balance tips against the processing, mitigations such as stronger pseudonymisation, easier opt-outs or more transparency can change the outcome. Consent is rarely the right basis for training in a bank: it must be freely given and withdrawable, and withdrawing it from a trained model is hard.

Special categories under Article 9, such as health data, need a basis from Article 9 on top of Article 6. A life insurer's pricing model using health data is the obvious case.

## Purpose limitation and minimisation

Data collected for one purpose may be used for another only if the new purpose is compatible. Using five years of loan repayment data to train a better credit model is close to the original purpose. Using customer support chat logs to train a marketing model is not, and needs a fresh analysis.

Minimisation asks for adequate, relevant and limited data. For AI that means:

- Train on the fields the model needs, not the whole customer record.
- Pseudonymise identifiers before data reaches the training pipeline.
- In retrieval systems, filter what the model can retrieve by the user's right to see it.
- Do not log full prompts containing customer data longer than the purpose needs.

## Proposals, not law

The Commission's Digital Omnibus proposal from November 2025 would change parts of the GDPR, including how legitimate interests apply to AI development. On 5 December 2026 it is still a proposal: the Council adopted its negotiating mandate on 21 October 2026, and Parliament's report was still in committee. Until it is adopted and published, the current GDPR and the EDPB's reading of it are the rules.

## Summary

- The GDPR applies in full to AI that touches personal data, beside the AI Act.
- Development and deployment are separate processing with separate lawful bases.
- A model is anonymous only if identification and extraction are very unlikely; unlawful training can taint deployment.
- Legitimate interests needs the three-step test, with reasonable expectations weighing heavily.
- New purposes must be compatible, data must be minimised, and proposed GDPR changes are not yet law.
