The Digital Operational Resilience Act, Regulation (EU) 2022/2554, has applied since 17 January 2025. It is not an AI law, but every AI system a bank or insurer runs is an ICT system, and every AI vendor is an ICT third-party provider. For AI in finance, DORA governs how the systems are run, secured, tested and bought, while the AI Act and GDPR govern what they decide and with which data.

## Who is covered

DORA applies to about twenty types of financial entity, including credit institutions, payment and e-money institutions, investment firms, crypto-asset service providers, insurers and reinsurers, and fund managers. It applies proportionately: smaller and less complex entities can use a simplified ICT risk management framework. It also reaches ICT third-party service providers indirectly, through the contracts financial entities must sign with them, and directly for the providers designated as critical.

## Six areas of duty

```visual
type: flow
caption: "An AI system touches every area once it supports an important function."
nodes:
  - { id: gov, label: Governance, kind: human }
  - { id: risk, label: ICT risk mgmt, kind: tool }
  - { id: inc, label: Incidents, kind: gate }
  - { id: test, label: Testing, kind: tool }
  - { id: tp, label: Third parties, kind: data }
  - { id: share, label: Info sharing, kind: end }
edges:
  - { from: gov, to: risk }
  - { from: risk, to: inc }
  - { from: risk, to: test }
  - { from: risk, to: tp }
  - { from: inc, to: share }
```

ESMA groups DORA into ICT risk management, ICT third-party risk management, digital operational resilience testing, incident management and reporting, information sharing on cyber threats, and oversight of critical ICT third-party providers. This lesson covers the first; the next three lessons cover incidents, third parties and testing.

## The ICT risk management framework

Every in-scope entity needs a sound, comprehensive and well-documented ICT risk management framework. Its core elements:

- The management body defines, approves, oversees and is accountable for the framework, and bears ultimate responsibility for managing ICT risk. Board members must keep sufficient knowledge and skills to understand ICT risk.
- Identification: classify all ICT-supported business functions, information assets and ICT assets, and map their dependencies, especially those supporting critical or important functions.
- Protection and prevention: security policies, access controls and change management.
- Detection: mechanisms to detect anomalous activity promptly.
- Response and recovery: a business continuity policy, response and recovery plans, backups and restoration.
- Learning: post-incident reviews and training.

The framework is reviewed at least once a year, and after major ICT incidents.

## What this means for AI systems

AI systems raise ICT risks that a framework built for databases and payment engines may not map well.

| DORA element | AI-specific question |
|---|---|
| Asset inventory | Are models, prompts, vector indexes and the model APIs they call recorded as ICT assets with owners? |
| Dependency mapping | Which critical functions depend on a model endpoint run by a vendor? |
| Change management | Is a model update, a prompt change or a vendor model version change treated as a change, with testing and approval? |
| Detection | Do monitors catch silent failures, such as drifting output quality, not only outages? |
| Continuity | What happens to the function when the model API is down: fallback model, rules, manual process? |
| Access control | Can an agent with tool access reach systems or data beyond its role? |

The point that catches teams out is change management. A vendor that silently updates the model behind an API has changed an ICT asset supporting your function. The framework should require pinned model versions where the vendor offers them, and a test and approval step before moving to a new one.

## Critical or important functions

Many DORA duties tighten for ICT that supports a critical or important function: one whose disruption would materially impair the entity's financial performance, the soundness or continuity of its services, or its compliance. A credit decisioning engine, a fraud screen on payments or a customer service channel handling a large share of contacts can all qualify. Once an AI system sits inside such a function, it brings the third-party, testing and continuity duties with it.

## Summary

- DORA has applied since 17 January 2025 to banks, insurers, investment firms and most other financial entities.
- Every AI system is an ICT asset and every AI vendor an ICT third-party provider.
- The management body owns ICT risk; the framework is reviewed at least yearly.
- AI adds questions on inventories, dependencies, change management of models and prompts, silent failures and fallbacks.
- AI inside a critical or important function inherits the stricter third-party, testing and continuity duties.
