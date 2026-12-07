| Operation | Multiple of base input price |
|---|---|
| Write, 5-minute lifetime | 1.25 |
| Write, 1-hour lifetime | 2 |
| Read (most models) | 0.1 |
| Read (Opus 5.5 and Sonnet 5.5) | 0.05 |

## Break-even

$$n > \frac{w - r}{1 - r}$$

Here $n$ is the requests within the lifetime, $w$ the write multiple and $r$ the read multiple. The 5-minute cache pays from the second request, the 1-hour cache from the third.

## Prefix checklist

- Order is tools, then system, then messages.
- Up to 4 breakpoints; the read looks back at most 20 blocks.
- Opus 5.5, Sonnet 5.5, Haiku 5.5 and Opus 5 cache from 512 tokens; older models need 1,024 to 4,096.
- Put stable content first and per-request content after the breakpoint.
- Freeze tools, effort and thinking settings for the conversation.
- If cache writes and reads are both zero, the prefix is too short or something before the breakpoint changed.
