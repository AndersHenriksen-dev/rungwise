| Technique | How it works | Best for |
|---|---|---|
| Shadow | New version runs on real requests, users see only the old answers | Comparing on real traffic with no user risk |
| Canary | 1% to 5% of users get the new version first | Catching problems early |
| Staged rollout | 1%, 10%, 50%, 100% with a check at each | Most releases |
| Feature flag | Configuration switch, no deployment | Fast rollback, targeting groups |

## Rules

- Write the gate for each stage in advance: move on if error rate, latency, quality samples and cost stay within limits, otherwise roll back.
- Shadow doubles model calls. Actions are only recorded, never done.
- Rollback is a switch, not a release. Test it before you need it.
- Hold each stage long enough to grade a meaningful quality sample.
- Pick canary groups that resemble customers.
- Go slower for features that act than for read-only ones.
