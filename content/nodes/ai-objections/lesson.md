The same 6 objections come up in almost every AI decision meeting. Most are fair. Each has an answer made of evidence and a control, and the answer is far stronger prepared than improvised.

## Ask which worry sits behind the objection

"It hallucinates" can mean "I saw a demo make something up", "I will be blamed if it is wrong", or "our regulator will object". Ask "what would go wrong for you?" before answering. Answering the wrong worry with good evidence still loses the room.

## It makes things up: show error rates and who checks

Do not argue that the model is reliable. Show the measured error rate on your own data, what each error costs, and who checks the output before it has an effect. Where answers must come from documents, show that it cites its sources and refuses when they are missing. The objection is about unchecked errors; answer with checks.

## The data cannot leave: show the data path

Draw where data goes: which fields, which provider, which region, how long it is kept, and whether the provider may train on it. Name the GDPR Article 28 data processing agreement and, for high-risk processing, the Article 35 impact assessment. Many "data cannot leave" objections end when the path is drawn and no personal data needs to leave at all.

## The regulator will not allow it: place it in the rules

Most AI uses are not high-risk under the AI Act. Say which tier the use is in and why: a transparency duty under Article 50 for a customer chatbot, or Annex III high-risk duties from 2 December 2027 for creditworthiness checks of people. For a bank, add DORA: the provider goes in the register of information under Article 28, and the contract needs the Article 30 terms.

## It will cost too much: show cost per case at scale

Show run cost per case at launch volume and at 3 times that volume, the model tier it assumes, and the cheaper tier you would move to. A cost that grows with value is not a risk; one that grows faster is.

## It will take our jobs, or we tried and it failed

On jobs, be honest: say which tasks shrink, what happens to the time, and whether headcount plans change. People who are told the truth early resist less than people who guess. On a past failure, ask what it was, and show what is different now: a narrower slice, evidence from your data, a gate to stop at.

```visual
type: flow
caption: "Find the worry, then answer with evidence and a control."
nodes:
  - { id: obj, label: Objection, kind: human }
  - { id: ask, label: "What would go wrong?", kind: gate }
  - { id: ev, label: Evidence, kind: data }
  - { id: ctl, label: Control or test, kind: tool }
  - { id: ok, label: Decision, kind: end }
edges:
  - { from: obj, to: ask }
  - { from: ask, to: ev }
  - { from: ev, to: ctl }
  - { from: ctl, to: ok }
```
