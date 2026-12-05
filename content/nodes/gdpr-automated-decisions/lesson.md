Article 22 of the GDPR is the rule most directly aimed at AI in finance. It gives people the right not to be subject to a decision based solely on automated processing, including profiling, which produces legal effects concerning them or similarly significantly affects them. Two judgments of the EU Court of Justice have sharpened it: SCHUFA in December 2023 on what counts as a decision, and Dun & Bradstreet Austria in February 2025 on what an explanation must contain.

## When Article 22 applies

```visual
type: flow
direction: down
caption: "All three conditions must hold; then an exception and safeguards are needed."
nodes:
  - { id: d, label: Decision, kind: data }
  - { id: auto, label: "Only automated?", kind: gate }
  - { id: eff, label: "Major effect?", kind: gate }
  - { id: exc, label: "Exception?", kind: gate }
  - { id: safe, label: Safeguards, kind: human }
  - { id: no, label: Not allowed, kind: end }
  - { id: out, label: Outside 22, kind: end }
edges:
  - { from: d, to: auto }
  - { from: auto, to: eff, label: yes }
  - { from: auto, to: out, label: no }
  - { from: eff, to: exc, label: yes }
  - { from: eff, to: out, label: no }
  - { from: exc, to: safe, label: yes }
  - { from: exc, to: no, label: no }
```

- Solely automated: no meaningful human involvement. A person who rubber-stamps the output does not change that; a person with the authority, competence and information to change the outcome does.
- Legal or similarly significant effects: refusing credit, setting its price, or rejecting an insurance application all qualify.

Such decisions are allowed only where necessary for entering into or performing a contract, authorised by EU or member state law with safeguards, or based on explicit consent. In the contract and consent cases, the controller must offer at least the right to obtain human intervention, to express one's point of view and to contest the decision. Decisions based on special category data, such as health, need explicit consent or a substantial public interest under law, with safeguards.

## SCHUFA: a score can be the decision

SCHUFA, a German credit bureau, computed probability scores that banks then used to decide on loans. The bureau argued that it made no decision; the banks did. The Court held in Case C-634/21 that producing a probability value is itself an automated decision under Article 22 where a third party draws strongly on that value to establish, implement or end a contract with the person.

For AI, the lesson is that responsibility does not disappear by splitting the pipeline. A vendor scoring model whose output the bank follows almost every time may make the vendor's scoring the decision. The bank's "human review" must be real for the bank's process to sit outside Article 22, and the vendor may have Article 22 duties of its own.

## Dun & Bradstreet: what an explanation must contain

People subject to such decisions have a right to meaningful information about the logic involved, as well as the significance and the envisaged consequences, under Articles 13 to 15. In Case C-203/22, a mobile operator refused a customer a contract based on an automated credit assessment. The Court held that:

- The controller must describe the procedure and principles actually applied, so the person can understand which of their personal data were used and how, and can contest the decision.
- Handing over a complex algorithm does not meet the requirement; it is neither transparent nor intelligible.
- It may help to explain how far a change in the person's data would have changed the result, a counterfactual explanation.
- If the controller claims trade secrets or third-party data, it must give that information to the supervisory authority or court, which balances the interests. A blanket refusal on trade-secret grounds is not allowed.

## Adding the AI Act

For decisions based on high-risk Annex III systems, the AI Act adds its own right to a clear and meaningful explanation of the role of the system in the decision and the main elements of the decision taken. The deployer must also tell people that a high-risk system is used. The two regimes overlap but are not identical: the GDPR right covers solely automated decisions and the logic involved, while the AI Act right covers decisions based on a high-risk system's output even with a human in the loop.

## Designing a lending process that holds up

- Decide deliberately whether each decision is solely automated. If so, rely on contract or explicit consent, and build the safeguards in.
- If not, make the human review real: reviewers with authority, information and time, and a measured override rate.
- Build explanations from the start: the main factors behind each score, and how much each would need to change to flip the outcome.
- Agree with vendors how trade-secret claims will be handled, since the bank cannot refuse explanations on the vendor's behalf.

## Summary

- Article 22 limits decisions based solely on automated processing with legal or similarly significant effects.
- They need a contract, legal authorisation or explicit consent, plus human intervention, the right to be heard and to contest.
- SCHUFA: a score a lender draws strongly on can itself be the automated decision.
- Dun & Bradstreet: explanations must show the procedure and data used in an intelligible way; trade secrets go to the authority or court to balance.
- The AI Act adds a right to explanation for high-risk decisions, even with a human involved.
