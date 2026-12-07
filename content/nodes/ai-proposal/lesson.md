The project management area covers the one-page memo and pre-wiring. An AI proposal uses the same page but must answer 3 questions a normal one does not: how good is it on our data, what happens when it is wrong, and what does it cost to run, not only to build.

## Seven blocks answer what a sponsor asks

| Block | What it says | From |
|---|---|---|
| Problem and baseline | The task, today's time and error rate | The canvas |
| The slice | Segment, rung of the autonomy ladder, cases routed away | MVP scope |
| Evidence | Quality on your own test set, error costs | Evaluation, error costs |
| Value | A range, and the assumption that decides it | Uncertainty |
| Cost | Build, run per case, review time, maintenance | Cost and risk |
| Risk and controls | Who checks, rules that apply, how to pause | Canvas, rules |
| The ask | Money and people for the next gate only | Stage gates |

## Ask for the next gate, not the whole programme

Fund the test that resolves the deciding assumption, then the build, then the rollout, each at its own gate with its own kill criteria. A first ask of 400,000 kr for an 8 week pilot is easier to approve than 4 million kr for the full product, and easier to stop. State in the proposal what you will ask for next, and on what evidence.

## Show the run cost per case

Sponsors who have funded software expect cost to stop after launch. AI keeps costing: tokens, review time and evaluation runs grow with volume. Show cost per case at launch volume and at 3 times that volume, and the model tier it assumes. A case that works at 0.40 kr per case and fails at 1.20 kr per case needs the sponsor to know both.

## Lead with evidence from your own data

"The vendor reports 95% accuracy" persuades nobody who has been burned before. "On 400 of our own complaints, it matched the senior handler on 91%, and its 9% misses were all low-urgency" does. Put the test set size, who labelled it and the worst errors on the page. A sponsor trusts a proposal that shows its weak spots.

## Name the controls before anyone asks

Risk, compliance and data protection will ask the same 4 questions: what data goes where, who checks the output, which rules apply, and how it is switched off. Answer them in the proposal, and pre-wire the answers with each function before the meeting. NIST's AI RMF Govern function expects clear roles, responsibilities and lines of accountability for managing AI risk.

```visual
type: flow
caption: "Each gate funds the next step only."
nodes:
  - { id: p, label: Proposal, kind: data }
  - { id: g1, label: "Gate 1: pilot", kind: gate }
  - { id: g2, label: "Gate 2: build", kind: gate }
  - { id: g3, label: "Gate 3: rollout", kind: gate }
  - { id: stop, label: Stop, kind: end }
edges:
  - { from: p, to: g1 }
  - { from: g1, to: g2, label: pass }
  - { from: g2, to: g3, label: pass }
  - { from: g1, to: stop, label: fail }
```
