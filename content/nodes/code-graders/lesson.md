Where an answer can be checked by a program, check it by a program. Code graders are fast, cheap, objective and give the same result every time. Anthropic's agent eval guide lists those strengths, and one main weakness: they are brittle when a correct answer can be written in many ways. Most good eval suites use code wherever it works and something else only where it does not.

## What code can check

- Exact match, after normalising: lower case, trimmed spaces, a fixed date format. Good for labels such as a category or a yes or no.
- Numbers within a tolerance: an extracted amount of EUR 1,250.00 matches 1250 within 0.01.
- Format and schema: the output parses as JSON, required fields are present, values are of the right type and range.
- Rules: an IBAN passes its checksum, a date is not in the future, a total equals the sum of its lines.
- Contains or must not contain: the answer cites a policy number; it does not include an account number.
- Outcome state: after an agent runs, the record exists in the database with the right values.
- Unit tests: for generated code, the tests pass.

## Normalise before you compare

Many false failures come from formatting, not content. "1.250,00", "1,250.00" and "1250" are the same amount. "Yes", "yes." and "YES" are the same answer. Decide which differences matter and normalise the rest away before comparing. Better still, ask the system for structured output, so there is less to normalise.

## Partial credit

A task with several parts, such as extracting ten fields from an invoice, should usually score each part. A single pass or fail for the whole document hides whether the system gets nine fields right or none. Report field-level accuracy as well as the share of documents with every field right; both numbers are useful and they can be very different.

```visual
type: flow
caption: "Normalise, then run each check, and combine into a score."
nodes:
  - { id: out, label: System output, kind: data }
  - { id: norm, label: Normalise, kind: tool }
  - { id: schema, label: Schema check, kind: gate }
  - { id: fields, label: Field checks, kind: gate }
  - { id: score, label: Score per field, kind: end }
edges:
  - { from: out, to: norm }
  - { from: norm, to: schema }
  - { from: schema, to: fields }
  - { from: fields, to: score }
```

## Where code falls short

Code cannot judge whether a summary is faithful, whether a tone is right or whether an explanation is clear. Forcing such tasks into code checks, such as counting keywords, gives scores that move for the wrong reasons. Those tasks need a model or a person as grader, covered in the next lessons.

## Test the grader

A grader is code, and code has bugs. Before trusting it, run it on a handful of answers you have graded by hand, including correct answers written in unusual ways. If it fails a correct answer, fix the grader, not the system.

## Summary

- Use code graders wherever an answer can be checked by a program: they are fast, cheap and objective.
- Exact match, numeric tolerance, schema, rules, outcome state and unit tests cover many tasks.
- Normalise formatting before comparing, and ask for structured output to reduce it.
- Score multi-part tasks per part, and also report the share fully right.
- Test the grader on hand-graded answers before trusting it.
