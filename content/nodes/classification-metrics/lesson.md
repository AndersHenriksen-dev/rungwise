Many AI tasks in finance are decisions in disguise: is this transaction suspicious, does this claim need review, is this email a complaint? For these, a single accuracy number hides what matters. A fraud model that flags nothing is 99.9% accurate if 0.1% of transactions are fraud. The confusion matrix and the metrics built on it show what the system actually catches and what it costs.

## The confusion matrix

For a yes or no decision, every case lands in one of four cells:

| | Truly yes | Truly no |
|---|---|---|
| Flagged yes | true positive (TP) | false positive (FP) |
| Flagged no | false negative (FN) | true negative (TN) |

A false positive is a false alarm: a good transaction blocked, a routine claim sent for review. A false negative is a miss: fraud let through, a complaint not recognised.

## Precision and recall

Precision is the share of flags that were right:

$$\text{precision} = \frac{TP}{TP + FP}$$

Recall is the share of true cases that were flagged:

$$\text{recall} = \frac{TP}{TP + FN}$$

Precision answers "when it raises an alarm, how often is it real?" Recall answers "of the real cases, how many did it catch?" A system can buy recall by flagging more, which costs precision, and the reverse. F1 combines the two into one number, the harmonic mean:

$$F_1 = \frac{2 \times \text{precision} \times \text{recall}}{\text{precision} + \text{recall}}$$

F1 is handy for comparing systems, but it weighs a miss and a false alarm equally. In most business decisions they do not cost the same.

## Base rates

When the true cases are rare, even a good system produces many false alarms. Suppose 1% of 100,000 transactions are fraud, and a system catches 90% of fraud and wrongly flags 5% of good transactions. It flags 900 frauds and 4,950 good ones, so precision is about 15%: about six alarms in seven are false. Always check precision on a sample with the real base rate, not on a balanced test set.

## Thresholds and costs

```visual
type: flow
caption: "The threshold trades misses against false alarms; costs decide where to set it."
nodes:
  - { id: score, label: Risk score, kind: llm }
  - { id: th, label: Threshold, kind: gate }
  - { id: flag, label: Flag for review, kind: human }
  - { id: pass, label: Let through, kind: end }
edges:
  - { from: score, to: th }
  - { from: th, to: flag, label: above }
  - { from: th, to: pass, label: below }
```

Many systems, including language models asked for a risk score or a confidence, can be run at different thresholds. A lower threshold raises recall and lowers precision. Choose it from the costs: if a missed fraud costs EUR 2,000 and a false alarm costs EUR 10 of review time, a threshold with many false alarms can still be cheapest. Write the cost of each cell down, and pick the threshold that minimises the expected total, within any limits the risk team sets.

## For more than two classes

With several categories, compute precision and recall per class and look at where the confusions are. A system that mixes up "complaint" and "general enquiry" has a different problem from one that mixes up "complaint" and "fraud report".

## Summary

- Accuracy hides what matters when classes are rare; use the confusion matrix.
- Precision is the share of flags that are right; recall is the share of true cases caught.
- F1 combines them but treats misses and false alarms as equally costly.
- Rare true cases mean many false alarms: check precision at the real base rate.
- Set thresholds from the cost of each kind of error, and look at per-class results.
