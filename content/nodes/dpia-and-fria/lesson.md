A bank that deploys a credit scoring model faces two impact assessments: a data protection impact assessment under GDPR Article 35, and a fundamental rights impact assessment under AI Act Article 27. The AI Act says the second complements the first where they overlap. Run separately, they produce two documents that disagree; run together, they produce one analysis that answers both regulators. This lesson shows how.

## When each is required

A DPIA is required before processing likely to result in a high risk to people's rights and freedoms, especially with new technologies. Article 35(3) names three cases where it is always required, and the first fits most AI decisioning:

1. A systematic and extensive evaluation of personal aspects based on automated processing, including profiling, on which decisions with legal or similarly significant effects are based.
2. Large-scale processing of special category data, such as health data.
3. Systematic monitoring of a publicly accessible area on a large scale.

National authorities, including the Danish Datatilsynet, publish lists of further processing that needs a DPIA. Failing to do one when required falls in the GDPR's lower fine tier: up to EUR 10 million or 2% of worldwide annual turnover, whichever is higher.

A fundamental rights impact assessment is required before first use of a high-risk system by public bodies, private entities providing public services, and deployers of credit scoring and life and health insurance pricing systems. For a bank's credit model, both are required.

## What each must contain

| DPIA, GDPR Article 35(7) | FRIA, AI Act Article 27(1) |
|---|---|
| Systematic description of the processing and its purposes | How the deployer's processes use the system, and for what |
| Necessity and proportionality | Period and frequency of use |
| Risks to rights and freedoms of data subjects | Categories of people affected, and specific risks of harm to them |
| Measures to address the risks | Human oversight, and measures when risks materialise, including complaints |

The overlap is large. The FRIA's lens is wider, covering all fundamental rights, such as non-discrimination and access to services, while the DPIA centres on data protection. The DPIA asks harder questions about necessity and lawful basis.

## One process, two outputs

```visual
type: flow
caption: "Shared analysis in the middle; each regulator gets the output it asks for."
nodes:
  - { id: desc, label: Describe use, kind: data }
  - { id: who, label: Who is affected, kind: human }
  - { id: risk, label: Risks of harm, kind: gate }
  - { id: meas, label: Measures, kind: tool }
  - { id: dpia, label: DPIA, kind: end }
  - { id: fria, label: FRIA notice, kind: end }
edges:
  - { from: desc, to: who }
  - { from: who, to: risk }
  - { from: risk, to: meas }
  - { from: meas, to: risk, label: residual }
  - { from: meas, to: dpia }
  - { from: meas, to: fria }
```

1. Describe the use once: the lending process, the model's role, inputs, outputs, how often it runs and for how long.
2. Identify who is affected: applicants, and groups such as young applicants, self-employed people or those with thin credit files.
3. Assess risks in both lenses: data protection risks such as excessive data or opaque logic, and wider rights risks such as discriminatory outcomes or wrongful exclusion from credit. Use the provider's instructions for use and test results.
4. Decide measures: minimisation, explanations, human oversight design, monitoring of outcomes by group, and a complaint route.
5. Re-assess residual risk after the measures.
6. Produce both outputs: the DPIA kept on file, and the FRIA results notified to the market surveillance authority using the AI Office template.

## When residual risk stays high

If the DPIA shows a high risk that the controller cannot mitigate, Article 36 requires prior consultation with the data protection authority before processing starts. The authority gives written advice within eight weeks, extendable by six weeks for complex processing. A project plan that ignores this can lose a quarter.

## Keeping them alive

Neither assessment is one-off. The DPIA must be reviewed when the risk changes, and the FRIA updated when any of its elements change, such as a new customer group, a new channel or retraining that shifts outcomes. Tie both to the model change process, so a material model change triggers a review of the assessment, not only a new validation report.

## Summary

- Credit scoring and life and health insurance pricing typically need both a DPIA and a FRIA.
- The DPIA is mandatory for systematic, extensive automated evaluation with significant effects.
- The FRIA complements the DPIA; run one process with shared analysis and two outputs.
- High residual risk triggers prior consultation, with advice within eight weeks plus up to six more.
- Tie both assessments to the model change process so they stay current.
