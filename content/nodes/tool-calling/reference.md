## Contract

- Results must come in the very next message.
- Each result names its call by id.
- In that message, every tool result comes before any text.
- Return one result per call, all together.

## Rules

- Report failures as error results the model can act on, and cap retries.
- Run independent read-only calls concurrently; run side effects in order.
- If an early write fails, answer dependent calls with an error result.

## Tool choice

| Setting | Effect |
|---|---|
| auto | the model decides (default) |
| any | forces some tool |
| a named tool | forces that tool |
| none | forbids tools |

## Per-call cost

- Definitions are resent each turn.
- The hidden tool prompt is 286 tokens on Opus 5.5, Sonnet 5.5 and Haiku 5.5 with auto.
- Every tool result stays in the history.
