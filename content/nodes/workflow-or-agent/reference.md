## The ladder

1. One call, with retrieval and examples.
2. A workflow: a chain, a router, parallel calls or an evaluator loop, path fixed in code.
3. An agent: the model picks its own steps and tools in a loop.

Climb one rung only when the rung below fails a measured test.

## Break-even

$$V^{*} = \frac{c_a - c_w}{a - w}$$

$V^{*}$ is the value per success at which the agent pays. $a$ and $w$ are the agent's and workflow's success rates, $c_a$ and $c_w$ their cost per run. Use rates from your own evals.

## Signals

- Too much agent: the same tool sequence on almost every input; turns spent rediscovering what code knows.
- Too little agent: the chain keeps gaining special-case branches; steps need what only an earlier output reveals.
