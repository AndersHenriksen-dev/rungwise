Most trouble with AI sponsors comes from one gap: a demo that worked on 10 hand-picked examples, and an expectation that production will look the same. Close the gap early, and make sure bad news reaches you as fast as good news.

## A demo shows the best case

A demo runs on easy, chosen inputs with no edge cases, no load and no review. Production meets messy inputs, rare cases and people who use the tool in ways nobody planned. Say so at every demo: "this ran on 10 chosen examples; on 400 real ones it is right 88% of the time, and here are 3 it got wrong."

## Promise ranges and error rates, never perfection

Every AI system will be wrong some of the time. Say how often, in numbers, and what happens when it is. A sponsor told "about 1 in 12 answers needs correction, and handlers catch them" is not surprised by errors. A sponsor told "it works" is, and loses trust at the first one.

## Show failures, not only scores

A score of 88% means little to most sponsors. Three real wrong answers, with what they would have cost and how they were caught, mean a lot. Bring failure examples to every steering meeting. NIST's AI RMF treats transparency about a system's limits as part of trustworthy AI.

## Make it safe to report errors

Edmondson defines psychological safety as a shared belief that the team is safe for interpersonal risk-taking, and her 1999 study linked it to learning behaviour such as asking for help and discussing errors. In AI teams the cost of a hidden error is high: it repeats on every case. Thank the person who reports an error, review incidents without blame, and share what changed.

## Tell people before the model changes

A model swap can change tone, length and answers overnight. Tell users and sponsors before, say what was tested, and give a channel for problems. Surprises in production cost more trust than the change itself.

```visual
type: flow
caption: "Errors reach you early when reporting them is safe."
nodes:
  - { id: err, label: Error noticed, kind: data }
  - { id: safe, label: "Safe to report?", kind: gate }
  - { id: rep, label: Reported in days, kind: human }
  - { id: hid, label: Hidden for months, kind: human }
  - { id: fix, label: Fixed and shared, kind: end }
edges:
  - { from: err, to: safe }
  - { from: safe, to: rep, label: yes }
  - { from: safe, to: hid, label: no }
  - { from: rep, to: fix }
```
