Whether a system is high-risk decides whether the AI Act costs a team a few disclosure notices or a year of risk management, documentation and conformity work. Article 6 sets two routes into the tier and one narrow route out. Getting the classification right, and writing down why, is the most valuable single piece of AI Act work in a bank or insurer.

## Two routes in

1. Article 6(1), regulated products. A system is high-risk if it is a safety component of a product, or is itself a product, covered by the EU product laws in Annex I, and that product needs a third-party conformity assessment. Think medical devices, machinery, lifts and toys. The Omnibus clarified that systems used only for non-safety aspects, such as user assistance or convenience, are not safety components, unless their failure would endanger health and safety.
2. Article 6(2), listed uses. Systems referred to in Annex III are high-risk.

Annex III has eight areas: biometrics; critical infrastructure; education and vocational training; employment and workers' management; access to essential private and public services and benefits; law enforcement; migration, asylum and border control; and the administration of justice and democratic processes.

## The finance cases

Three Annex III points matter most for financial services.

- Point 5(b): systems intended to evaluate the creditworthiness of natural persons or establish their credit score, with the exception of systems used to detect financial fraud.
- Point 5(c): systems intended for risk assessment and pricing in relation to natural persons in the case of life and health insurance.
- Point 4: systems for recruiting or selecting people, and for decisions on promotion, termination, task allocation or monitoring at work. Every bank is also an employer.

Note what is not listed. Business lending to companies, motor and property insurance pricing, anti-money-laundering monitoring and fraud detection are not in Annex III. They can still raise GDPR and supervisory issues, but they are not high-risk under the Act on these points.

## One route out

```visual
type: flow
direction: down
caption: "Profiling closes the exit; any exit must be documented before launch."
nodes:
  - { id: listed, label: Annex III use, kind: data }
  - { id: prof, label: "Profiles people?", kind: gate }
  - { id: cond, label: "Narrow role?", kind: gate }
  - { id: high, label: High-risk, kind: end }
  - { id: doc, label: Document why, kind: human }
  - { id: out, label: Not high-risk, kind: end }
edges:
  - { from: listed, to: prof }
  - { from: prof, to: high, label: yes }
  - { from: prof, to: cond, label: no }
  - { from: cond, to: high, label: no }
  - { from: cond, to: doc, label: yes }
  - { from: doc, to: out }
```

Article 6(3) says an Annex III system is not high-risk if it does not pose a significant risk of harm to health, safety or fundamental rights, including by not materially influencing the outcome of decisions. That is the case where any one of these holds:

1. It performs a narrow procedural task.
2. It improves the result of a previously completed human activity.
3. It detects decision-making patterns or deviations from earlier patterns, and is not meant to replace or influence the completed human assessment without proper human review.
4. It performs a preparatory task to an assessment relevant to an Annex III use.

Then the exception to the exception: an Annex III system is always high-risk where it performs profiling of natural persons. Profiling, in the GDPR sense the Act uses, means automated processing that evaluates personal aspects, such as economic situation, reliability or behaviour. Most credit scoring is profiling by definition.

## Writing down the exit

Under Article 6(4), a provider that considers an Annex III system not high-risk must document that assessment before placing it on the market or putting it into service, comply with the registration duty in Article 49(2), and give the documentation to national authorities on request. The exit is not a quiet decision. It is a written, registered position that a supervisor can test.

## Worked cases

| System | Classification | Why |
|---|---|---|
| Model that scores consumer loan applicants | High-risk | Point 5(b), and it profiles |
| Tool that extracts payslip figures into a form for a credit officer | Possibly not high-risk | Narrow procedural or preparatory task, no profiling, if documented |
| Fraud model on card transactions | Not high-risk on point 5(b) | Fraud detection is carved out |
| Life insurance pricing model for individuals | High-risk | Point 5(c) |
| Motor insurance pricing model | Not on the list | Point 5(c) covers only life and health |
| CV ranking for hiring | High-risk | Point 4, and it profiles |
| Small-business loan scoring of companies | Not on the list | Point 5(b) covers natural persons |

The second row is where judgement lives. The extraction tool becomes high-risk the moment it also flags applicants as risky, because it then evaluates personal aspects.

## Summary

- Two routes in: safety components of Annex I products, and the uses listed in Annex III.
- For finance: creditworthiness of individuals, life and health insurance pricing, and employment uses.
- Fraud detection, company lending and non-life insurance pricing are not on the list.
- Article 6(3) offers an exit for narrow or preparatory roles, closed whenever the system profiles people.
- An exit must be documented before launch and registered.
