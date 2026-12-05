The deterministic end of the automation range is old, unglamorous and still does most of the automated work in a bank. Scripts, rules engines and RPA are cheap to run, give the same answer every time and can be audited line by line. Knowing when they win, and where they break, keeps AI for the work that needs it.

## Scripts and integrations

A script or an integration through an API moves and transforms data with fixed logic: fetch yesterday's transactions, reformat them, load them into the ledger. Where both systems have APIs and the logic can be written down, this is almost always the right tool. It costs close to nothing per case, runs in milliseconds and fails loudly when an input is not what it expects.

## Rules engines

A rules engine keeps business rules as data rather than code: "if the customer is under 18, decline", "if the transfer exceeds EUR 10,000 and the country is on list B, hold for review". Business analysts can read and change the rules without a release, and every decision can be traced to the rule that made it. That makes rules engines strong for decisions that must be explained and audited, and that change often as products and regulations change.

Rules work well when the inputs are structured and the conditions can be listed. They break down when the conditions multiply: a rule set that grows to thousands of overlapping rules becomes hard to change safely, and it still misses the cases nobody wrote a rule for.

## RPA

Robotic process automation drives existing applications through their screens, as a person would: log in, click, copy a value, paste it elsewhere. Its value is that it needs no change to the systems it uses, which makes it the tool for legacy systems with no API.

Its weaknesses follow from the same fact:

- A changed screen, a new pop-up or a slow page can stop the robot.
- It inherits the process exactly as it is, including the steps that should not exist.
- Hundreds of robots across a company become a maintenance load of their own.

RPA is best seen as a bridge: useful now, while the proper integration is built.

```visual
type: flow
caption: "Prefer an API; use RPA only where none exists; keep rules where they can be read."
nodes:
  - { id: need, label: Data must move, kind: data }
  - { id: api, label: "API available?", kind: gate }
  - { id: int, label: Script or integration, kind: tool }
  - { id: rpa, label: RPA as a bridge, kind: tool }
  - { id: rules, label: Rules engine decides, kind: gate }
edges:
  - { from: need, to: api }
  - { from: api, to: int, label: yes }
  - { from: api, to: rpa, label: no }
  - { from: int, to: rules }
  - { from: rpa, to: rules }
```

## Where language models join

Language models and these tools work together more than they compete:

- A model reads an unstructured document and outputs structured fields; rules then decide.
- RPA fetches a document from a legacy screen; a model reads it.
- A model proposes; a rule checks hard limits before anything is executed.

Placing deterministic checks around a model is one of the cheapest ways to make an AI system safer.

## Summary

- Scripts and integrations are the default where data and logic are structured and APIs exist.
- Rules engines suit auditable decisions with rules that change often, until the rule set sprawls.
- RPA drives screens of legacy systems, but breaks on screen changes and freezes the current process.
- Treat RPA as a bridge to a proper integration.
- Combine: models read messy inputs, rules decide and check, scripts move data.
