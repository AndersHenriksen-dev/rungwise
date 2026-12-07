## Cost lines

- Build: discovery, data, integration, evaluation set, security review, training.
- Run: tokens, hosting, monitoring, logging.
- Maintain: a yearly share of build cost for model migrations and drift.
- Compliance: for example AI Act high-risk duties or a DPIA.

## Formulas

$$c = \frac{t_{in} \times p_{in} + t_{out} \times p_{out}}{10^{6}}$$

Cost per case $c$ from tokens $t$ and prices $p$ per million tokens.

$$E = N \times r \times d \times k$$

Yearly expected error cost: volume $N$, error rate $r$, uncaught share $d$, cost per harmful error $k$.

Net annual value is gross value minus run, maintenance, yearly compliance and $E$. Payback is build cost divided by net annual value.

## Risks that are not costs

Concentration, reputation, skills loss, lock-in. Rate each and name its mitigation.
