Scope creep is not one big decision to add a feature. It is twenty small yeses that nobody priced, each too small to raise at the steering group, together worth 8% of the budget. Change control is the habit that stops this: every change to the baseline gets a price in kroner and days, a decision by someone with the right authority, and a line in a log.

UK Government project guidance states the aim plainly: change control makes sure only beneficial or necessary changes to a baseline are implemented. Unmanaged change leads to breaches of time and cost limits.

## What a change request holds

A change request (CR) is a written ask to alter what the project delivers. It needs five things before anyone decides:

1. **What:** one sentence on the change.
2. **Price:** the added cost in kr.
3. **Time:** the added working days.
4. **Effects:** which baseline items and risks it touches.
5. **Trade:** what comes off the cut list if it goes in.

NASA's software engineering handbook says the impact analysis of each change should be captured, and that approval authority can depend on a change's cost, complexity, risk or effect. The price and days are the part teams skip, and the part that makes the decision possible.

## A worked request

The municipality's portal has a baseline of 2,400,000 kr and 12 months. One small change (CR-05, 20,000 kr) was approved earlier, so the baseline is now 2,420,000 kr. The housing department then asks for CR-07: a digital signature step on applications.

- Price: 180,000 kr.
- Time: 15 working days.
- Without any trade, the budget grows to 2,420,000 + 180,000 = 2,600,000 kr.

The team looks at the cut list from day one. Two Could items can go: an admin dashboard v2 (70,000 kr, 4 days) and PDF export (50,000 kr, 2 days). Together they free 120,000 kr and 6 days. The net effect of CR-07 is +60,000 kr and +9 days.

```visual
type: flow
caption: "CR-07 is priced, goes to the steering group, is traded against the cut list, then logged."
nodes:
  - { id: req, label: Request, kind: step, highlight: true }
  - { id: price, label: "Price kr, days", kind: step, highlight: true }
  - { id: gate, label: "Within limit?", kind: decision, highlight: true }
  - { id: owner, label: Project owner, kind: human }
  - { id: board, label: Steering group, kind: human, highlight: true }
  - { id: trade, label: Cut list trade, kind: step, highlight: true }
  - { id: approve, label: Approve, kind: end, highlight: true }
  - { id: reject, label: Reject or defer, kind: end }
  - { id: log, label: Update log, kind: data, highlight: true }
edges:
  - { from: req, to: price, highlight: true }
  - { from: price, to: gate, highlight: true }
  - { from: gate, to: owner, label: within limit }
  - { from: gate, to: board, label: above limit, highlight: true }
  - { from: owner, to: approve }
  - { from: board, to: trade, highlight: true }
  - { from: board, to: reject }
  - { from: trade, to: approve, highlight: true }
  - { from: approve, to: log, highlight: true }
```

## Who decides

The decision goes to someone who owns the baseline and has authority for that size of change. UK guidance says decisions rest with people who have authority within their assigned tolerances, and anything beyond tolerance is escalated; the senior responsible owner is accountable for change control. In the example, the rule is:

- The project owner decides changes up to 50,000 kr and 5 working days.
- The steering group decides anything above, and anything that touches the project goal.

CR-07 costs 180,000 kr, so it goes to the steering group. The requester never decides their own request, and the team that prices it does not approve it either.

The outcomes are the same as in NASA's handbook: approve, defer or reject, with the reason written down and shared with stakeholders. UK guidance adds a variant, approve with conditions. CR-07 is approved on the condition that the two Could items are cut.

## The change log

Every request goes in a log, including the ones that are rejected. UK guidance lists the fields: category, description, impact, related risks and issues, and status (requested, assessed, approved, deferred, implemented, closed).

| CR | Ask | Price | Days | Decision | Baseline |
|---|---|---|---|---|---|
| 05 | Extra status email | 20,000 kr | 2 | Owner, approved | 2,420,000 kr |
| 06 | Link to a second case system | 300,000 kr | 25 | Group, rejected | 2,420,000 kr |
| 07 | Digital signature, with cuts | 60,000 kr net | 9 | Group, approved | 2,480,000 kr |

The log shows two things at a glance: the baseline has moved 80,000 kr (3.3%) and 11 days since the start, and each move has a name and a reason.

## The small-change trap

A limit of 50,000 kr per change can be beaten by splitting. Ten changes of 20,000 kr each, all inside the owner's limit, add 200,000 kr, which is 8.3% of 2,400,000 kr. The simple protection is a cumulative cap: the owner may approve at most 100,000 kr in total (here, 4.2% of baseline) before the steering group sees the log. This cap is a working rule for the example, not a standard.

## Why it matters

The cut list makes the trade possible. Without it, a yes to CR-07 means the 2,600,000 kr budget or a missing feature found in month 10. With it, a yes is a priced swap made in month 4.

## Summary

- A change request carries a price in kr, added days, the effects and a trade against the cut list.
- The decision goes to the person with authority for that size, and the requester does not decide.
- The outcomes are approve, defer or reject, with the reason written down.
- CR-07 costs 180,000 kr and 15 days; cutting 120,000 kr and 6 days of Could items makes it +60,000 kr and +9 days.
- Log every request, and cap the total a small-change owner can approve.
