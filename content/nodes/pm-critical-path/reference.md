## Steps

1. List the tasks with durations and dependencies: a predecessor must start or finish before its successor.
2. Forward pass from day 0: early start is the largest early finish among predecessors. Early finish is early start plus duration.
3. Backward pass from the end date: late finish is the smallest late start among successors. Late start is late finish minus duration.
4. Total float is late start minus early start.
5. The critical path is the longest path. It sets the earliest finish, and its tasks have the least float.

## Checks

- A slip on a critical task moves the end date by the same amount.
- A slip on another task moves the end date only by the part above its float.
- Very high float can mean logic is missing.
- Start uncertain tasks with low float first.
