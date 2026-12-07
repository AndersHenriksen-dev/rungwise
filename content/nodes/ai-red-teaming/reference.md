## Five steps

1. Scope: system, tools, data, attacker types, what counts as harm.
2. Threat model: walk the OWASP list, trace input to action.
3. Attack: known attacks, automated variants, manual attempts.
4. Measure: success rate per attack type over many runs.
5. Fix and retest: each success becomes a regression test.

## Sample size

To see a 1% attack with 95% confidence you need about 3 / p runs, so 300 runs.

## Finding template

- Path: untrusted input, model, tool, harm
- Success rate over N runs
- Worst outcome reached
- Control that breaks the path

Re-run before launch, after changes to tools, permissions, model or data, and on a schedule.
