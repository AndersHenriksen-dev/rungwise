Some attacks will succeed. When an AI system is manipulated into leaking data, sending messages or moving money, the response follows the same shape as any security incident: contain, investigate, report, recover, learn. What differs is where you look and what you switch off. The regulation area covers the reporting clocks in detail; this lesson is the operational playbook.

## Contain first

An AI incident can keep happening while you investigate, because the poisoned document is still in the index or the agent is still running. Prepare these switches before launch, so that someone on call can use them in minutes:

- **Kill switch:** turn off the AI feature, or fall back to a non-AI path, without a code deployment.
- **Tool switches:** disable a single tool, such as sending email or making payments, while the rest keeps running.
- **Revoke keys:** rotate credentials the system used, in case they were exposed.
- **Quarantine content:** remove a suspect document from the retrieval index, or block a source.

## Investigate with the right logs

You cannot investigate what you did not log. For AI systems the useful evidence is:

| Evidence | Why it matters |
|---|---|
| Full inputs, including retrieved documents and tool results | Finds the injected text and where it came from |
| Every tool call with its arguments and result | Shows exactly what the system did |
| Model and prompt versions | Shows whether a change caused it |
| User and session identifiers | Finds who was affected and whether other sessions were hit |

The key question is the blast radius: which customers, data and transactions did the attack reach? The tool-call log answers it; without it, you must assume the worst.

## Report: several clocks can start

One incident can start several reporting duties at once:

- **DORA:** if it is a major ICT-related incident, the initial notification is due within 4 hours of classifying it as major and no later than 24 hours after becoming aware.
- **GDPR:** if personal data was breached, notify the supervisory authority within 72 hours of becoming aware, unless the breach is unlikely to put people at risk.
- **AI Act:** under Article 73, for a serious incident with a high-risk system, the provider reports. A deployer informs the provider first, immediately, and then the importer or distributor and the market surveillance authority; if it cannot reach the provider, the reporting duty falls on the deployer itself. For Annex III systems this applies from 2 December 2027.

Run one classification step that asks all three sets of questions, so no clock is missed. The clocks run while you investigate, so classify early and update the reports as facts come in.

```visual
type: flow
caption: "Contain before you investigate; classify once for every reporting duty."
nodes:
  - { id: det, label: Detect, kind: data }
  - { id: con, label: Contain, kind: gate }
  - { id: inv, label: Investigate, kind: tool }
  - { id: cls, label: Classify and report, kind: human }
  - { id: learn, label: Fix and add tests, kind: end }
edges:
  - { from: det, to: con }
  - { from: con, to: inv }
  - { from: inv, to: cls }
  - { from: cls, to: learn }
```

## Recover and learn

Fix the path the attack used, not just the prompt that worked: remove a tool, narrow a permission, add an output check. Add the attack to the regression suite. Then re-enable features one at a time, watching the monitoring. A blameless review that asks which control failed is worth more than finding a person to blame, especially for indirect injection, where the user who triggered it was usually innocent.

## Summary

- Contain first: kill switch, tool switches, key rotation, content quarantine, all prepared before launch.
- Log full inputs, tool calls, versions and session identifiers; the tool-call log sets the blast radius.
- Several clocks: DORA 4 hours from classification and 24 from awareness, GDPR 72 hours, AI Act via the provider.
- Classify once against all three; fix the path, add a regression test, re-enable step by step.
