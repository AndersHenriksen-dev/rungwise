# Playwright and the web walk

## 1. What problem it solves

Unit tests check one function or one screen with fake data. They do not show that the real app, loaded with every
content pack, lets me read a lesson, pass a sitting, open the next rung and pass a checkpoint. Without a browser
driver I would click through 140 rungs by hand after every content change. Playwright drives a real Chromium from a
script, so `pnpm qa:walk` does that click-through and writes what broke to `outputs/qa/report.md`.

## 2. The mental model

The walk has three parts:

1. **A QA build.** `uv run content-web --fresh` writes every pack and a manifest to `app/public/content/`, as the
   deploy does but numbered from 1. The web export is built with `EXPO_PUBLIC_QA=true`, which makes each question card
   carry its answer key in a hidden element (`qa-answer-key`) and skips the demo's sample answers, so every path starts
   at rung 1. It is a build-time value: the public demo is built without it.
2. **A local server.** `qa/src/serve.ts` serves the export with the two isolation headers expo-sqlite needs on the
   web (it uses `SharedArrayBuffer`), and maps `/lesson/x` to the `lesson/[nodeId].html` page Expo exported.
3. **The browser.** The manifest lists the packs under `https://rungwise.expo.app/content/`; Playwright answers those
   requests from `app/public/content/` (`page.route`), so the walk never touches the live site. Then it uses the app the way I do: by button labels. The answer key says which buttons to tap for a
   right and a wrong answer, so every format is answered through the screen, and the walk checks the screen graded
   it the way the key says.

```text
content/ --content-web--> app/public/content/  <--page.route--  Chromium  --http--> serve.ts --> outputs/qa/web/
```

## 3. How this repo uses it

- [qa/src/walk.ts](../../qa/src/walk.ts): the walk. Opens every lesson and checks its text and visuals, runs one
  all-wrong sitting per area, then climbs each path with all-right answers until every rung is open and every
  checkpoint passed, and opens the tabs. Page errors and console errors become findings.
- [qa/src/content.ts](../../qa/src/content.ts): reads the packs and spots text that should never show (an unfilled
  `{placeholder}`, `NaN`, raw TeX, Markdown markers).
- [app/src/questions/answer-key.ts](../../app/src/questions/answer-key.ts): the answer key, including the shortest
  number that the pad can type and that grades right.
- [qa/src/shots.ts](../../qa/src/shots.ts): screenshots of every screen at phone size (412 by 915), in light and
  dark, from the export the walk built: the topic picker, three paths, three lessons at the top, middle and end, one
  question per format before and after answering, a sitting summary and the four tabs. It checks nothing; it is for
  looking at layout and readability, and for before and after pictures of a visual change.
- [.github/workflows/qa.yml](../../.github/workflows/qa.yml): runs the walk on Mondays and by hand, and uploads the
  report.

## 4. Commands

```bash
pnpm qa:walk                                  # build, then walk every area (about 10 minutes)
pnpm qa:walk --areas ai-security,ai-adoption  # only some areas
pnpm qa:walk --skip-build                     # reuse outputs/qa/ from the last run
pnpm qa:shots                                 # screenshots into outputs/qa/shots/light and /dark
pnpm qa:shots --scale 2 --schemes dark        # sharper pictures, one scheme
pnpm --filter @rungwise/qa exec playwright install chromium   # once per machine
```

## 5. Common mistakes

- **Waiting with a fixed sleep.** Wait for what the screen should show (`locator.waitFor`), or a slow machine fails
  and a fast one wastes time.
- **Querying by CSS class.** The app's classes are NativeWind output and change with styling. Query by role and
  accessible name, as a screen reader would.
- **A label that is not unique.** `exact: true` and `.first()` keep "Check" from matching "Checkpoint 1".
- **Forgetting the headers.** Without the isolation headers the database never opens and every screen is empty.

## 6. Read more

- Playwright for Node: https://playwright.dev/docs/intro
- Locators and auto-waiting: https://playwright.dev/docs/locators
- Network interception: https://playwright.dev/docs/network
