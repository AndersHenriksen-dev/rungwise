| Term | Meaning |
|---|---|
| Task | One test case, with inputs and what counts as success |
| Trial | One attempt at a task |
| Grader | Logic that scores a trial |
| Transcript | Full record of a trial, including tool calls |
| Outcome | Final state left behind, such as a record in the database |

| Kind | Starts at | Use |
|---|---|---|
| Capability eval | Low pass rate | Shows what the system can do and progress |
| Regression eval | Close to 100% | A drop is a warning |

## Habits

- Move tasks from capability to regression when they saturate.
- Read failed transcripts before trusting a score.
- Grade the outcome, not the claim.
