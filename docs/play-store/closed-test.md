# Closed test plan

Google Play rule for personal developer accounts made after 13 November 2023: at least **12 testers opted in to a
closed test for the 14 days in a row before applying** for production. A tester who opts out restarts their own 14
days. Source: [Play Console Help 14151465](https://support.google.com/googleplay/android-developer/answer/14151465).

## Testers

- Recruit **15**, so 3 can drop out. Each needs an Android phone and a Google account.
- Collect their Google account emails in a Google Group (`rungwise-testers@googlegroups.com`) and add the group to the
  track, so adding someone later is one invite.
- Ask each to: opt in with the link, install from Play, create an account, do at least one sitting a day for the first
  week, and **stay opted in until I say the test is over**.

## Day by day

| Day | What happens |
|---|---|
| 0 | Upload the first `.aab` to **Testing > Closed testing**, add the group, send the opt-in link. Count opt-ins in the Console. |
| 1 to 3 | Check that everyone got through sign-up (Supabase > Authentication > Users). Chase anyone missing. |
| 3 | Message 1: "Any bug or confusing screen? Reply here." |
| 7 | Short form: what did you use, what was hard, what would you change. Ship fixes as an over the air update or a new build. |
| 10 | Message 2 with what changed. |
| 14 | Confirm 12 or more are still opted in, then apply. |
| 15 | Keep the closed test running until production access is granted. |

Log as I go, in `outputs/play-store/closed-test-log.md` (git-ignored, it holds tester names): opt-in dates, every
piece of feedback with the date, and every change made because of it. The application asks for exactly this.

## Applying for production

Draft answers, to fill in with the log:

- **Recruiting testers:** friends, family and colleagues; easy or hard, and how many were asked.
- **Did testers use every feature?** The path, lessons, all 5 question formats, checkpoints, reviews, Notes, Progress,
  settings, sign-out and account deletion; name what was used least.
- **Usage versus expected production use:** short daily sittings on a phone, often offline on a commute.
- **Feedback summary and how it was collected:** messages, the day 7 form and Play's private feedback.
- **Target audience:** adults in Denmark and elsewhere who want to understand personal finance and AI at work.
- **Value to users:** 5 minute lessons that build on each other, spaced repetition so it sticks, offline.
- **Installs in year one:** 100 to 1,000.
- **Changes from testing:** from the log.
- **Why it is ready:** testers signed up and used it for 14 days, the fixes are in, automated tests and the web walk pass.
