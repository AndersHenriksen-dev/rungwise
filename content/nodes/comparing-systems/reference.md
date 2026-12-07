## Paired comparison

Run both systems on the same tasks, with the same graders and settings.

- $b$: tasks A passes and B fails.
- $c$: tasks B passes and A fails.
- Improvement of B over A: $(c - b) / n$.

A gap is unlikely to be chance when

$$|c - b| > 2 \times \sqrt{b + c}$$

This is a rough form of McNemar's test.

## Tasks needed

$$n \approx \frac{8 \times d}{\Delta^2}$$

$d$ is the share of tasks where the systems disagree and $\Delta$ the improvement to detect, both as fractions. At 5% false positives and 80% power. Example: $d = 0.10$, $\Delta = 0.03$ gives about 890 tasks.

## Rules

- Fix the metric and subset before looking.
- Average several trials per task before comparing.
- Report the mean difference, its standard error and interval, and the correlation.
