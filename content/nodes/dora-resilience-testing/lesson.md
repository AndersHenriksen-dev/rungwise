DORA requires financial entities to test that their ICT can withstand disruption and attack, and to fix what the tests find. AI systems sit inside that duty like any other ICT, but they need test types that classic penetration tests do not cover, such as prompt injection and silent quality failure. This lesson covers the testing programme, threat-led penetration testing, and how AI fits in.

## Two levels of testing

```visual
type: flow
direction: down
caption: "Every entity runs the programme; selected entities add red-team TLPT every three years."
nodes:
  - { id: prog, label: Test programme, kind: tool }
  - { id: yearly, label: Yearly tests, kind: gate }
  - { id: sel, label: "Selected?", kind: gate }
  - { id: tlpt, label: TLPT red team, kind: human }
  - { id: fix, label: Remediate, kind: end }
edges:
  - { from: prog, to: yearly }
  - { from: yearly, to: sel }
  - { from: sel, to: tlpt, label: yes }
  - { from: sel, to: fix, label: no }
  - { from: tlpt, to: fix }
```

The digital operational resilience testing programme applies to every in-scope entity. It covers a range of tests, such as vulnerability assessments, gap analyses, source code reviews, scenario-based tests and penetration tests, chosen on a risk-based, proportionate basis. Tests are run by independent parties, internal or external, and internal testers need enough resources and no conflicts of interest. All ICT systems and applications that support critical or important functions are tested at least once a year. Weaknesses found are prioritised, classified and remediated, and the documentation is kept for supervisors.

Threat-led penetration testing (TLPT) applies only to entities the supervisor identifies, based on their impact, systemic importance and ICT risk profile. It is a controlled, bespoke, intelligence-led red-team test of several or all critical or important functions, run on live production systems, at least every three years. The method builds on the TIBER-EU framework. Entities that use internal testers must contract external testers for every third test. Relevant ICT third-party providers, including model providers behind critical functions, can be brought into the test, which is why critical-function contracts must require their participation.

## What AI adds to the programme

Classic tests check networks, applications and configurations. AI systems open new attack and failure paths that the programme should cover where AI supports important functions.

| AI risk | Test type |
|---|---|
| Prompt injection, direct or through retrieved documents | Adversarial testing with crafted inputs and poisoned documents |
| Data leakage through model outputs | Extraction attempts against retrieval and fine-tuned models |
| Excessive agent permissions | Scenario tests where the agent is tricked into using tools beyond its task |
| Silent quality failure after a model or prompt change | Regression tests on a fixed evaluation set before release |
| Vendor outage or deprecation | Scenario test of the fallback and exit path |

Two of these are not security tests at all. A regression evaluation and a failover drill test resilience rather than defence, and DORA's programme covers both: resilience means the function keeps working, not only that attackers stay out.

## Running AI into TLPT

For an entity selected for TLPT, a customer-facing AI agent with tool access is a realistic target for the red team, because threat intelligence increasingly includes attacks on language model applications. Including it means the scope and rules of engagement must say what the testers may do with the agent, which production data is in reach, and how the model provider is involved. Testing in production is the point of TLPT, so the safeguards around it matter more, not less.

## Building the evidence

Supervisors will ask for test plans, scope, results and proof of remediation. For AI, keep:

- The evaluation set and its version, with results per model and prompt version.
- Adversarial test cases and outcomes, including the ones that failed and how they were fixed.
- Failover drill records with timings.
- Links from each finding to its fix and retest.

## Summary

- Every entity runs a risk-based testing programme and tests ICT supporting critical or important functions at least yearly.
- Selected entities run TLPT on live production at least every three years, based on TIBER-EU, with external testers at least every third time.
- AI adds prompt injection, data extraction, agent permission abuse, silent regressions and vendor failover to the programme.
- Model providers behind critical functions may need to take part in TLPT.
- Keep evaluation results, adversarial cases, drills and remediation evidence for supervisors.
