The cost model lesson showed that an agent resends its history on every turn, so input grows with the square of the
number of turns. Prompt caching is the provider's answer: the work of reading a prefix is stored and reused, and you
pay a fraction of the input price to read it again. Whether you get that discount depends almost entirely on the order
of your prompt.

## A cache of prefixes

A cache entry is keyed on a hash of everything from the start of the request up to a marked block, the breakpoint. The
prefix runs in a fixed order: tools, then system, then messages. Because the hash is cumulative, a change to any block at
or before the breakpoint gives a different hash and a miss. A change after it does not matter.

Three mechanics follow (as of 2026-12-04):

- A request writes an entry only at its breakpoints, up to 4 of them. Automatic caching places one on the last cacheable block for you and moves it forward as a conversation grows.
- To read, the API checks the breakpoint and then walks back at most 20 blocks looking for an entry an earlier request wrote. It finds earlier writes, not stable content you never marked.
- A prefix shorter than the model's minimum is not cached, with no error. The minimum is 512 tokens on Opus 5.5, Sonnet 5.5, Haiku 5.5 and Opus 5, and 1,024 to 4,096 on older models, Sonnet 5 included.

```visual
type: flow
caption: The hash covers everything up to the breakpoint; whatever changes per request must come after it.
nodes:
  - { id: tools, label: Tools, kind: data }
  - { id: system, label: System, kind: data }
  - { id: history, label: History, kind: data }
  - { id: bp, label: Breakpoint, kind: gate }
  - { id: new, label: New message, kind: data }
  - { id: model, label: Model, kind: llm }
edges:
  - { from: tools, to: system }
  - { from: system, to: history }
  - { from: history, to: bp }
  - { from: bp, to: new }
  - { from: new, to: model }
```

## The prices

Caching changes the price of input tokens in the cached prefix:

| Operation | Multiple of the base input price |
|---|---|
| Write, 5-minute lifetime | 1.25 |
| Write, 1-hour lifetime | 2 |
| Read (most models) | 0.1 |
| Read (Opus 5.5 and Sonnet 5.5) | 0.05 |
| Read (Fable and Mythos 5.1 and 5.2) | 0.025 |

A read refreshes the lifetime at no extra cost, so a busy prefix stays warm. The multipliers stack with the Batch API
discount.

## Break-even

Let a prefix of $P$ tokens be used by $n$ requests within the lifetime, with write multiplier $w$ and read multiplier
$r$. Without caching you pay $nP$ input-price units; with it, one write and $n - 1$ reads:

$$P w + (n - 1) P r < n P$$

Dividing by $P$ and solving for $n$:

$$n > \frac{w - r}{1 - r}$$

With the 5-minute cache, $w = 1.25$ and $r = 0.1$ give $n > 1.28$: caching pays from the second request. With the
1-hour cache, $w = 2$ gives $n > 2.11$, so it needs three requests within the hour. The 1-hour write is for prefixes
reused at gaps longer than 5 minutes, such as an agent waiting on a human, not for traffic that would keep a 5-minute
entry warm anyway.

## Caching an agent loop

Take the run from the cost model lesson: a 5,000-token prefix, 3,000 tokens added per turn, 30 turns, on Sonnet 5.5 at
2 USD per MTok. Without caching it bills 1,545,000 input tokens, 3.09 USD.

With a breakpoint on the last block of each request, turn $i$ reads the previous turn's prefix from cache and writes
only the 3,000 new tokens. Roughly, the 1,545,000 tokens split into 95,000 written (the final context, once) and
1,450,000 read. At Sonnet 5.5's 0.05 read multiplier:

$$95{,}000 \times 1.25 + 1{,}450{,}000 \times 0.05 = 118{,}750 + 72{,}500 = 191{,}250$$

That is 191,250 input-price units against 1,545,000, a cut of 88%, to about 0.38 USD. The quadratic term is still there;
it is just billed at a twentieth of the price.

## What breaks the cache

The order tools, system, messages is also the order of fragility. Changing tool definitions invalidates everything.
Changing the tool choice setting or adding images invalidates the messages. Changing thinking settings or effort
invalidates the messages, and on some models more. So the rules are:

- **Stable first, volatile last.** A timestamp or user name at the top of the system prompt makes every request a miss. Put per-request content after the breakpoint.
- **Freeze tools for the conversation.** Adding a tool mid-run rewrites the start of the prefix.
- **Keep settings fixed.** Pick the effort and thinking settings once per conversation.
- **Watch the lookback.** A turn that adds more than 20 blocks can push the last write out of reach (a run of consecutive tool calls, or of tool results, counts as one); a second breakpoint closer to the end fixes it.

The response's usage fields report cache writes and cache reads separately. If both are zero on a prompt you meant to
cache, it is under the minimum or something before the breakpoint changed.

## Summary

- The cache key is a cumulative hash of tools, system and messages up to a breakpoint.
- Writes cost 1.25 times input (2 times for the 1-hour cache); reads cost 0.1 times on most models and less on the newest.
- Caching pays from the second use for the 5-minute cache and the third for the 1-hour cache.
- In an agent loop, caching turns most of the quadratic input into cheap reads.
- Put stable content first, keep tools and settings fixed, and check the usage fields.
