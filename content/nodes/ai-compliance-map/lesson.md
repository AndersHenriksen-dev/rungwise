Each earlier lesson took one law at a time. Real projects meet them all at once. This lesson walks one use case through the AI Act, the GDPR and DORA together, to show which rules bite, which authority asks, and which documents answer them. The case: a Danish bank buys a vendor's machine learning model to score consumer loan applicants, fine-tunes the decision thresholds within the vendor's documented settings, and puts it in front of its credit officers, who decide. The scores are also shown to applicants in the online journey through a chat assistant built on a general-purpose model.

## Step 1: classify under each law

```visual
type: flow
caption: "One use case, three laws; the answers feed one register entry."
nodes:
  - { id: uc, label: Use case, kind: data }
  - { id: act, label: AI Act, kind: gate }
  - { id: gdpr, label: GDPR, kind: gate }
  - { id: dora, label: DORA, kind: gate }
  - { id: reg, label: Register entry, kind: data }
  - { id: docs, label: Evidence pack, kind: end }
edges:
  - { from: uc, to: act }
  - { from: uc, to: gdpr }
  - { from: uc, to: dora }
  - { from: act, to: reg }
  - { from: gdpr, to: reg }
  - { from: dora, to: reg }
  - { from: reg, to: docs }
```

| Law | Question | Answer for this case |
|---|---|---|
| AI Act | Tier of the scoring model | High-risk, Annex III point 5(b), and it profiles |
| AI Act | Bank's role for the scoring model | Deployer, since it uses documented settings and does not retrain or rebrand |
| AI Act | Tier of the chat assistant | Transparency; the bank is its provider, having built it |
| GDPR | Article 22 | Probably outside, if officers' review is real; the SCHUFA reasoning means that must be shown |
| GDPR | DPIA | Required: systematic, extensive evaluation with significant effects |
| DORA | Critical or important function | Credit decisioning likely is; the vendor contract needs the full critical clauses |

## Step 2: list the duties and when they bind

| Duty | Source | Applies from |
|---|---|---|
| Screen for prohibited practices; AI literacy for officers and builders | AI Act Articles 4 and 5 | Already applies |
| Chat assistant says it is an AI | AI Act Article 50 | Already applies |
| Lawful basis, minimisation, explanations of the logic | GDPR | Already applies |
| DPIA before processing | GDPR Article 35 | Already applies |
| ICT risk, register entry, critical-function contract, testing, incident reporting | DORA | Already applies |
| Deployer duties: use per instructions, oversight, input data, logs, informing applicants | AI Act Article 26 | 2 December 2027 |
| Fundamental rights impact assessment, notified to the authority | AI Act Article 27 | 2 December 2027 |
| Right to explanation of the system's role | AI Act Article 86 | In practice 2 December 2027, with the Annex III high-risk rules |

The table makes a point that slides often miss: most of the work already applies today through the GDPR and DORA. The AI Act high-risk duties arrive later, but the evidence they need overlaps with what the bank should already have.

## Step 3: who asks

- Finanstilsynet, the Danish financial supervisor, for DORA. AI Act Article 74(6) designates the financial supervisor as market surveillance authority for high-risk systems used by financial institutions in direct connection with their services, though a member state may designate another authority with coordination. The Commission's list of AI Act market surveillance authorities names Digitaliseringsstyrelsen, the Agency for Digital Government, for Denmark, so the bank should check the national allocation for its credit AI.
- Datatilsynet, the Danish data protection authority, for the GDPR, including any prior consultation after the DPIA.
- Applicants themselves, through access requests, complaints and the rights to explanation under both the GDPR and the AI Act.

## Step 4: build one evidence pack

| Document | Serves |
|---|---|
| AI register entry with roles, tiers and owners | All three laws |
| Vendor's instructions for use and test results | AI Act deployer duties, FRIA, DPIA |
| Combined DPIA and FRIA | GDPR Article 35, AI Act Article 27 |
| Oversight design: officer training, queue sizes, override rate reports | AI Act Article 26, GDPR Article 22 position |
| Explanation design and sample letters | GDPR transparency, AI Act Articles 26 and 86 |
| Vendor contract and register of information entry | DORA third-party duties |
| Test results, failover drills, incident runbook | DORA testing and incident duties |

## Step 5: watch the triggers

The map is only true while the facts hold. Re-run it when the bank retrains or substantially modifies the model, which could make it the provider; when it changes the model's purpose; when the vendor changes model version; when the officers' review becomes thinner; or when the law changes, as the AI Act did in July 2026 and the GDPR may through the pending Digital Omnibus.

## Summary

- Classify each use case under the AI Act, GDPR and DORA separately, then combine the answers in one register entry.
- For a bought credit scoring model, the bank is a high-risk deployer, a GDPR controller needing a DPIA, and a DORA entity with a critical vendor.
- Most duties already apply through the GDPR, DORA and the early AI Act chapters; high-risk duties follow in December 2027.
- Expect questions from the financial supervisor, the data protection authority and applicants.
- One evidence pack serves all three laws, and changes to the model, its use, its vendor or the law trigger a re-run.
