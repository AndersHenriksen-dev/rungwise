Monitoring tells you that something is wrong before customers tell you. For a normal service, the classic signals are enough. For an AI feature, a call can succeed, be fast and be cheap, and still give a wrong answer. Good monitoring of AI adds signals for quality and cost to the classic ones, and turns them into alerts a person can act on.

## The four golden signals

Google's SRE book names four signals to watch for any user-facing system:

| Signal | For an AI feature |
|---|---|
| Latency | Time to first token and total time, p50 and p95, for successes and errors separately |
| Traffic | Requests per minute per feature, and tokens per minute against rate limits |
| Errors | Failed calls, but also wrong answers caught by checks or users |
| Saturation | How close you are to rate limits, spend limits and your own worker capacity |

The book's point about errors matters most here: count answers that are wrong, not only calls that fail.

## Signals specific to AI

- **Quality:** share of sampled answers graded correct, from the online evaluation process.
- **Safety:** share of answers flagged by output checks, and refusals that should not happen.
- **Fallback rate:** how often each fallback step is used.
- **Finish reasons:** share of answers cut off by the token limit.
- **Cost per task:** by feature and version.
- **Input mix:** topics, languages and lengths of requests; a shift means the model meets cases it was not tested on. The online evaluation lesson covers drift in more depth.

## Alerts a person can act on

The SRE book's advice on alerts holds: page a person only for problems that are real, urgent and need a human. Alert on symptoms users feel, such as rising errors or slow answers, rather than on every internal cause. Each alert links to a runbook that says what to check and which switches to use: the kill switch, the tool switches, the rollback flag. Alerts nobody acts on train people to ignore alerts.

```visual
type: flow
caption: "Signals feed dashboards; only actionable ones page a person."
nodes:
  - { id: sig, label: Golden and AI signals, kind: data }
  - { id: dash, label: Dashboard, kind: tool }
  - { id: rule, label: Alert rule, kind: gate }
  - { id: page, label: On-call person, kind: human }
  - { id: run, label: Runbook, kind: end }
edges:
  - { from: sig, to: dash }
  - { from: sig, to: rule }
  - { from: rule, to: page }
  - { from: page, to: run }
```

## Slow signals and fast signals

Errors and latency move within minutes and suit automatic alerts. Quality samples come in daily or weekly and suit a review meeting, unless a fast proxy, such as a spike in complaints or thumbs-down ratings, triggers an early sample. Connect both to the SLOs and the error budget, so a slow drop in quality uses budget just like an outage.

## Summary

- Watch the four golden signals: latency, traffic, errors and saturation; count wrong answers as errors.
- Add AI signals: quality, safety, fallback rate, finish reasons, cost per task and input mix.
- Page people only for real, urgent problems that need a human; alert on symptoms; link every alert to a runbook.
- Fast signals drive alerts; slow quality signals drive reviews, triggered early by fast proxies.
- Tie all of it to SLOs and the error budget.
