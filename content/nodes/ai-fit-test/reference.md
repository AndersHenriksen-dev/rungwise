## Order of checks

1. Would rules, a script or an existing system do it? Then do not use a model.
2. Check the hard gates: prohibited AI Act practice, no meaningful human review of decisions about people, data not lawful to use.
3. Score six criteria from 1 (poor) to 5 (strong), total out of 30.

| Criterion | Strong fit |
|---|---|
| Input | Free text, documents, emails, calls |
| Checkability | Checked fast or against a source |
| Error cost | Caught downstream or cheap to fix |
| Volume | Hundreds or thousands a week, similar shape |
| Examples | Past cases with known good outputs |
| Stability | Rules change slowly |

## Mode

- High checkability and low error cost: automate with sampled review.
- Low checkability or high error cost: augment, a person owns the output.
- Keep the six scores visible and note what would raise each weak one.
