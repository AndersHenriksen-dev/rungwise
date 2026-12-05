After the fit test and the business cases, a company has a list of candidates with values, costs and risks. Picking from that list is a portfolio decision, not a ranking exercise. The best single project is not always the best first project, and a portfolio of only safe bets or only moonshots both fail in predictable ways.

## Risk-adjusted value

A business case states value if the project works. Many AI projects do not reach production, for reasons from poor data to low adoption. Weight each candidate by its chance of success:

$$EV = p \times NV - B$$

where $p$ is the probability the project reaches production at the planned value, $NV$ is the net value over the horizon you care about, and $B$ is the build cost. A project worth EUR 1 million at 30% is worth less in expectation than one worth EUR 500,000 at 80%, before counting what each teaches.

Estimating $p$ honestly is the hard part. Raise it for strong fit scores, clean data, a committed business owner and a team that has built something similar. Lower it for new integrations, regulated uses, unclear capture plans and dependence on a model capability nobody has tested on your data.

## Value against feasibility

```visual
type: flow
direction: down
caption: "Place each candidate, then build a mix rather than taking the top of one list."
nodes:
  - { id: c, label: Candidate, kind: data }
  - { id: v, label: "High value?", kind: gate }
  - { id: f1, label: "Feasible?", kind: gate }
  - { id: f2, label: "Feasible?", kind: gate }
  - { id: now, label: Do first, kind: end }
  - { id: bet, label: Plan as bet, kind: tool }
  - { id: quick, label: Quick win, kind: tool }
  - { id: drop, label: Drop, kind: end }
edges:
  - { from: c, to: v }
  - { from: v, to: f1, label: yes }
  - { from: v, to: f2, label: no }
  - { from: f1, to: now, label: yes }
  - { from: f1, to: bet, label: no }
  - { from: f2, to: quick, label: yes }
  - { from: f2, to: drop, label: no }
```

The classic two-by-two sorts candidates into four groups. High value and high feasibility: do first. High value, low feasibility: plan as a bet, often after foundations are in place. Low value, high feasibility: quick wins, useful for learning and adoption but not for the business case. Low value, low feasibility: drop.

## Building the mix

A first-year portfolio usually needs three kinds of project:

- One or two flagship projects with clear value and good feasibility, owned by a business leader, to prove that AI pays.
- A few quick wins that put AI in many hands, build literacy and surface new candidates.
- Foundations that make later projects cheaper: a governed way to call models, an evaluation harness, logging, document extraction as a shared service, and the compliance process.

Foundations rarely have their own business case, but they raise $p$ and lower $B$ for everything after them. Sequence projects so early ones build reusable parts: a document extraction service built for mortgages can serve claims next.

## Weighted scoring, with care

Many companies score candidates on several weighted criteria, such as value, feasibility, strategic fit and risk. That is fine as a way to structure discussion, with three cautions. Weights decide the answer, so agree them before scoring. Scores invite false precision, so round them. And hard gates from the fit test, such as a prohibited use or no lawful data, sit outside the scoring: no weight can buy them back.

NIST's AI Risk Management Framework puts this kind of decision under its Govern function: the organisation decides its risk tolerance and who decides what. A portfolio process with clear decision rights is that function in practice.

## Kill early, kill often

A healthy portfolio stops projects. Set stop criteria at approval, such as accuracy below a threshold on the evaluation set after six weeks, or adoption below a level after the pilot, and enforce them. Freed capacity goes to the next candidate. A portfolio where nothing is ever stopped is either very lucky or not measuring.

## Summary

- Weight each candidate by its probability of success, not only its value if it works.
- Sort by value and feasibility, then build a mix of flagships, quick wins and foundations.
- Foundations raise success rates and cut costs for later projects.
- Use weighted scores to structure discussion, with agreed weights and hard gates outside the score.
- Set stop criteria at approval and use them.
