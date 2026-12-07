| | Truly yes | Truly no |
|---|---|---|
| Flagged yes | TP | FP |
| Flagged no | FN | TN |

$$\text{precision} = \frac{TP}{TP + FP}$$

$$\text{recall} = \frac{TP}{TP + FN}$$

$$F_1 = \frac{2 \times \text{precision} \times \text{recall}}{\text{precision} + \text{recall}}$$

- Precision: when it flags, how often is it right.
- Recall: of the real cases, how many it caught.
- F1 weighs a miss and a false alarm equally.

## Rules

- Check precision at the real base rate. At 1% fraud, 90% recall and 5% false flags, precision is about 15%.
- Lower threshold: more recall, less precision.
- Write the cost of each cell down and pick the threshold with the lowest expected cost.
- With several classes, compute both per class.
