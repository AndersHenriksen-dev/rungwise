Many answers that matter cannot be checked by code: is this summary faithful, does this letter answer the complaint, is this explanation correct and clear? A model can grade them. This is often called LLM as a judge. It is flexible and scales to thousands of answers, but it has known biases and must be checked against people before you rely on it.

## How well it works

Zheng and colleagues studied model judges in 2023 (Judging LLM-as-a-Judge, NeurIPS 2023). They found that a strong judge agreed with human preferences more than 80% of the time, about the same rate at which humans agree with each other. They also named three biases:

- Position bias: when comparing two answers, the judge favours one position, often the first.
- Verbosity bias: the judge favours longer answers, even when they are not better.
- Self-enhancement bias: a judge may favour answers written by itself or its own model family.

Anthropic's agent eval guide sums up model graders the same way: flexible, scalable and good with nuance, but non-deterministic, more expensive than code, and in need of calibration against human grades.

## Designing a judge

- Give a rubric, not a vibe. "Is this good?" gives noisy grades. List the criteria: states the correct fee, cites the right policy section, contains no advice outside scope, is under 150 words.
- Prefer specific yes or no questions per criterion over a 1 to 10 score. Binary checks are more consistent and easier to compare with human grades.
- Give the judge what it needs: the input, the answer, and the reference answer or source document when there is one. Judging faithfulness without the source is guessing.
- Ask for a short reason before the verdict, so failures can be read and the judge's mistakes spotted.
- Use structured output for the verdict, so code can collect the grades.

## Pointwise and pairwise

```visual
type: flow
caption: "Swap the order and keep only consistent verdicts to cancel position bias."
nodes:
  - { id: ab, label: "Judge A then B", kind: llm }
  - { id: ba, label: "Judge B then A", kind: llm }
  - { id: same, label: "Same winner?", kind: gate }
  - { id: win, label: Record winner, kind: end }
  - { id: tie, label: Record tie, kind: end }
edges:
  - { from: ab, to: same }
  - { from: ba, to: same }
  - { from: same, to: win, label: yes }
  - { from: same, to: tie, label: no }
```

Pointwise grading scores one answer against a rubric. Pairwise grading asks which of two answers is better, which suits comparing two prompts or models. For pairwise, run each pair in both orders and count a win only when the verdicts agree; this cancels position bias. Counter verbosity bias by saying in the rubric that length is not a merit, and by checking whether wins track length.

## Calibrate against people

Before trusting a judge, have experts grade a sample, often 50 to 100 answers, and compare. Measure how often the judge agrees with them, and look at the disagreements: they show where the rubric is unclear or the judge is weak. Repeat the check when you change the judge's prompt or model. Where possible, use a different model family as judge from the one being judged.

## Summary

- Model judges grade what code cannot, and strong ones agreed with humans over 80% of the time in Zheng et al.
- Watch for position, verbosity and self-enhancement bias.
- Use a rubric with specific yes or no criteria, give the judge the reference or source, and ask for a reason.
- In pairwise grading, run both orders and count only consistent wins.
- Calibrate on 50 to 100 expert-graded answers before relying on the judge, and again after changes.
