"A person reviews every output" appears in almost every AI proposal. It is only a control if the person has the time, the skill and the power to disagree. Oversight is a staffing decision, and the AI lead owns it.

## The AI Act names four conditions

For high-risk systems, Article 26(2) requires deployers to assign human oversight to people who have the necessary competence, training and authority, and the necessary support. For Annex III systems such as credit scoring this applies from 2 December 2027. The same four conditions are the right test for any system whose output a person is meant to check.

## Time: count the review hours

Review hours a year = cases × minutes per review / 60. Divide by productive hours per person a year to get the people needed. Example: 50,000 cases × 3 minutes = 2,500 hours; at about 1,500 productive hours a year, that is 1.7 people. A plan that adds this review to an existing full workload without removing anything has not staffed it.

## Authority: the right to overrule and to stop

Article 14 requires high-risk systems to be designed so that the overseer can decide not to use the output, override or reverse it, and interrupt the system through a stop button or similar. Design alone is not enough: the overseer needs the standing to use it. If overriding the model needs a manager's sign-off, or overrides count against the reviewer's targets, the authority exists on paper only.

## Support: tools, guidance and a way to escalate

Reviewers need to see why the model answered as it did (sources, scores), written guidance on what to check, and a quick route to report a pattern of errors. Article 26(5) requires deployers to monitor high-risk systems and, where one presents a risk, inform the provider and the market surveillance authority and suspend its use, and to report serious incidents. That monitoring runs through the reviewers.

## Check the oversight is happening

Track override rates and review times. An override rate near 0% with reviews of a few seconds suggests rubber-stamping. Plant known errors now and then and measure the catch rate. Article 26(6) requires deployers to keep the system's logs for at least 6 months, which also makes this checking possible.

```visual
type: flow
caption: "Oversight is real only when all four conditions hold."
nodes:
  - { id: comp, label: Competence and training, kind: human }
  - { id: time, label: Time budgeted, kind: data }
  - { id: auth, label: Authority to override, kind: gate }
  - { id: sup, label: Support and escalation, kind: tool }
  - { id: real, label: Real oversight, kind: end }
edges:
  - { from: comp, to: real }
  - { from: time, to: real }
  - { from: auth, to: real }
  - { from: sup, to: real }
```
