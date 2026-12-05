You now have every pattern. The hard part is picking the least powerful one that does the job. Anthropic's guide
opens with the rule: find the simplest solution possible, and add complexity only when it is needed. That can mean
building no agentic system at all, because for many applications one well-built call with retrieval and in-context
examples is enough.

## The ladder

```visual
type: flow
direction: down
caption: Climb only when the rung below fails a measured test.
nodes:
  - { id: one, label: One call, kind: llm }
  - { id: q1, label: "Good enough?", kind: gate }
  - { id: wf, label: Workflow, kind: tool }
  - { id: q2, label: "Path known?", kind: gate }
  - { id: agent, label: Agent, kind: llm }
  - { id: ship, label: Ship, kind: end }
edges:
  - { from: one, to: q1 }
  - { from: q1, to: ship, label: yes }
  - { from: q1, to: q2, label: no }
  - { from: q2, to: wf, label: yes }
  - { from: q2, to: agent, label: no }
  - { from: wf, to: ship }
  - { from: agent, to: ship }
```

1. One call, with retrieval and examples.
2. A workflow: a chain, a router, parallel calls or an evaluator loop, with the path fixed in code.
3. An agent: the model picks its own steps and tools in a loop.

Each rung up trades latency, cost and predictability for flexibility. The guide puts it plainly: workflows give
predictability and consistency for well-defined tasks, and agents are the better option when flexibility and
model-driven decisions are needed at scale.

## The one question that decides it

Can you write the steps down before the input arrives? If you can, code should own them. The guide's test for an
agent is an open-ended problem where it is difficult or impossible to predict the number of steps, and where you cannot
hardcode a fixed path. A contract that always becomes the same 12 ledger entries is a chain. A bug report in an
unfamiliar codebase, where the next file to read depends on what the last one said, is an agent.

Most real tasks sit in between, and the usual answer is a workflow with one agentic step. A claims pipeline can
route by type in code, extract fields with structured output, and hand only the messy "find the evidence" step to an
agent with a turn cap. The fixed parts stay testable and cheap, and the judgement sits where it is needed.

## What an agent costs you

Four costs come with the loop, and each is a reason to stay on a lower rung.

- Tokens. Anthropic measured agents using about 4 times the tokens of a chat interaction, and multi-agent systems about 15 times.
- Variance. A workflow runs the same number of calls each time. An agent's turn count varies by input, so cost and latency have a long tail.
- Compounding. The autonomy that lets an agent recover also lets errors pile up over many steps, as the reliability lesson showed.
- Testing. A fixed path can be unit tested step by step. An agent needs evals over many runs, in a sandbox, with guardrails.

The guide also asks for trust: an agent may run for many turns, so you must have some level of trust in its
decisions, which is why agents suit trusted environments and sandboxed testing.

## Price the choice

When both options work, compare the expected value per task. With value $V$ per success, success rates $a$ for the
agent and $w$ for the workflow, and costs $c_a$ and $c_w$ per run, the agent is worth it only when

$$V a - c_a > V w - c_w$$

which gives a break-even value per success of

$$V^{*} = \frac{c_a - c_w}{a - w}$$

Say the workflow succeeds 82% of the time at 0.04 USD a run, and the agent 91% at 0.40 USD. The break-even is
$0.36 \div 0.09 = 4$ USD per success. If a correct answer is worth 2 USD, keep the workflow. If it saves a 30 USD
manual review, the agent pays for itself many times over. Add the cost of a wrong answer to $V$ where errors are
expensive, and use measured rates from your eval set, not hopes.

## Signals you picked wrong

Too much agent:

- Traces show the same sequence of tool calls on almost every input.
- Most turns are spent rediscovering things the code already knows, such as which file holds the config.
- The team raises the turn cap to fix failures that are really about a missing tool.

Too little agent:

- The chain keeps gaining branches for special cases, and each new case breaks an old one.
- Steps need information that only an earlier step's output can reveal.
- Failures cluster in inputs that need one more lookup the fixed path did not plan for.

## Frameworks

The guide also warns that frameworks add layers that hide the prompts and responses, and make it tempting to add
complexity when a simpler setup would do. Start with the API directly, where most patterns are a few lines of code,
and if you use a framework, make sure you understand what it does underneath.

## Summary

- Climb the ladder one rung at a time: one call, then a workflow, then an agent, each only when a measured test fails.
- Use an agent when the steps cannot be written down in advance; otherwise code should own the path.
- A workflow with one agentic step is often the best of both.
- Agents cost about 4 times the tokens of chat, with wider variance and harder testing.
- The agent pays when the value per success exceeds the cost gap divided by the success gap.
