## Biases

| Bias | Counter |
|---|---|
| Position: favours the first answer | Run each pair in both orders, count only consistent wins |
| Verbosity: favours longer answers | Say in the rubric that length is not a merit, check wins against length |
| Self-enhancement: favours its own family | Use a judge from a different model family |

## Design

- A rubric of specific yes or no criteria, not a 1 to 10 score.
- Give the input, the answer, and the reference or source.
- Ask for a short reason before the verdict.
- Use structured output for the verdict.

## Calibrate

Have experts grade 50 to 100 answers and compare. Read the disagreements. Repeat when the judge prompt or model changes. A strong judge agreed with humans over 80% of the time in Zheng et al., about the human rate.
