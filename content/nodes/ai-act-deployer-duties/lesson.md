Most banks and insurers will be deployers far more often than providers. They buy a vendor's credit model, a hiring tool or an underwriting system and use it under their own authority. Article 26 sets what a deployer of a high-risk system must do, and Article 27 adds a fundamental rights impact assessment for some deployers, including those using credit scoring and life and health insurance pricing. Both apply with the high-risk regime, from 2 December 2027 for Annex III systems.

## The deployer's duties

```visual
type: flow
caption: "The deployer's loop: use as instructed, watch it, keep the evidence, tell people."
nodes:
  - { id: fria, label: Assess rights, kind: human }
  - { id: use, label: Use as told, kind: tool }
  - { id: over, label: Human oversight, kind: human }
  - { id: mon, label: Monitor, kind: gate }
  - { id: logs, label: Keep logs, kind: data }
  - { id: stop, label: "Suspend, report", kind: end }
edges:
  - { from: fria, to: use }
  - { from: use, to: over }
  - { from: over, to: mon }
  - { from: mon, to: logs, label: ok }
  - { from: logs, to: use }
  - { from: mon, to: stop, label: risk }
```

Article 26 requires the deployer to:

1. Use the system in line with the provider's instructions for use, with appropriate technical and organisational measures.
2. Assign human oversight to people with the necessary competence, training and authority, and give them support.
3. Where it controls the input data, ensure the data are relevant and sufficiently representative for the intended purpose.
4. Monitor the system's operation. If it may present a risk, inform the provider and the market surveillance authority without undue delay and suspend use. For a serious incident, inform the provider first, then the others.
5. Keep the automatically generated logs under its control for a period suited to the purpose, of at least six months, unless other law says otherwise.
6. As an employer, inform workers' representatives and the affected workers before putting a high-risk system into use at work.
7. Use the provider's information to carry out a GDPR data protection impact assessment where one is needed.
8. For Annex III systems that make or assist decisions about people, inform those people that they are subject to the system.
9. Cooperate with the authorities.

Two duties are adjusted for financial institutions. The monitoring duty is deemed fulfilled by complying with the internal governance rules of EU financial services law, and logs are kept as part of the documentation those rules already require. That is a recognition of existing governance, not an exemption: the monitoring and the logs still have to exist.

## Oversight people can actually exercise

The oversight duty is where deployments fail in practice. An officer who approves 400 model decisions a day, with no view of why the model decided and no time to disagree, is a rubber stamp. Good oversight design gives the reviewer the score's main drivers and known limits, a manageable queue, the authority to override without justifying it upward each time, and a measure of how often overrides happen. An override rate near zero is a warning sign of automation bias, not proof of a perfect model.

## The fundamental rights impact assessment

Article 27 requires a fundamental rights impact assessment before first use of a high-risk system from bodies governed by public law, private entities providing public services, and deployers of Annex III point 5(b) credit scoring and point 5(c) life and health insurance pricing systems. A Danish bank using a credit scoring model is therefore in scope, whether it built the model or bought it.

The assessment describes:

- How the deployer's processes will use the system, in line with its intended purpose.
- The period and frequency of use.
- The categories of people and groups likely to be affected.
- The specific risks of harm to them, using the provider's information.
- How human oversight is implemented.
- What happens when risks materialise, including internal governance and complaint mechanisms.

It is done for first use and updated when any of those elements change. The deployer notifies the market surveillance authority of the results, using a template from the AI Office. Where a GDPR data protection impact assessment already covers some of this, the fundamental rights assessment complements it rather than repeating it. The GDPR section of this area shows how to run the two together.

## Telling people

The duty to inform affected people is short in the text and large in practice. A loan applicant must be told that a high-risk AI system is being used in the decision about them. Together with GDPR rights on automated decisions and the AI Act's right to an explanation for decisions based on high-risk systems, this means the customer journey, the rejection letter and the complaints process all need AI-aware wording.

## Summary

- Deployers use high-risk systems as instructed, assign competent human oversight, check their input data, monitor, keep logs for at least six months, and inform workers and affected people.
- Financial institutions meet monitoring and logging through existing financial governance, which must still be real.
- Oversight must be exercisable: drivers, time, authority and a watched override rate.
- Credit scoring and life and health insurance pricing deployers must run a fundamental rights impact assessment before first use and notify the authority.
- The assessment complements a GDPR impact assessment rather than duplicating it.
