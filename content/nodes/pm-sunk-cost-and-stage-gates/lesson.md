"We have already spent 1,080,000 kr, so we must finish." It sounds like prudence. It is the sunk cost fallacy: letting money that is gone decide what to do with money that is not. The only question is what happens from here: does the work left cost less than the value it will deliver?

HM Treasury's Green Book, the UK government's appraisal guide, states it as a rule: practitioners must not include sunk costs in appraisal. Costs already incurred cannot be recovered by either choice, so they cannot separate the choices.

## The decision rule

At a decision point, compare two numbers, both from today onward:

- **Remaining value:** the benefits you still get if the project is finished, from the business case.
- **Cost to complete:** the ETC, the estimate to complete, from the forecast lesson.

$$\text{continue only if remaining value} > \text{cost to complete}$$

Money spent so far appears nowhere in the rule.

## Worked example

The municipality's portal, at the end of month 6: BAC 2,400,000 kr, AC 1,080,000 kr, EV 900,000 kr, CPI 0.83. The business case values the finished portal at 2,400,000 kr (the benefits over five years, discounted to today).

The forecast lesson gave three ETCs:

| Bet on the remaining work | ETC | Value - ETC | Verdict |
|---|---|---|---|
| At baseline price | 1,500,000 kr | +900,000 kr | Continue |
| At today's CPI | 1,800,000 kr | +600,000 kr | Continue |
| At CPI × SPI | 2,400,000 kr | 0 kr | Change or stop |

On the most likely bet, continuing is worth 2,400,000 - 1,800,000 = 600,000 kr more than stopping. The 1,080,000 kr already spent is the same under both choices.

The fallacy works in both directions. Someone may say "the total will be 1,080,000 + 1,800,000 = 2,880,000 kr for a 2,400,000 kr value, so we are losing 480,000 kr, stop". That is also wrong. The 480,000 kr loss exists whether you continue or stop, and stopping now gives up a further 600,000 kr. Equally, if the value had been only 1,500,000 kr, the rule would say stop, even though 1,080,000 kr was spent.

## Stage gates

A **stage gate** is a planned decision point at the end of a stage, where a named group looks at current numbers and chooses one of three outcomes:

- **Go:** continue to the next stage as planned.
- **Change:** continue with a changed scope, plan or budget.
- **Stop:** end the project and release the money and people.

```visual
type: flow
direction: down
caption: "The month 6 gate: remaining value 2,400,000 kr beats ETC 1,800,000 kr, so the answer is go."
nodes:
  - { id: kill, label: Kill criteria, kind: data }
  - { id: work, label: Stage work, kind: step, highlight: true }
  - { id: gate, label: Gate review, kind: decision, highlight: true }
  - { id: go, label: Go, kind: end, highlight: true }
  - { id: change, label: Change scope, kind: step }
  - { id: stop, label: Stop, kind: end }
  - { id: next, label: Next stage, kind: step, highlight: true }
edges:
  - { from: kill, to: gate }
  - { from: work, to: gate, highlight: true }
  - { from: gate, to: go, label: "value > ETC", highlight: true }
  - { from: gate, to: change, label: close }
  - { from: gate, to: stop, label: "value < ETC" }
  - { from: change, to: work }
  - { from: go, to: next, highlight: true }
```

Gate papers carry EV, AC, the EAC bets, the ETC and the current business case value.

## Kill criteria, set up front

Kill criteria are conditions, written down at the start, that mean stop or re-plan. They are agreed when the sponsor is calm and no money is spent, not at month 10 when 2,000,000 kr is gone and everyone has a reason to carry on. For the portal, they might be:

1. The ETC exceeds the remaining value at any gate.
2. The EAC exceeds 3,000,000 kr, which is 125% of the baseline.
3. The service owner no longer commits staff for the rollout.

Test them at month 6: the CPI bet gives an EAC of 2,880,000 kr, below 3,000,000 kr, and an ETC below the value. The portal passes. The CPI × SPI bet gives 3,480,000 kr and breaks criteria 1 and 2. So the gate passes with a condition: re-check at month 9, with a change to the scope if CPI has not risen.

## A Danish case: Polsag

Polsag was a case-handling system for the Danish police. Rigsrevisionen (the national audit office) reported on it in March 2013. The facts it gives include:

- The project began in 2003 and ran for almost ten years. About 567 million kr was booked to it in total from 2005 to 2012.
- The appropriation for the contract was 236 million kr in 2007 and 405.5 million kr in 2010, an increase of 72%.
- The Finance Committee approved closing it in February 2012, on the Ministry of Justice's recommendation, after a committee with an external chair found that making the system safe to run would cost too much and carry major risk.

Rigsrevisionen judged the ministry's basis for closing appropriate, but found that the police's business case had not been updated. A business case that is not renewed at each gate leaves no remaining-value figure to compare with the cost to complete.

## Why it matters

Stopping is a result, not a failure. It frees the remaining money for work that beats its cost. The loss that hurts is the one that grows because nobody had a rule for stopping.

## Summary

- The sunk cost fallacy lets money already spent decide a choice that only the future can change.
- Continue only if remaining value exceeds the cost to complete; sunk costs appear nowhere in the rule.
- In the example, value 2,400,000 kr against ETC 1,800,000 kr is worth +600,000 kr, so go.
- A stage gate chooses go, change or stop, using current EV, AC, ETC and the business case.
- Kill criteria written at the start, such as ETC above value or EAC above 125% of the baseline, remove the argument later.
