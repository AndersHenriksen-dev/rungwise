Two EU laws turn AI security from good practice into a legal duty for a bank. The AI Act sets security requirements for high-risk AI systems and for the most capable general-purpose models. DORA sets the ICT risk rules that every in-scope financial entity already follows, and AI systems are ICT. The regulation area covers both laws in depth; this lesson connects them to the security risks of this area.

## AI Act Article 15: accuracy, robustness and cybersecurity

Article 15 requires high-risk AI systems to reach an appropriate level of accuracy, robustness and cybersecurity, and to keep it throughout their life. It applies with the high-risk regime, from 2 December 2027 for Annex III systems such as credit scoring. Three points matter most:

- **Declared accuracy.** The accuracy levels and metrics go into the instructions for use, so deployers know what to expect.
- **Robustness.** The system should be resilient to errors, faults and inconsistencies, for example through backup or fail-safe plans. Systems that keep learning after deployment must reduce the risk of biased feedback loops.
- **Cybersecurity.** The system must resist attempts by unauthorised parties to change its use, outputs or performance by exploiting vulnerabilities.

Article 15 then names the AI-specific attacks the technical measures must prevent, detect, respond to, resolve and control. They map roughly to the OWASP list:

| Article 15 names | OWASP risk |
|---|---|
| Data poisoning (training data) | Data and model poisoning |
| Model poisoning (pre-trained components) | Supply chain; data and model poisoning |
| Adversarial examples or model evasion | Prompt injection; jailbreaks |
| Confidentiality attacks | Sensitive information disclosure; hidden context exposure |
| Model flaws | Misinformation; improper output handling |

For general-purpose models with systemic risk, Article 55 adds documented adversarial testing and adequate cybersecurity for the model and its infrastructure. That duty sits with the model provider, not the bank using it.

## DORA: AI inside the ICT risk framework

DORA does not mention AI by name, and it does not need to. An AI system supporting a critical or important function is ICT, so:

- It goes in the ICT asset inventory, with its models, data sources and dependencies.
- Its risks are identified and controlled under the ICT risk management framework.
- It is covered by the resilience testing programme, which tests ICT supporting critical or important functions at least once a year, and where AI-specific tests such as prompt injection red-teaming belong.
- A hosted model provider is an ICT third-party provider, with contract terms, exit plans and register entries.
- An AI security incident can be a major ICT-related incident with reporting deadlines.

```visual
type: flow
caption: "One set of AI security controls can serve both laws."
nodes:
  - { id: ctrl, label: AI security controls, kind: tool }
  - { id: act, label: AI Act Art 15, kind: gate }
  - { id: dora, label: DORA ICT risk, kind: gate }
  - { id: ev, label: Evidence for supervisor, kind: end }
edges:
  - { from: ctrl, to: act }
  - { from: ctrl, to: dora }
  - { from: act, to: ev }
  - { from: dora, to: ev }
```

## Practical consequence

Build one control set and map it to both laws, rather than running two projects. The threat model, red-team results, inventory and incident process from this area are the evidence a supervisor will ask for under either one.

## Summary

- AI Act Article 15: high-risk systems need appropriate accuracy, robustness and cybersecurity for their whole life; Annex III systems from 2 December 2027.
- Article 15 names data poisoning, model poisoning, adversarial examples, confidentiality attacks and model flaws, close to the OWASP list.
- Article 55 puts adversarial testing and cybersecurity duties on providers of systemic-risk general-purpose models.
- DORA treats AI as ICT: inventory, risk framework, resilience testing, third-party rules, incident reporting.
- Build one control set and map it to both laws.
