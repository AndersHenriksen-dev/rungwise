Most AI in banks runs on someone else's model. Under DORA, a model API, a vendor scoring engine or a cloud AI platform is an ICT service from a third-party provider, and the bank's duties around it are the same as for any other ICT outsourcing. The first rule is the most important: a financial entity that uses ICT third-party services remains at all times fully responsible for complying with DORA and financial services law. Responsibility cannot be bought from the vendor.

## The lifecycle

```visual
type: flow
caption: "Each stage has DORA duties; critical functions add more at every one."
nodes:
  - { id: plan, label: Strategy, kind: human }
  - { id: dd, label: Due diligence, kind: gate }
  - { id: con, label: Contract, kind: data }
  - { id: reg, label: Register, kind: data }
  - { id: mon, label: Monitor, kind: tool }
  - { id: exit, label: Exit plan, kind: end }
edges:
  - { from: plan, to: dd }
  - { from: dd, to: con }
  - { from: con, to: reg }
  - { from: reg, to: mon }
  - { from: mon, to: exit }
  - { from: mon, to: dd, label: review }
```

- Strategy. The entity adopts a strategy on ICT third-party risk, approved and reviewed by the management body.
- Before contracting, it assesses whether the service supports a critical or important function, checks the provider through due diligence, identifies conflicts of interest and assesses concentration risk.
- The contract must contain the key provisions DORA lists.
- Every contractual arrangement for ICT services goes into the register of information, which supervisors can request and which is reported using standard templates.
- The entity monitors the provider's performance and risk.
- For critical or important functions, it has a documented, tested exit strategy.

## What the contract must say

For every ICT service contract, DORA requires among other things: a clear description of the services; where data are processed and stored; provisions on the availability, authenticity, integrity and confidentiality of data; access to and return of data on insolvency or termination; service level descriptions; the provider's assistance in ICT incidents at no or pre-agreed cost; cooperation with supervisors; and termination rights.

For services supporting a critical or important function, the contract must add: full service levels with precise quantitative targets; notice and reporting obligations on developments that could affect the service; business contingency plans and their testing; participation in the entity's threat-led penetration testing; unrestricted rights of access, inspection and audit for the entity and its supervisors; and exit strategies with an adequate transition period.

## The AI-specific clauses

Standard model API terms rarely meet that list as written. A bank should negotiate, at least for critical uses:

| Topic | Clause to seek |
|---|---|
| Model versions | Advance notice of version changes and deprecations; pinned versions for a stated period |
| Data use | No training on the bank's inputs or outputs without agreement; retention limits for prompts |
| Data location | Processing regions stated, including for subprocessors and inference |
| Incidents | Prompt notice of outages, security incidents and model quality issues affecting the bank |
| Audit | Access, inspection and audit rights, possibly through pooled audits or certifications |
| Subcontracting | Visibility of the chain, such as the cloud provider behind the model provider |
| Exit | Export of fine-tuned weights, prompts, evaluation sets and data; a transition period |

## Concentration risk

If a bank routes its credit assistant, its fraud triage and its customer service through one model provider, a single outage or deprecation hits three functions at once. DORA requires assessing that concentration before contracting. The same applies across the sector: the European Supervisory Authorities designated a first list of critical ICT third-party providers on 18 November 2025, spanning services from core infrastructure to business and data services. Designated providers are overseen directly by a lead overseer, but that oversight does not lift any responsibility from the banks that use them.

Practical mitigations include abstracting model calls behind an internal interface, keeping a tested second provider or an open-weights model for critical paths, and holding evaluation sets that let the bank qualify a replacement quickly.

## The exit strategy

An exit plan for an AI service is more than a data export. The bank needs to know which model or process would replace the service, how long it takes to evaluate and approve that replacement, and what happens to the function meanwhile. For a credit model, the replacement may need a new conformity assessment under the AI Act if the bank is the provider. Test the plan, at least on paper, before it is needed.

## Summary

- The financial entity stays fully responsible when it uses AI vendors.
- Assess, contract, register, monitor and plan exit for every ICT service, with more for critical functions.
- Critical-function contracts need quantitative service levels, audit rights, contingency testing, TLPT participation and exit terms.
- AI contracts should add version notice, data-use limits, location, incident notice and exportable artefacts.
- Concentration on one model provider is a DORA risk; mitigate it with abstraction, a second provider and ready evaluation sets.
