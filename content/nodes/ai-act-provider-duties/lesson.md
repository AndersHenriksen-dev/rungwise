Most of the AI Act's weight sits on the providers of high-risk systems. From 2 December 2027 for Annex III systems, a provider must show that the system meets a set of requirements before it reaches the market, keep showing it while the system is in use, and report when it goes wrong. For a bank building its own credit model, the bank is that provider. Much of the work will look familiar to anyone who has built model risk management under financial supervision, and that overlap is the place to start.

## The requirements in Section 2

Articles 9 to 15 set what the system itself must meet.

| Article | Requirement | What it means in practice |
|---|---|---|
| 9 | Risk management system | A continuous process over the whole lifecycle: identify risks, estimate them, test, mitigate, review |
| 10 | Data and data governance | Training, validation and test data that are relevant, sufficiently representative and examined for bias |
| 11 | Technical documentation | The file in Annex IV, written before launch and kept current |
| 12 | Record-keeping | Automatic logging of events over the system's lifetime |
| 13 | Transparency to deployers | Instructions for use that let deployers understand and use the output correctly |
| 14 | Human oversight | Designed so people can understand, monitor, override and stop it |
| 15 | Accuracy, robustness, cybersecurity | Declared accuracy levels, resilience to errors and attacks |

## The provider's obligations

Article 16 turns the requirements into a checklist. The provider must ensure the system meets Section 2, put its name and contact address on it, run a quality management system under Article 17, keep the documentation under Article 18 and the logs under its control under Article 19, complete the conformity assessment before launch, draw up an EU declaration of conformity, affix the CE marking, register the system, take corrective action when needed, show conformity on a reasoned request, and meet accessibility rules.

```visual
type: flow
caption: "Conformity is shown before launch and kept up after it."
nodes:
  - { id: build, label: Build and test, kind: tool }
  - { id: file, label: Tech file, kind: data }
  - { id: ca, label: "Conforms?", kind: gate }
  - { id: ce, label: Declare and CE, kind: human }
  - { id: reg, label: Register, kind: data }
  - { id: mon, label: Monitor, kind: tool }
edges:
  - { from: build, to: file }
  - { from: file, to: ca }
  - { from: ca, to: build, label: no }
  - { from: ca, to: ce, label: yes }
  - { from: ce, to: reg }
  - { from: reg, to: mon }
  - { from: mon, to: build, label: change }
```

## Conformity assessment

For Annex III points 2 to 8, which include credit, insurance and employment, the provider runs the conformity assessment itself, under the internal control procedure in Annex VI. No notified body is involved. Only biometric systems under point 1 may need a notified body. Internal control is not light: the provider must check its quality management system and technical documentation against every requirement, and sign a declaration it is liable for.

A substantial modification requires a new conformity assessment. Changes the provider fixed in advance and documented in the technical file, such as planned retraining of a continuously learning model within declared bounds, do not count as substantial modifications. That makes the initial file a design document: a credit model that is retrained monthly should declare how, within which limits, and with which checks.

## After launch

- Post-market monitoring. The provider collects and analyses data on the system's performance in use, under a documented plan.
- Serious incidents. Under Article 73, the provider reports a serious incident immediately once it establishes a causal link or a reasonable likelihood of one, and at the latest 15 days after becoming aware. Widespread infringements or serious disruption of critical infrastructure have a 2-day limit, and a death 10 days. Providers already under equivalent EU reporting rules report only incidents that infringe fundamental rights duties.
- Documentation is kept for 10 years after launch, and logs under the provider's control for a period that fits the purpose.

## Where banks already have most of this

Financial supervision already asks banks for model risk management: inventories, independent validation, documentation, monitoring and governance. The Act recognises this. For financial institutions, parts of the quality management system and logging duties can be met through the internal governance rules of EU financial services law. The gap is usually in three places:

- Data governance for bias, with documented examination of representativeness for the people affected.
- Human oversight designed into the system, not only into the process around it.
- Instructions for use written for the deployer, even when the deployer is another team in the same bank.

## Summary

- Articles 9 to 15 set the requirements: risk management, data governance, documentation, logging, transparency, human oversight, accuracy and security.
- Article 16 lists the provider's obligations, from the quality management system to CE marking and registration.
- Credit, insurance and employment systems use internal control, without a notified body.
- Substantial modifications need a new assessment, unless they were planned and documented in advance.
- Serious incidents are reported within 15 days at the latest, or 2 or 10 days in the worst cases.
