# Playwright and the web walk

## 1. What problem it solves

Unit tests check one function or one screen with fake data. They do not show that the real app, loaded with every
content pack, lets me read a lesson, pass a sitting, open the next rung and pass a checkpoint. Without a browser
driver I would click through 140 rungs by hand after every content change. Playwright drives a real Chromium from a
script, so `pnpm qa:walk` does that click-through and writes what broke to `outputs/qa/report.md`.

## 2. The mental model

The walk has three parts:

1. **A QA build.** `uv run content-local` writes every pack and a manifest to `outputs/qa/content/`. The web export
   is built with `EXPO_PUBLIC_DEMO_CONTENT_URL` pointing at a made-up https address, and `EXPO_PUBLIC_QA=true`, which
   makes each question card carry its answer key in a hidden element (`qa-answer-key`). Both are build-time values:
   the public demo is built without them, so it has neither.
2. **A local server.** `qa/src/serve.ts` serves the export with the two isolation headers expo-sqlite needs on the
   web (it uses `SharedArrayBuffer`), and maps `/lesson/x` to the `lesson/[nodeId].html` page Expo exported.
3. **The browser.** Playwright answers every request under the made-up address from the pack folder
   (`page.route`), then uses the app the way I do: by button labels. The answer key says which buttons to tap for a
   right and a wrong answer, so every format is answered through the screen, and the walk checks the screen graded
   it the way the key says.

```text
content/ --content-local--> outputs/qa/content/  <--page.route--  Chromium  --http--> serve.ts --> outputs/qa/web/
```

## 3. How this repo uses it

- [qa/src/walk.ts](../../qa/src/walk.ts): the walk. Opens every lesson and checks its text and visuals, runs one
  all-wrong sitting per area, then climbs each path with all-right answers until every rung is open and every
  checkpoint passed, and opens the tabs. Page errors and console errors become findings.
- [qa/src/content.ts](../../qa/src/content.ts): reads the packs and spots text that should never show (an unfilled
  `{placeholder}`, `NaN`, raw TeX, Markdown markers).
- [app/src/questions/answer-key.ts](../../app/src/questions/answer-key.ts): the answer key, including the shortest
  number that the pad can type and that grades right.
- [.github/workflows/qa.yml](../../.github/workflows/qa.yml): runs the walk on Mondays and by hand, and uploads the
  report.

## 4. Commands

```bash
pnpm qa:walk                                  # build, then walk every area (about an hour)
pnpm qa:walk --areas ai-security,ai-adoption  # only some areas
pnpm qa:walk --skip-build                     # reuse outputs/qa/ from the last run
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
