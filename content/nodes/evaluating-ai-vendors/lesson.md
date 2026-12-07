Buying an AI product is different from buying normal software. A demo always looks good, because the vendor chose the examples. The product's quality on your documents, your customers and your language is unknown until you test it. And the vendor's model may change after you sign. Evaluating an AI vendor means testing the product on your own data, and checking how the vendor builds, tests and changes it.

## Why demos mislead

- The vendor picks inputs it knows work.
- Clean, English examples hide how it handles Danish, scans, handwriting or messy data.
- One run hides variation; the same input can give different results.
- The demo shows the happy path, not what happens when the model is unsure or wrong.

## Run a bake-off

A bake-off tests 2 or 3 shortlisted products on the same set of your own cases, under the same conditions.

1. **Build a test set** of 100 to 300 real cases, including hard and unusual ones, with the correct answer for each. Anonymise if needed.
2. **Agree the metrics up front:** accuracy on the fields or decisions that matter, time saved per case, error types, latency.
3. **Run every product on the same set,** ideally in your environment or a sandbox with your data rules.
4. **Score blind where you can,** so reviewers do not know which product produced which output.
5. **Look at the errors,** not only the score: which mistakes would hurt, and would a person catch them?

```visual
type: flow
caption: "Your cases, your metrics, the same conditions for every vendor."
nodes:
  - { id: set, label: Your test set, kind: data }
  - { id: a, label: Vendor A, kind: tool }
  - { id: b, label: Vendor B, kind: tool }
  - { id: score, label: Blind scoring, kind: human }
  - { id: errs, label: Error review, kind: gate }
edges:
  - { from: set, to: a }
  - { from: set, to: b }
  - { from: a, to: score }
  - { from: b, to: score }
  - { from: score, to: errs }
```

## Check how the vendor works

The product will change after you buy it. Ask how:

| Area | Questions |
|---|---|
| Models | Which models does the product use? Whose? How do you change them, and with what notice? |
| Evaluation | How do you test quality before a release? Can we see results, and can we rerun our set after changes? |
| Data | Is our data used to train anything? Where is it processed and stored, and for how long? |
| Security | Which certifications do you hold? How do you test for prompt injection and data leaks? |
| Governance | Do you run an AI management system, for example certified to ISO/IEC 42001? |
| Regulation | What is your role under the AI Act for this product, and which documents do you provide to deployers? |
| Incidents | How and how fast do you tell customers about outages, data incidents and quality problems? |

ISO/IEC 42001, published in 2023, is the international standard for an AI management system: how an organisation governs, develops and monitors AI. A certificate does not prove the product is good, but it shows the vendor has a process for managing AI risk.

## After you buy

Keep the test set. Rerun it when the vendor announces a model change, and on a schedule. It is your own early warning that quality has moved, and your evidence in a discussion with the vendor.

## Summary

- Demos use the vendor's best examples; test on your own cases.
- Run a bake-off: your test set, agreed metrics, same conditions, blind scoring, error review.
- Ask how the vendor changes models, tests quality, uses data, handles security and incidents, and governs AI.
- ISO/IEC 42001 certification shows a management process, not product quality.
- Keep the test set and rerun it after vendor changes.
