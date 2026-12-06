When an AI system fails in a bank, two clocks can start: DORA's for major ICT-related incidents, and, for high-risk systems, the AI Act's for serious incidents. This lesson covers DORA's, which applies to every in-scope financial entity whatever the AI system's tier. The classification criteria and time limits come from DORA and its technical standards, including Delegated Regulation (EU) 2025/301 on report content and timing.

## Is it major?

```visual
type: flow
direction: down
caption: "Classify first; the reporting clock runs from the moment it is classified major."
nodes:
  - { id: inc, label: ICT incident, kind: data }
  - { id: crit, label: "Critical?", kind: gate }
  - { id: mal, label: "Malicious?", kind: gate }
  - { id: two, label: "2 thresholds?", kind: gate }
  - { id: maj, label: Major, kind: end }
  - { id: log, label: Log only, kind: end }
edges:
  - { from: inc, to: crit }
  - { from: crit, to: mal, label: yes }
  - { from: crit, to: log, label: no }
  - { from: mal, to: maj, label: data loss }
  - { from: mal, to: two, label: no }
  - { from: two, to: maj, label: yes }
  - { from: two, to: log, label: no }
```

The classification works in two stages:

1. Basic condition: the incident affects critical services. That covers ICT services supporting critical or important functions, financial services that need authorisation, registration or supervision, or a successful, malicious and unauthorised access to network and information systems.
2. Major if either a malicious unauthorised access may result in data losses, or at least two materiality thresholds are met across: clients, counterparties or transactions affected; reputational impact; duration and service downtime; geographical spread; data losses affecting availability, authenticity, integrity or confidentiality; and economic impact.

Recurring incidents that are not major alone can be major together, when they share the same root cause and occur at least twice within six months.

All ICT incidents must be logged and handled under the entity's incident process, major or not.

## The reporting clock

| Report | Deadline |
|---|---|
| Initial notification | Within 4 hours of classifying the incident as major, and no later than 24 hours after becoming aware of it |
| Intermediate report | Within 72 hours of the initial notification, with updates when the status changes |
| Final report | Within one month of the latest intermediate report |

Some entities may move a deadline that falls on a weekend or public holiday to noon on the next working day. Financial entities may also report significant cyber threats voluntarily.

## Applying it to AI failures

AI fails differently from classic ICT, and the criteria were written with outages and breaches in mind. Some examples:

| AI failure | Likely classification |
|---|---|
| Vendor model API down for 6 hours; the credit decisioning engine stops | Critical service affected; duration and clients affected may both cross thresholds, so likely major |
| Prompt injection lets an outsider make the support agent reveal other customers' data | Malicious unauthorised access with data loss: major |
| A model update makes the fraud screen miss a new pattern for two days | Critical service; economic impact and transactions affected may cross thresholds |
| A drafting assistant for internal memos returns poor text | Not a critical service: log and fix |

Two features of AI incidents need care. First, silent failures: a model that gives wrong answers while staying up may not trip an outage alarm, so the "becoming aware" moment depends on quality monitoring. Second, root cause: a vendor's model change can cause recurring small incidents across functions, which together can become major.

## Two clocks for high-risk AI

For a high-risk system under the AI Act, a serious incident must also be reported to the market surveillance authority, within 15 days at the latest, or 2 days for widespread infringements. That duty sits with the provider. A bank that only deploys the system must immediately inform the provider first, and then the importer or distributor and the market surveillance authority. If it cannot reach the provider, the reporting duty applies to the bank itself. For banks, the market surveillance authority is usually the financial supervisor, and providers already subject to equivalent EU reporting duties report to the AI Act regime only incidents that infringe fundamental rights duties. In practice, one incident process should feed both, with a single classification step that asks both sets of questions.

## Summary

- DORA incidents are major when they affect critical services and either involve malicious access with data loss, or meet at least two materiality thresholds.
- Recurring incidents with the same root cause, twice in six months, can be major together.
- Report within 4 hours of classification and 24 hours of awareness, then at 72 hours, then within a month.
- AI failures include outages, injection attacks and silent quality drops; detection decides when the clock starts.
- High-risk AI systems may also need an AI Act serious-incident report; one process should serve both.
