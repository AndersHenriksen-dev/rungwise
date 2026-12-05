Human graders are the reference that everything else is calibrated against. Anthropic's agent eval guide calls them the gold standard: they match expert judgement and they calibrate model graders. They are also slow, expensive and hard to scale, and two humans do not always agree. Getting value from them takes design.

## Who should grade

Use people who know the work: a credit analyst for credit memos, a claims handler for claims letters. General annotators can judge grammar and tone; they cannot judge whether a covenant was described correctly. Expert time is scarce, so spend it where only experts can decide, and let code and model graders handle the rest.

## Grading guidelines

Write guidelines before grading starts:

- The criteria, the same ones the model judge will use, each with a definition.
- Worked examples of a pass and a fail for each criterion, including borderline cases.
- What to do when unsure: a flag, not a guess.

Run a short pilot with two or three graders on 20 answers, discuss the disagreements, and update the guidelines. Most disagreement comes from unclear criteria, not careless graders.

## Measuring agreement

If two experts grade the same answers, how often they agree tells you how clear the task and criteria are. Raw agreement can mislead when one grade is common. If 90% of answers pass, two graders who both mark everything as a pass agree 90% of the time without reading anything.

Cohen's kappa corrects for this by comparing observed agreement $p_o$ with the agreement expected by chance $p_e$, giving kappa, written $k$ here:

$$k = \frac{p_o - p_e}{1 - p_e}$$

For two graders and a pass or fail grade, if grader 1 passes a share $a$ of answers and grader 2 a share $b$, chance agreement is

$$p_e = a \times b + (1 - a) \times (1 - b)$$

A kappa of 1 is perfect agreement, 0 is no better than chance. As a rough guide, many teams treat values above about 0.6 as substantial and below about 0.4 as a sign that the task or criteria need work.

```visual
type: flow
caption: "Disagreements feed back into the guidelines until agreement is good enough."
nodes:
  - { id: guide, label: Guidelines, kind: data }
  - { id: two, label: Two experts grade, kind: human }
  - { id: kappa, label: Agreement check, kind: gate }
  - { id: fix, label: Discuss and revise, kind: human }
  - { id: go, label: Grade at scale, kind: end }
edges:
  - { from: guide, to: two }
  - { from: two, to: kappa }
  - { from: kappa, to: fix, label: low }
  - { from: fix, to: guide }
  - { from: kappa, to: go, label: good }
```

## The ceiling for any grader

Agreement between humans sets a ceiling. If two experts agree on 85% of answers, a model judge that agrees with one expert 85% of the time is doing about as well as a second expert. Expecting 99% agreement from a judge on a task where experts only manage 85% is asking for something the task cannot give.

## Using human grades well

- Grade a random sample regularly, not only the cases someone complained about, so the picture is not skewed.
- Hide which system produced an answer when comparing two, so graders are not swayed.
- Keep the grades with the guideline version used, so later changes can be traced.

## Summary

- Human experts are the reference for calibrating every other grader, but are slow and costly.
- Write guidelines with worked examples, pilot them, and fix unclear criteria.
- Measure agreement with Cohen's kappa, which corrects for agreement by chance.
- Human agreement is the ceiling for any grader on that task.
- Grade random samples, hide which system produced an answer, and record the guideline version.
