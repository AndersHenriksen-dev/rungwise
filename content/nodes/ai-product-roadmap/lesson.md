After the first use case works, requests multiply. Without a roadmap, a team ends up with 15 pilots, none in production, each with its own vendor and its own logging. A roadmap turns use cases into a sequence that builds shared capability and stops what does not pay.

## The second use case should cost less than the first

The first AI product builds pieces every later one needs: a gateway to the models, an evaluation harness with test sets, logging and tracing, a review screen, data access approvals and a contract with the provider. If the second use case reuses them, it skips that work; for example, a first build of 9 months might be followed by one of 3. Sequence use cases so each one reuses the most and adds one new capability at most.

## Score with WSJF, and count reuse as enablement

The project management area introduced WSJF: relative cost of delay divided by relative job duration, with cost of delay built from user and business value, time criticality, and risk reduction or opportunity enablement. For AI, put reuse and new shared capability in the third part, and count evaluation, review design and approvals in the job duration, not only the build. A small use case that builds the retrieval store 4 later use cases need can outrank a larger one that builds nothing to reuse.

## Cap the number in flight

Each live AI system needs monitoring, evaluation reruns, model upgrades and an owner. Set a cap the team can carry; for example, a team of 6 might allow 2 builds and 4 live systems. Cap work in progress, and start a new build only when one ships or stops. Pilot purgatory, many pilots and nothing in production, is a capacity problem dressed as ambition.

## Plan outcomes and gates, not features and dates

Write the roadmap as Now, Next and Later. Now holds committed work with gates; Next holds the scored candidates; Later holds ideas. Each item names the outcome metric and the gate it must pass, not a feature list. Dates beyond one quarter are guesses for AI work, because quality on live data decides the pace.

## Keep an inventory and review it each quarter

NIST's AI RMF Govern function calls for mechanisms to inventory AI systems, resourced by risk. List every system with its owner, rung on the autonomy ladder, metrics, model version, provider and review date. Each quarter, decide for each: scale, hold, or stop. A roadmap that never stops anything is a wish list.

```visual
type: flow
caption: "Each quarter: score, cap, decide."
nodes:
  - { id: inv, label: Inventory, kind: data }
  - { id: score, label: Score with WSJF, kind: tool }
  - { id: cap, label: "Room under the cap?", kind: gate }
  - { id: now, label: Now, kind: end }
  - { id: next, label: Next, kind: human }
edges:
  - { from: inv, to: score }
  - { from: score, to: cap }
  - { from: cap, to: now, label: yes }
  - { from: cap, to: next, label: no }
```
