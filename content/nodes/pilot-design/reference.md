## Write down and get signed

- The decision: scale, fix and rerun, or stop.
- Three to five metrics tied to the business case: accuracy on the evaluation set, net handling time, adoption, error rate reaching customers, a capture measure.
- A threshold per metric for scale and for stop.
- The baseline on the current process.
- Scope and duration: team, case types, weeks.

## Compare against something

- Control group.
- Random assignment of cases.
- Shadow mode: the tool runs on live cases, its output is not used.

## Size

$$\text{margin} = 1.96 \sqrt{\frac{p(1 - p)}{n}}$$

At $p = 0.9$: $n = 100$ gives about 6 points, $n = 400$ about 3. The margin must be smaller than the gap between scale and stop thresholds.

## Measure

Time whole tasks, not self-reports. Log every override with its reason.
