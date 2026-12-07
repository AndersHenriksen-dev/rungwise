## Definitions

- SLI: a measured number, such as the share of requests that succeed.
- SLO: the target for that SLI over a period, such as 99.5% a month.
- Error budget: 1 minus the SLO. What the target lets you miss.

## Rules

- Budget left: ship changes and take risks.
- Budget spent: slow releases and fix reliability.
- Agree in advance what happens when it runs out.
- 100% is the wrong target.

## SLIs for an AI feature

| Kind | Example |
|---|---|
| Availability | Share of requests returning a usable answer, fallback included |
| Latency | Share of answers with first words within 2 seconds |
| Quality | Share of sampled answers graded correct |
| Safety | Share of sampled answers with no policy breach |
| Cost | Average cost per task under a set amount |

## Example

$$0.5\% \times 300{,}000 = 1{,}500 \text{ failed requests allowed}$$

900 failures in one day use 60% of the month's budget.
