The AI Act does not treat every AI system the same. It sorts uses by the harm they can do and puts the duties where the harm is. Knowing which tier a use case sits in is the second question after scope and roles, and it decides almost everything that follows: whether you may build it at all, what you must document, and what you must tell people.

## Four tiers for systems, one track for models

```visual
type: flow
direction: down
caption: "Ask the questions in this order; the first yes decides the main tier."
nodes:
  - { id: use, label: Use case, kind: data }
  - { id: p, label: "Prohibited?", kind: gate }
  - { id: h, label: "High-risk?", kind: gate }
  - { id: t, label: "Transparency?", kind: gate }
  - { id: ban, label: Do not build, kind: end }
  - { id: full, label: Full duties, kind: tool }
  - { id: tell, label: Disclose, kind: human }
  - { id: min, label: Minimal, kind: end }
edges:
  - { from: use, to: p }
  - { from: p, to: ban, label: yes }
  - { from: p, to: h, label: no }
  - { from: h, to: full, label: yes }
  - { from: h, to: t, label: no }
  - { from: t, to: tell, label: yes }
  - { from: t, to: min, label: no }
```

1. Prohibited practices, in Article 5. Uses the EU considers unacceptable, such as social scoring or emotion recognition in the workplace. These may not be placed on the market, put into service or used.
2. High-risk systems, in Article 6 with Annexes I and III. Safety components of regulated products, and listed uses in areas such as credit, insurance, hiring, education and essential public services. These carry the heavy duties: risk management, data governance, documentation, logging, human oversight, accuracy and conformity assessment.
3. Transparency risk, in Article 50. Systems that interact with people, generate synthetic content, recognise emotions or produce deepfakes must tell people so.
4. Minimal risk. Everything else, such as spam filters or a model that suggests the next email subject line. No new duties beyond AI literacy, though other laws such as GDPR still apply.

General-purpose AI models, such as large language models, sit on a separate track in Chapter V. Their providers have duties on documentation, copyright and training-data summaries, and more if the model carries systemic risk. A model is not a system: a bank that builds a credit tool on a general-purpose model deploys or provides a system, while the model maker carries the model duties.

## The tiers are not exclusive

The flow gives the main tier, but duties stack. A high-risk system that also chats with people carries both the high-risk duties and the Article 50 duty to say it is an AI. An insurer's chatbot that prices life insurance for individuals is high-risk because of the pricing and carries transparency duties because of the chat. AI literacy under Article 4 applies to providers and deployers of every tier.

## Tier follows purpose, not technology

The same model can sit in three tiers depending on what it is used for. A language model that drafts marketing copy is minimal risk, apart from any duty to mark synthetic content. The same model screening CVs for a hiring shortlist is high-risk under Annex III point 4. Used to infer the emotions of call-centre staff, it is prohibited. That is why classification is done per use case and repeated when the purpose changes, and why a change of purpose can move the provider role, as the last lesson showed.

## High-risk is narrower than it sounds

Two features keep the high-risk tier focused.

- It is a closed list. Annex III names specific uses, such as evaluating the creditworthiness of natural persons, but expressly not systems used to detect financial fraud.
- Article 6(3) lets an Annex III system escape the tier when it poses no significant risk of harm, for example because it performs only a narrow procedural task or a preparatory step. That escape is closed when the system profiles natural persons.

The classification lesson works through both in detail.

## How finance is affected

For a bank or insurer, the tiers map roughly like this:

| Use | Likely tier |
|---|---|
| Creditworthiness or credit score for individuals | High-risk |
| Life and health insurance risk and pricing for individuals | High-risk |
| Fraud detection | Not high-risk by that listing |
| Customer service chatbot | Transparency |
| Internal code assistant | Minimal |
| Recruitment screening | High-risk |

These are starting points, not answers. The exact purpose, the profiling test and the Article 6(3) conditions decide each case.

## Summary

- Four tiers for systems: prohibited, high-risk, transparency and minimal; general-purpose models have their own track.
- Check in order: prohibited, then high-risk, then transparency; duties can stack.
- Tier follows the intended purpose, so the same model can be minimal, high-risk or prohibited.
- High-risk is a closed list with a narrow escape that profiling closes.
- AI literacy applies whatever the tier, and other law such as GDPR always applies.
