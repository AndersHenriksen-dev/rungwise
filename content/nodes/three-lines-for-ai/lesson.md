An AI team in a bank works inside a control structure that predates it. Knowing who does what in that structure turns risk, compliance and audit from late blockers into early advisers.

## DORA expects three lines or an equivalent

DORA Article 6(4) requires financial entities to keep the functions that manage ICT risk, the control functions and internal audit appropriately segregated and independent, following the three lines of defence model or an internal risk management and control model. Most banks use the Institute of Internal Auditors' Three Lines Model, updated in 2020.

## The first line owns the risk, including the AI team

In the Three Lines Model, the first line leads the work that delivers products and services, including managing its risk. For an AI system that is the business owner and the AI team. The team owns the evaluation, the controls, the monitoring and the incident response. Risk does not move to compliance because compliance signed something.

## The second line advises and challenges

Second line roles, such as risk management, compliance, data protection and model risk, provide expertise, monitoring and challenge on risk management. The IIA states that second line roles are part of management and never fully independent from it, and that first and second line roles may be blended or separated. Involve them at the canvas stage, when their advice is cheap to follow, not at go-live.

## The third line must stay independent

Internal audit gives independent assurance and advice to the governing body. Its independence from management is critical, so it should not design your controls and then audit them; it declines assurance on work it has recently been responsible for. Ask audit for advice on what they will look for, then build evidence of it: test reports, logs, decisions and overrides.

## The governing body sets the appetite

The board sets direction and risk appetite and oversees internal audit. For AI, ask it for an explicit appetite, such as which decisions may be automated and which always need a person. Without one, every project argues it from scratch.

```visual
type: flow
caption: "Each line has its own job; the board sets the appetite."
nodes:
  - { id: gb, label: Governing body, kind: gate }
  - { id: l1, label: First line owns risk, kind: human }
  - { id: l2, label: Second line challenges, kind: tool }
  - { id: l3, label: Internal audit assures, kind: data }
  - { id: ok, label: Accountable system, kind: end }
edges:
  - { from: gb, to: l1 }
  - { from: l2, to: l1, label: advice }
  - { from: l3, to: gb, label: assurance }
  - { from: l1, to: ok }
```
