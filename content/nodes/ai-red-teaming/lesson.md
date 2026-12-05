Red-teaming means attacking your own system on purpose, before someone else does. For AI systems it is the main way to find out whether the defences from the earlier lessons actually hold. Anthropic lists red teaming alongside training and classifiers as one of its own defences against prompt injection; DORA's testing duties already require banks to test the ICT behind critical functions, and AI systems are part of that ICT.

## What makes AI red-teaming different

- **Results are rates, not pass or fail.** An attack that fails once may work on the tenth try. Run each attack many times and report the success rate with its sample size. A rough guide, the rule of three: to see a problem that occurs at rate p at least once with 95% confidence, you need about 3 / p runs, so 300 runs for a 1% attack.
- **The attack surface is language.** Testers need creativity in words, languages and formats, not just tools that scan ports.
- **The target is the whole system.** Test the model inside its real tools, permissions, data and output handling, not the bare model. A model that is fooled but cannot act is a finding of low severity; a fooled model that can send email is high.

## A red-team exercise in five steps

1. **Scope:** which system, which tools, which data, which attacker types (customer, supplier, insider, outsider), and what counts as harm.
2. **Threat model:** walk the OWASP list and trace attack paths from each untrusted input to each privileged action.
3. **Attack:** combine a library of known attacks, automated variants generated at scale, and manual creative attempts by people who know the business.
4. **Measure:** success rate per attack type over many runs, and the worst outcome reached.
5. **Fix and retest:** every successful attack becomes a test case in the regression suite, so a fix stays fixed.

```visual
type: flow
caption: "Every successful attack ends up as a permanent test."
nodes:
  - { id: scope, label: Scope and threat model, kind: data }
  - { id: att, label: Attack, kind: tool }
  - { id: meas, label: Measure rates, kind: gate }
  - { id: fix, label: Fix, kind: human }
  - { id: reg, label: Regression suite, kind: end }
edges:
  - { from: scope, to: att }
  - { from: att, to: meas }
  - { from: meas, to: fix }
  - { from: fix, to: reg }
```

## Writing up findings

Rate each finding by what the attacker achieved, not by how clever the prompt was. A useful finding states: the path (untrusted input, model, tool, harm), the success rate over N runs, the worst outcome, and the control that would break the path. Managers need the last part most.

## When to red-team

Before launch, after any change to tools, permissions, model version or data sources, and on a schedule, because new attack techniques keep appearing. Automated attack suites can run on every release; manual exercises a few times a year.

## Summary

- Red-teaming attacks your own system to test whether its defences hold.
- AI specifics: report success rates over many runs, attack in language, test the whole system with its tools.
- Five steps: scope, threat model, attack, measure, fix and retest.
- Rate findings by outcome and name the control that breaks the path.
- Red-team before launch, after changes, and on a schedule; turn successes into regression tests.
