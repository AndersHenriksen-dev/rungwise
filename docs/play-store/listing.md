# Store listing

Paste these into **Grow users > Store presence > Main store listing**. Character limits in brackets.

## App name (30)

```text
Rungwise: Finance and AI
```

## Short description (80)

```text
5-minute lessons on money, maths and AI. Climb one rung at a time, even offline.
```

## Full description (4000)

```text
Rungwise teaches finance and AI in lessons of about 5 minutes, built for a commute. Read a short lesson, answer a few questions, and climb one rung on a visible path from maths foundations to the EU AI Act.

WHAT YOU LEARN
- Maths foundations: percentages, growth, logarithms and discounting
- Personal finance in Denmark: pensions, tax, savings and investing accounts
- AI: agents, retrieval (RAG), evaluation, security, regulation and more, in 11 areas
- Projects, costs and people: earned value, risk, cost of delay and stage gates

177 lessons in 14 areas and over 3,000 questions. Every fact cites a source.

HOW IT WORKS
- A path, not a feed. A lesson opens when the lessons it builds on are passed.
- Five question formats: multiple choice, numbers on a built-in number pad, ordering, spot the error and scenarios.
- Five depth levels, from remembering a fact to judging a real case.
- Spaced repetition (FSRS). Older questions come back just before you would forget them.
- A rank that drops when you forget, so it always shows what you know today. No XP and no leaderboards.
- Checkpoints every 5 or 6 rungs to prove the last stretch stuck.

MADE FOR THE COMMUTE
- Works offline. Lessons download ahead of time; answers sync when you have signal.
- Sign in with Google or email, and your progress follows you to any phone.
- Light and dark mode, and a colour of your choice.

No ads, no tracking, no in-app purchases.

Rungwise is education, not financial advice. Nothing in it is a recommendation to buy, sell or save in any particular way.
```

## Category and contact

- App category: **Education**. Tags: Education, Finance, Learning.
- Email: `anhenr.dev@gmail.com`. Website: `https://rungwise.expo.app`.

## Graphics

| Asset | Size | Source |
|---|---|---|
| App icon | 512 x 512 PNG | `app/assets/icon.png`, scaled |
| Feature graphic | 1024 x 500 PNG | the ladder R logo on `#1b1a17` with the tagline "Finance and AI, one rung at a time." |
| Phone screenshots | 2 to 8, 9:16, at least 1080 px wide | `outputs/play-store/screenshots/` (see below) |

Screenshots, in this order: the front page, the path, a lesson, a multiple choice question, feedback after an answer,
Progress. Make them at 1080 x 1920 after `pnpm qa:walk` with:

```bash
pnpm qa:shots --scale 3 --width 360 --height 640 --schemes light
```

They start from no progress, so the path shows rung 1. Shots from my own phone mid-climb look fuller; swap them in
during the closed test.
