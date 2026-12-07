| Step | Contents |
|---|---|
| 1. Success | Numeric thresholds for correctness, safety, usefulness, cost and speed, agreed with the business owner and risk team |
| 2. Eval set | Real masked cases, known failures, must-refuse cases, expert reference facts, tags by segment |
| 3. Graders | Code for hard rules, calibrated model judges for judgement, edit rate for usefulness |
| 4. Statistics | 3 trials per task, 95% intervals clustered by customer, paired differences, power analysis |
| 5. Gates | Thresholds met and safety checks at 100% before launch, regression suite on every change |
| 6. Production | Weekly random sample, edit rates, escalations, input mix, failures added to the set |
| 7. Report | One page per release: results with intervals, segments, safety, cost, open failures, changes |

Calibrate each judge on about 100 expert-graded answers and check expert agreement first.

Public benchmarks are for a first shortlist only.
