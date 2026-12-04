Every limit, latency figure and invoice line for a language model is counted in tokens. A design that looks cheap in
words can be expensive in tokens, and the gap is almost never the size of a single answer. It is the context you send
again on every call.

## What a token is, and why the count moves

A token is a piece of text from the model's tokenizer: often a word fragment, a space plus a short word, or a single
symbol. The ratio of tokens to words depends on the tokenizer and on the text. Code, JSON, numbers and Danish split
into more tokens per word than plain English prose.

The tokenizer belongs to the model, not to the provider. Anthropic's docs state that Claude Opus 4.7 and later models
use a newer tokenizer that produces about 30% more tokens for the same text. So a migration can raise a bill by 30%
while the price per token stays the same. Count tokens with the provider's own counter for the model you will run, and
never carry a token budget across model families.

## The context window holds everything

The context window is the most tokens one request can involve. Everything counts: the system prompt, every message
(tool results, images and documents included), the tool definitions, and the output the model writes in that turn,
including its thinking. Current Claude models have a 1M-token window and up to 128k output tokens per synchronous
request (as of 2026-12-04).

A large window is a ceiling, not a target. Quality on retrieval and reasoning tends to fall as the window fills, and
every token in it is paid for on every call that carries it. The context window lesson later in this area returns to
what to keep in it.

## The cost of one call

A request has input tokens $I$ and output tokens $O$, priced per million tokens (MTok):

$$C = \frac{I \times p_\text{in} + O \times p_\text{out}}{10^6}$$

On every current Claude model, output costs 5 times input. Claude Sonnet 5.5 is 2 USD per MTok in and 10 USD out;
Claude Opus 5.5 is 4 and 20; Claude Haiku 5.5 is 0.10 and 0.50 for prompts up to 100,000 tokens. The Batch API halves
both prices for work that can wait.

A call with 20,000 tokens in and 1,000 out on Sonnet 5.5:

$$C = \frac{20{,}000 \times 2 + 1{,}000 \times 10}{10^6} = 0.04 + 0.01 = 0.05 \text{ USD}$$

Output is the expensive token, but input is usually the bigger bill. Here input is 80% of the cost even though output
is priced 5 times higher.

## Why input dominates: context is sent again

The API is stateless. A conversation or an agent loop sends its whole history on every call. Let a fixed prefix (system
prompt and tools) be $s$ tokens, and let each turn add $k$ tokens of new messages, tool calls and results. Turn $i$
sends $s + i k$ tokens, so after $n$ turns the input billed is

$$\sum_{i=1}^{n} (s + i k) = n s + k \frac{n(n+1)}{2}$$

The second term grows with $n^2$. With $s = 5{,}000$, $k = 3{,}000$ and $n = 30$:

$$30 \times 5{,}000 + 3{,}000 \times \frac{30 \times 31}{2} = 150{,}000 + 1{,}395{,}000 = 1{,}545{,}000 \text{ tokens}$$

That is 1.5 million input tokens for a conversation whose final context is only 95,000 tokens. On Sonnet 5.5 the input
alone is 3.09 USD. Doubling the number of turns roughly quadruples the second term. This one formula explains why long
agent runs get expensive, and it is the cost that prompt caching and context management exist to cut.

```visual
type: flow
direction: down
caption: Each turn resends the prefix and the whole history, then appends its own output.
nodes:
  - { id: prefix, label: Tools + system, kind: data }
  - { id: history, label: History, kind: data }
  - { id: new, label: New message, kind: data }
  - { id: model, label: Model, kind: llm }
  - { id: out, label: Output, kind: end }
edges:
  - { from: prefix, to: history }
  - { from: history, to: new }
  - { from: new, to: model }
  - { from: model, to: out }
  - { from: out, to: history, label: next turn }
```

## Price steps and cliffs

Prices are not always linear in length. Claude Haiku 5.5 charges 0.10 USD per MTok of input for a prompt up to 100,000
tokens and 0.50 above it, and the higher rate applies to the whole request, cache reads and writes included. A prompt of
100,000 tokens costs 0.010 USD of input; one of 100,001 tokens costs 0.050. Near such a step, trimming a few tokens is
worth a factor of 5. Sonnet 5.5 and Opus 5.5 price the full 1M window at the standard rate (as of 2026-12-04).

## Latency follows output

Input tokens are processed in parallel; output tokens are generated one after another. So time to the first token grows
with input length, while total time is dominated by the number of output tokens. A design that halves the output often
halves the wait, while halving the input mostly halves the cost.

## Summary

- Tokens per word depend on the model's tokenizer and on the text; recount when you change model.
- The context window includes the prefix, the history, tool results and the turn's own output and thinking.
- Cost per call: $(I \times p_\text{in} + O \times p_\text{out}) \div 10^6$, with output at 5 times the input price on current Claude models.
- Resending history makes input grow with the square of the number of turns.
- Watch for price steps, such as Haiku 5.5's rate change above 100,000 tokens.
