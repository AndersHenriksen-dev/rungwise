A company cannot manage AI it does not know about. Governance at company scale rests on two things: a register of every AI use, and an approval process whose effort matches the risk. Done well, it speeds up low-risk work and focuses review on the few uses that need it. Done badly, it becomes a committee that every idea waits for.

## The AI register

The register lists every AI system the company builds, buys or uses, with enough detail to answer a supervisor's questions:

- What it does, for which process, and who the business owner and technical owner are.
- The company's role under the AI Act for it: provider or deployer.
- Its risk tier: prohibited, high-risk, transparency duties, or minimal.
- The data it uses, including any personal data, and the models and vendors behind it.
- Its status: idea, pilot, production or retired, and the date of its last review.

The register is how a company shows that none of its uses falls under an Article 5 ban, targets Article 4 literacy at the right people, and finds which systems carry high-risk duties. Vendor tools with AI features belong in it too: buying a system does not remove deployer duties.

## Tiered approval

```visual
type: flow
caption: "Triage sends each use case down the lightest path its risk allows."
nodes:
  - { id: in, label: New use case, kind: data }
  - { id: tri, label: Triage questions, kind: gate }
  - { id: low, label: Register and go, kind: end }
  - { id: std, label: Standard review, kind: human }
  - { id: high, label: Full review board, kind: human }
edges:
  - { from: in, to: tri }
  - { from: tri, to: low, label: low }
  - { from: tri, to: std, label: medium }
  - { from: tri, to: high, label: high }
```

A short set of triage questions sorts each use case. Does it touch personal data? Does it make or shape decisions about people? Is it customer-facing? Could it fall under Annex III of the AI Act, such as credit scoring of natural persons, other than fraud detection? Does it act on systems without a person approving?

- Low risk, such as drafting internal text with an approved assistant: register it and go, under standing rules.
- Medium risk, such as a customer-facing assistant: a standard review by the hub covering security, privacy and evaluation.
- High risk, such as anything near Annex III or automated decisions about people: a full review with legal, compliance, risk and the data protection officer, including a DPIA and, where required, a FRIA.

Most use cases should land in the low tier. If most land in the top tier, the triage questions are too broad.

## Standing rules

Low-risk use works without review because standing rules cover it: which assistants are approved, what data may be pasted into them, that outputs are checked by the person who uses them, and that customer-facing text produced with AI is reviewed. Rules written once replace hundreds of individual approvals.

## Reviews do not end at launch

Each entry has a review date, set by its tier: high-risk systems more often, minimal-risk ones rarely. A change of model, of data or of purpose triggers a new triage, because it can move a system to another tier. Retired systems stay in the register with their retirement date, since logs and documentation duties can outlast the system.

## Linking to frameworks

NIST's AI Risk Management Framework puts policies, roles, inventories and oversight under its Govern function, and is voluntary. The AI Act is not voluntary: its duties attach to systems by role and tier, so the register's role and tier fields are what connect a company's governance to its legal duties.

## Summary

- Keep a register of every AI use, bought or built, with owners, role, tier, data and status.
- Triage each use case and send it down the lightest path its risk allows.
- Standing rules let low-risk use go ahead without individual approval.
- Re-triage on a change of model, data or purpose, and review on a schedule set by tier.
- The register is the base for showing no bans, targeting literacy and finding high-risk duties.
