A rule matters as much as its enforcement. The AI Act splits enforcement between national market surveillance authorities, which police AI systems, and the Commission's AI Office, which polices general-purpose models. For banks and insurers, the Act points to a familiar face: the financial supervisor. This lesson covers who enforces, the fine tiers, and the rights that let individuals trigger enforcement.

## Who enforces what

```visual
type: flow
caption: "Systems go to national authorities; models go to the AI Office."
nodes:
  - { id: sys, label: AI system, kind: tool }
  - { id: fin, label: "Bank's use?", kind: gate }
  - { id: fsa, label: Fin supervisor, kind: human }
  - { id: msa, label: National MSA, kind: human }
  - { id: gpai, label: GPAI model, kind: llm }
  - { id: off, label: AI Office, kind: human }
edges:
  - { from: sys, to: fin }
  - { from: fin, to: fsa, label: yes }
  - { from: fin, to: msa, label: no }
  - { from: gpai, to: off }
```

- National market surveillance authorities supervise AI systems: they can request documentation, test systems, order corrective action and withdraw systems from the market.
- For high-risk systems placed on the market, put into service or used by financial institutions regulated under EU financial services law, Article 74(6) makes the market surveillance authority the national authority responsible for the financial supervision of those institutions, where the system is used in direct connection with financial services. A member state may designate another authority, provided coordination is ensured.
- The AI Office in the Commission supervises general-purpose model providers and imposes their fines.

For a Danish bank, that means AI Act questions about its credit scoring can come through the same supervisory relationship that already covers its models, governance and outsourcing.

## The fine tiers

Article 99 sets three tiers for operators, each capped at a fixed amount or a share of total worldwide annual turnover for the preceding financial year, whichever is higher:

| Breach | Fixed cap | Turnover cap |
|---|---|---|
| Prohibited practices under Article 5 | EUR 35 million | 7% |
| Most other duties: providers, deployers, importers, distributors, transparency | EUR 15 million | 3% |
| Incorrect, incomplete or misleading information to authorities | EUR 7.5 million | 1% |

For small and medium-sized enterprises, including start-ups, the lower of the two amounts applies instead of the higher. The Omnibus extended the lower-of rule to small mid-cap companies for the second and third tiers, but not for prohibited practices. General-purpose model providers face fines from the Commission under Article 101 of up to 3% or EUR 15 million, whichever is higher.

These are caps, not tariffs. Authorities weigh the nature, gravity and duration of the breach, the number of people affected, cooperation, and whether the company took steps to mitigate harm. A deployer that followed the instructions for use, kept logs and reported promptly is in a different position from one that ignored a known risk.

## The rights that trigger enforcement

Individuals do not need to wait for an inspection.

- Any person with grounds to believe the Act has been infringed can lodge a complaint with a market surveillance authority.
- A person affected by a decision taken by a deployer on the basis of the output of a high-risk Annex III system, which produces legal effects or similarly significantly affects them, has a right to a clear and meaningful explanation of the role of the system in the decision and the main elements of the decision taken.

The right to explanation sits next to GDPR rights on automated decisions. A rejected loan applicant can use both, and a bank's complaint handling must be ready to answer under each.

## How enforcement usually starts

Enforcement under product-safety rules rarely starts with a fine. It starts with a request: for the technical documentation, the fundamental rights impact assessment, the logs, or the record of how an exit from the high-risk tier was justified. The organisations that come through well are the ones that can produce those records within days. That makes documentation the real compliance product, and the fine table a measure of what missing it can cost.

## Summary

- National market surveillance authorities enforce for AI systems; the AI Office enforces for general-purpose models.
- For financial institutions, the financial supervisor is the market surveillance authority by default.
- Fine caps: EUR 35 million or 7% for prohibited practices, EUR 15 million or 3% for most duties, EUR 7.5 million or 1% for misleading information; the higher applies, the lower for SMEs.
- Individuals can complain, and have a right to an explanation of high-risk decisions about them.
- Enforcement starts with requests for records, so documentation is the core of compliance.
