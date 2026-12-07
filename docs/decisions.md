# Decisions

Append one line each: what I chose, and the reason. Include the options I chose against where that is the interesting part.

- Routes live in `app/src/app/`, not `app/app/` as the tech spec says: it is Expo's default layout from SDK 58, so the
  docs and tooling match without extra config.
- TypeScript 6.0 everywhere, not 7: Expo SDK 58 pins `~6.0`, and one compiler version across packages keeps `tsc`
  results consistent.
- `engine/` and `schema/` run Jest through `@swc/jest`; `app/` through `jest-expo`. One runner, two transformers,
  because only the app needs the React Native Babel preset.
- The Python package stays `src/app/` until the factory starts in milestone 2, then becomes `src/factory/`.
- Claude Code hooks are Python run with `uv run --no-project`, like the template's, so one hook language serves both
  sides and runs the same on Windows.
- FSRS memory is one card per node, not per question or depth level: the rank and the review queue are per node, and
  18 cards per node would make reviews 18 times as frequent.
- Answers on one node less than 30 minutes apart are one FSRS review, graded Good (all correct), Hard (half or more)
  or Again. Easy is never given, because the app does not ask for a self-rating.
- FSRS-7 through `defineScheduler`, not `DefaultScheduler()`: the latter is async, and the engine is pure and sync.
- Checkpoints cut the path into ceil(n / 6) sections as evenly as possible: 25 nodes give 5 sections of 5. A
  checkpoint's id is the id of its section's last node, so it survives content edits elsewhere.
- An area's path includes the maths foundation nodes it depends on, so one path covers milestone 1.
- The template evaluator in `engine/` is a hand-written recursive descent parser, not `eval` or a library: the grammar
  must refuse exactly what the Python checker refuses, and the shared fixture tests that agreement case by case.
- The streak walks back day by day in my time zone; a freeze is only spent when a counting day lies behind the gap.
- Drizzle ORM 0.45 and drizzle-kit 0.31, the current stable releases, not the 1.0 release candidates the Drizzle docs
  now point at: a data layer should not sit on a release candidate.
- Data functions take `AppDatabase`, the sync Drizzle type both expo-sqlite and better-sqlite3 produce, so the tests
  run the real migrations and queries against in-memory SQLite instead of a mock. better-sqlite3 is a dev dependency only.
- Lessons, questions and sources are stored as id columns plus the full pack entry as JSON, so the content shape can
  grow without a migration.
- The sync cursor is the server's `seq` column (arrival order), not `answered_at`: a phone that was offline for a week
  pushes old answers late, and a time cursor would skip them on other devices.
- Push uses `insert ... on conflict do nothing`, so `answer_events` needs only select and insert policies. With no
  update or delete policy, the log is append only through the API.
- All event times are stored in UTC, so the text column sorts in time order.
- The content-packs bucket is public: the web demo loads content without a login, and the content is public anyway.
- The web build is always the demo (no Supabase client is created on web). Demo answers are made on first open from
  the installed content and stay in the browser.
- The database is opened with `openDatabaseAsync`: on web, `openDatabaseSync` throws until the SQLite worker loads.
  Checked by exporting the web build and loading it in Chromium.
- On the phone, content comes from `manifest.json` in the public `content-packs` bucket, derived from the Supabase
  URL, so no extra setting is needed. Until a pack is published there the manifest request fails, the error is logged,
  and the installed content stays as it is.
- Packs are published by CI (`content-publish` job on main) with `uv run content-publish`. It rebuilds each pack at
  its published version and uploads a new version only when the SHA-256 differs, so versions move only on real
  changes. The manifest goes up last, so it never lists a pack that is not there yet.
- Hermes has no `crypto.getRandomValues`, so the app installs the one from expo-crypto before making UUIDv7 ids.
- Questions are templates evaluated on the phone: params, derived values and an answer as small expressions. The
  app draws fresh numbers offline, and Python checks every template on hundreds of draws before it ships.
- The expression language is the shared subset of Python and JavaScript arithmetic, with `round` defined as half away
  from zero, so one string means the same number on both sides.
- `generate.mjs` inlines `$ref`s before calling `json-schema-to-zod`, which otherwise turns every ref into `z.any()`.
- Pydantic models are generated with `datamodel-code-generator` into `src/app/lib/schema/`, so the factory and the app
  read one JSON Schema. Array string items carry no `minLength`, because the generator would wrap each in a class.
- The maths foundation has 5 nodes: percentages, exponents and roots, geometric series, logarithms, and average returns.
  The last one (arithmetic versus geometric mean, volatility drag) is there because the ladder's simulation node needs
  it; the rest of basic statistics and calculus waits for an area that needs them.
- Maths lessons cite OpenStax books (CC BY 4.0), which allow reuse with attribution. The lessons are written fresh, not
  copied.
- The content checker counts lesson words on the Markdown source and allows 1,100, so tables and headings do not push
  a 1,000-word lesson over.
- Lessons use only the Markdown the app's lesson reader shows (headings to ###, paragraphs, one-line lists, bold,
  italic, pipe tables), and the checker rejects anything else, so a lesson cannot reach the phone half rendered.
- The personal finance ladder has 11 nodes, from compound growth to Monte Carlo and sequence risk. Its examples use
  round, generic rates and taxes (such as a flat 27%) so the maths stays separate from the Danish rules, which have
  their own nodes and sources.
- The Danish layer has 9 nodes: aktieindkomst, lager versus realisation, the ABIS list, the aktiesparekonto, PAL,
  ratepension and livrente, aldersopsparing, pension ages, and costs. Every rate and limit is cited to skat.dk,
  info.skat.dk, svmn.dk or borger.dk with the day it was checked, and all nodes are valid as of 2026-12-04.
- skat.dk and svmn.dk state no reuse licence, so the lessons use their facts only and copy no text. borger.dk allows
  reuse with attribution. Laws themselves are not protected by copyright (ophavsretsloven § 9).
- The 12 November 2026 tax agreement (higher aktiesparekonto cap, higher aktieindkomst limit) is described as a
  political agreement, not law. When the bills pass, aktieindkomst-tax, aktiesparekonto and their questions change.
- The kapitalindkomst rate depends on each person's income, so questions that need one state an assumed rate.
- ÅOP has been replaced since 2023 by the MiFID II and PRIIPs cost disclosures (Finans Danmark's guide), so the costs
  lesson teaches it as the old figure.
- Every template was also rendered by the engine's TypeScript evaluator (200 draws each) before the first content PR,
  so the Python checker and the app agree on the grammar.
- Lesson visuals are fenced ```visual blocks of YAML inside `lesson.md`, not a separate field in the pack: the picture
  sits where it is read, the pack builder copies the lesson as it is, and one JSON Schema checks it on both sides.
- Visuals are still pictures of the lesson's worked example. Sliders are opt-in per block (`interactive: true`), used
  only where moving a number teaches something a still picture cannot.
- The app parses visual blocks with the `yaml` package (pure JS, about 100 KB) and Zod, and leaves out a block it
  cannot read instead of breaking the lesson. The Python check refuses such a block before it ships.
- The Python check reads visual blocks with a YAML 1.2 loader and validates them strictly as JSON, as Zod does:
  PyYAML's 1.1 rules would pass `10_000` and `yes`, which the app reads as text and then drops.
- The slider is plain Views and the responder system, not a library: React Native has none built in, and one slider
  type did not justify a native dependency. It supports dragging on Android and the web, and the adjustable role for
  screen readers.
- Flow diagrams lay themselves out (ranks by longest path, loops routed outside the boxes), so content gives nodes and
  edges, never coordinates. Labels shrink from 12 dp to 9 dp when a word would not fit a narrow box.
- The web demo deploys to https://rungwise.expo.app from CI once the repository variable `EXPO_WEB_DEPLOY` is `true`
  and the `EXPO_TOKEN` secret is set. A run started by hand on `main` deploys without an app change, so the first
  deploy needs no dummy commit.
- The app look is mockup option A, "Ladder" (warm paper ground, the path as literal rungs, one dark Next rung card),
  picked over a dark trail and a light card list. The mockup is in `docs/design/`.
- NativeWind 4.2.7 with Tailwind 3, not NativeWind 5: 5 is a release candidate and its docs say it is not for
  production. All colours, radii and type sizes come from `app/src/theme/tokens.json`.
- Answer colour tokens are `correct` and `incorrect`, not `right` and `wrong`: a token called `right` makes Tailwind's
  `text-right` also set the colour.
- Right answers are green and wrong ones red. A ✓ or ✗ beside each checked option and the words "Right." and "Not
  quite." keep them apart for red-green colour blindness.
- Screens read through a small `LearningRepository` interface in `app/src/screen-data/`, served by sample data for
  now. Questions there are "presented" questions (template drawn, text rendered, options shuffled), so screens never
  see placeholders. Wiring them to the SQLite hooks and the engine's template evaluator is the next PR.
- A flatter version 2 of the look (white, hairlines, 4 px corners, one orange accent) was built and compared side
  by side; I kept version 1, which was better on every count.
- Lessons are longer than one screen: the lesson scrolls under a fixed header with a reading progress bar, and Start
  questions stays pinned at the bottom so it never needs a scroll to the end.
- Ordering is tap-to-place, not drag-and-drop: dragging is unreliable with one thumb on a moving train.
- A scenario question is right only when both the winner and the reason are right.
- Lesson Markdown is read by a small parser (headings, paragraphs, one-line lists, pipe tables, bold, italic), not a
  library: that is all the content format allows, and the Python checker rejects anything else.
- The stats screen draws bars as Views and the rank trend with `react-native-svg`. d3 waits until a chart needs axes.
- The checkpoint summary uses the engine's pass mark (8 of 10); whether a checkpoint counts as passed comes from
  `planPath` over the answer log.
- Screens read pack questions through `app/src/screen-data/present.ts`, which draws template values, evaluates the
  numeric answer and shuffles choices once, so a screen never sees a template.
- A practice sitting is 4 questions at the node's lowest unmastered depth that has questions, repeating them when
  there are fewer than 4: one clean sitting can then master a depth (3 of the last 4), and a node with no "remember"
  question does not stall there.
- Answers are logged with context "lesson" on a node's first sitting, "review" once the node has answers, and
  "checkpoint" inside a checkpoint.
- A checkpoint attempt holds its answers until all 10 are given and then writes them together. The engine judges a
  checkpoint in blocks of 10 answers, so a run left halfway would otherwise shift every later block and could pass or
  fail the wrong attempt. A run left halfway is written as lessons or reviews: it still counts towards mastery, not
  towards the checkpoint. This keeps the answer schema unchanged; an attempt id on each answer is the alternative if
  attempts ever need to be told apart some other way. If the app is killed mid-run, the held answers (at most 9) are
  lost; a checkpoint takes 2 to 3 minutes, so I accept that over voiding an attempt each time the phone switches app.
- A checkpoint attempt is always 10 questions: a node with no questions gives its place to another covered node's
  question, since a short attempt could never pass.
- The web demo serves every area's pack as static files next to the app (`uv run content-web` writes them to
  `app/public/content/` before the export), so it shows the full content with no backend. Versions continue from the
  live demo's manifest, so a browser replaces a pack only when its content changed. The bundled 8-node sample pack is
  the fallback when no packs are served, as in a local `expo start`.
- The first visit to the web demo imports 10 packs (2.8 MB) into SQLite in the browser, which took 16 to 30 seconds in
  a headless Chromium. Later visits open in under a second.
- The web build only opens SQLite when the page is cross-origin isolated (`Cross-Origin-Opener-Policy: same-origin`,
  `Cross-Origin-Embedder-Policy: credentialless`). Any static host for the demo must send both headers.

- Lesson formulas are TeX, rendered on the device by MathJax to SVG and drawn with react-native-svg: no WebView and
  no network, the same on Android and web, and lessons stay plain Markdown. KaTeX was the alternative, but it outputs
  HTML, which React Native can only show inside a WebView.
- MathJax is pinned at `mathjax-full` 3.2.2, not the v4 `@mathjax/src`: 3.2.2 is the version checked on Hermes, Metro
  and Jest here. The renderer refuses TeX over 500 characters, output over 2000 by 400 px and macro, spacing and link
  commands, since a pack is input from outside the app.
- The home screen shows one topic's areas; the current topic sits top left as its logo and name, and tapping it (or
  swiping in from the left edge) opens a drawer of topics with their progress. The last topic is remembered in
  localStorage (expo-sqlite's on the phone). Each area has its own path at `/area/<id>`. Topic progress counts a lesson
  once even when two of its areas share it.
- Screens below a path carry the area in the URL (`?area=`), so a finished sitting or checkpoint returns to its own
  path.
- Settings live in one JSON value in localStorage, parsed with Zod when read. "Unlock all lessons" only changes how
  the path shows locked lessons (as open); the engine still plans the next step and counts mastery as usual, so
  turning it off puts the path back exactly as it was. Checkpoints stay gated, since a checkpoint needs the engine
  to pick its questions.
- The AI area "Agent and workflow patterns" is written by hand now, ahead of the spec's milestone 3, as the finance
  content was; the factory can regenerate it later. 21 nodes in four sections, approved before writing.
- Every provider fact in the AI lessons (prices, limits, defaults) comes from the provider's current docs, cited in
  `sources.yaml`, and every AI node sets `validAsOf`, because these facts change every few months.
- Prices in lessons are written as USD, never with a dollar sign, which the lesson checker reads as maths.
- Numeric AI questions take prices as parameters in the prompt, so they stay correct when the price list changes.
- The "AI regulation and compliance" area cites the AI Act as consolidated after the Digital Omnibus on AI (Regulation
  (EU) 2026/1744), read article by article on the Commission's AI Act Service Desk, because older sources still show
  the pre-Omnibus high-risk dates. Proposed laws, such as the GDPR changes in the Digital Omnibus, are named as
  proposals and never taught as law.
- The theme is derived from one primary hue. `tokens.json` stays the palette at the default hue (42 degrees); any other
  hue turns every token's HSV hue by the same amount and keeps its saturation and value, so neutrals stay faintly
  tinted and the accent keeps its strength. Correct and incorrect keep green and red. Text on the accent is dark or
  white, whichever contrasts more. Twelve hue swatches rather than a free picker: one tap, and every choice works.
- The phone build is an APK from EAS Build, not a local Android Studio build: nothing to install on the laptop, and
  code changes go over the air, so the free 15 Android builds a month is far more than needed.
- The runtime version follows the app `version` (`appVersion` policy), not the `fingerprint` policy: one rule I can see
  (bump `version` for native changes) beats a hash that can differ between my Windows laptop and the build server.
- The home screens sit in a bottom tab bar (Ladder, Progress, Recap) from `expo-router/js-tabs`, which is plain
  JavaScript, so it ships over the air. Lessons, paths and practice still push over the tabs as full screens.
- A recap reuses the pack's questions instead of generating new ones at runtime: it covers only nodes I have answered,
  asks no deeper than the deepest level I reached on each, puts questions I have never answered first, takes turns
  between nodes, and redraws template numbers and option order. 8 questions a run. Answers count as reviews.
- Re-reading a lesson from a recap opens it in a modal over the run, so the run stays mounted and the question,
  including a chosen answer, is where I left it.
- The Progress tab is a draft: one row of dots per installed area, filled per mastered lesson.
- Each area in `content/areas.yaml` names its topic (finance or ai), and its pack carries the topic and title. The app
  files an installed area the catalogue does not list under that topic, so a new area needs no app change. The
  catalogue still places the maths foundation under both topics and lists areas that are coming soon. An app older
  than this change refuses packs with the new fields, so the app update goes out before the packs are republished.
- One passed sitting (3 of 4 right) opens the next rung: a node counts as passed once any depth level is mastered, so
  a node without remember questions is not stuck. I chose this over mastering apply first, which took 3 sittings per
  rung and made finishing a node look like nothing happened. Later sittings deepen a rung, shown as `2/5` on it.
- An area can name its sections in `areas.yaml` (title and start node); the pack carries them and the path shows each
  name below the section's first rung. Checkpoints still fall every 5 or 6 rungs, not at section ends.
- The app hands the engine its nodes in the order of the installed routes, so the path follows the order the content
  was written in. Before, the nodes came sorted by id, which broke ties alphabetically.
- The automated web walk (`pnpm qa:walk`) answers questions from an answer key the QA build renders in a hidden
  element, not by parsing the prompt: templated questions draw new numbers each time, so only the app knows the answer.
  The key is behind the build-time `EXPO_PUBLIC_QA` flag, so the public demo never carries it.
- The walk builds the packs with `content-web --fresh` and answers the pack URLs itself in Playwright, so it tests the
  packs the demo ships without the network, and a fresh browser starts every path at rung 1.
- The number pad has a sign key (±) beside the display: 14 numeric questions in 12 nodes can draw a negative answer (a
  loss, a negative real rate, a negative expected value), which the pad could not type before.
- Every Supabase request has a 30 s deadline and every pack download 60 s (`app/src/data/timed-fetch.ts`). React
  Native's Android networking has no timeout at all, so a request that stalled in a tunnel never settled, and the sync
  scheduler, which runs one sync at a time, waited on it until the app was killed.
- On start, the content update and sync run side by side, so a slow pack download on a weak signal does not hold back
  pushing the answers I gave offline.
- While the app is open and answers wait to be pushed, sync is retried every 60 s, so signal coming back mid-commute is
  used without leaving the screen. A timer, not a network listener: it needs no native module, so it ships over the
  air, and it costs one indexed read a minute.
- A fresh install that has never been online says lessons download the first time it has signal, instead of showing
  every area as "coming soon".
- Done rungs are green (the `correct` tokens) with a tick, the current rung keeps the accent, and open and locked rungs
  keep the neutral look. Green already means "right" in the app, and it stays green whatever primary hue I pick.
- Passing a sitting (3 of 4) or a checkpoint turns the done button green; pressing it gives a medium haptic tap, a 0.55 s
  chime and a bounce of the score card, then opens the path 420 ms later. A failed sitting leaves at once, with nothing.
- The chime is synthesised (two bell tones a fifth apart), so it has no licence to track. It mixes with other audio and
  stays silent when the phone is on silent.
- `expo-audio` is native, and the runtime version follows the app version, so an over the air update reaches builds
  without it. The code checks for the module before loading it: the colours, tap and bounce ship over the air, and the
  sound starts after the next `pnpm build:phone`.
- The done press after a pass is staged like a fighting game hit, in four beats. Wind-up, 1,000 ms, centred on where
  the finger landed: a white mark and ring at the tap, 3 rings and 12 sparks pulled in to it while the button glows,
  then from 42% of the way cracks grow out from the tap in 4 stages until they cross the whole button, with light in
  them, while the button trembles harder (up to 3 dp) and swells to 112% at the end. The screen dims to 45% black and
  leans in 3% over the whole wind-up, and the card is pulled down 24 dp and squashed to 120% by 65% in its last
  450 ms. The wind-up has no taps, so the impact's heavy tap lands alone (expo-haptics only has taps of a fixed
  strength, so a ramp of them blurs into the hit); a quiet crackle plays as the cracks start, and the whoosh ends on
  the hit. Impact, 2 frames of 50 ms: first black with a white card silhouette, 44 random speed lines,
  a starburst and white shards centred on the tap, then the same inverted, with a heavy tap and a sharp crack. The
  button is gone from the first frame and 22 green shards fly up and away from the tap for 800 ms. Release: the white
  frame fades as the flash (75% light, 40% dark, 240 ms), the card stretches to 70% by 150% and springs back, the
  screen kicks down 18 dp then shakes on a random, decaying 8-swing path (15 dp, 1.6 degrees), the card's edges split
  into pink and cyan for 90 ms, the score pops to 150%, the "Rung cleared!" banner slams in, and two confetti bursts go
  off 140 ms apart. The rays and confetti run at 35% speed for their first 25% (about 350 ms for the confetti, 475 ms for the rays), then catch up, so the
  hit reads as a slow-motion beat. Haptics: a success buzz plus a fading rumble of 4 taps over 340 ms; sound: the
  thud at 80% layered with the chime, and a crackle with a light tap for each firework.
- Light rays (10 bars, so 20 rays) fan out behind the card and turn 40 degrees as they fade. A fireworks show of 4
  shells bursts over the empty top of the screen, 170 to 200 ms apart at shuffled spots, each with 22 sparks. The path
  opens 3,400 ms after the press (700 ms with reduce motion, where only a 180 ms version of the taps plays).
- The tap position is the press's page position less where the summary sits in the window, measured again on the
  press, so it is right whichever child of the button was touched; without one it is the button's centre. The dim, the
  flash and the impact frames cover the whole window, so the zoomed screen never shows past their edges.
- The impact frames are pure black and white (light grey in the dark scheme) and last 100 ms in total, below the 3
  flashes a second that photosensitive guidance warns about, and reduce motion turns them off with the flash and every
  movement.
- Every confetti burst has its own shape (`BURSTS` in `app/src/components/confetti.tsx`): a fountain on arrival, a wide
  blast and a tall tower on the release, and a flat spray on the cleared rung. Per piece, the look (strip, rectangle,
  square, dot), size, colour, reach, drag, weight, flutter, launch time and fade are random, so no two bursts match.
- A second passed sitting on a rung says "Level up!" instead, and a checkpoint "Checkpoint cleared!".
- On the path, the rung just cleared is hidden for 250 ms, then stamps down from 160% in 140 ms with a heavy tap and a
  crack, kicks up 10 dust puffs from its lower corners, sends out a green ring and a small burst, and the rails beside
  it fill green from below. Every done rung has green rails, so the climb so far reads as one filled stretch. The
  sitting hands the rung over through a small module (`app/src/path/just-cleared.ts`), read once, so coming back to the
  path later is quiet.
- The thud (`app/assets/sounds/rung-impact.wav`, 15 KB) is synthesised like the chime: a 0.35 s pitch drop from 150 Hz
  to 45 Hz, a sub an octave below, and a 10 ms noise click. The whoosh (0.26 s of filtered noise rising in pitch and
  volume), the crack (0.14 s high-passed snap over a falling ping) and the firework crackle (0.45 s, 14 pops over hiss)
  are made the same way, so none has a licence to track.
- All of it uses React Native's `Animated` on the native driver, with every confetti piece reading one shared progress
  value, so it needs no new native module and ships over the air. Reduce motion turns off every movement and the flash,
  and keeps the taps and sounds.
- Settings has a Sound switch (on by default) and a Volume slider from 0 to 100 (default 60, the old fixed level). The
  slider is the plain-view one the lesson visuals use, moved to `components/`, so it needs no native module and ships
  over the air. It saves when the finger lifts and then plays the chime at the new level.
- The logo is an R whose stem is a ladder: two green done rungs and a yellow current rung, the colours the path uses.
  `pnpm icons` draws it once in `qa/src/icons.ts` and writes the SVG masters in `app/assets/brand/` and every PNG
  `app.json` names, so no icon file is edited by hand. Playwright renders them because `qa/` already has it.
- The app icon and Android background are the dark ground (`#1b1a17`), so the mark looks the same on every launcher.
  The splash follows the phone's mode: ink mark on `#f6f4ef`, cream mark on `#141310`. Icons and splash are native,
  so they arrive with the next `pnpm build:phone`, not over the air.
- Phone builds and over the air updates also run from GitHub Actions (`phone.yml`, started by hand), so they need
  neither the laptop nor a local Expo login. A build waits for Expo and skips a commit that already has a build, since
  the free plan has 15 Android builds a month.
- A fresh install opens on a front page (the ladder R logo, Get started, and Create account and Log in greyed out with a
  "coming soon" note), then two intro pages on rungs, checkpoints, sittings and reviews. It shows once: a
  `rungwise.welcomed` key in localStorage, kept apart from the settings so clearing one never resets the other.
- The account buttons open when the welcome screen is given account handlers, not through a separate flag, so there is
  no switch that can be on while the screens behind it are missing. All of it is JavaScript, so it ships over the air.
- All welcome and intro wording sits in `app/src/onboarding/copy.ts`, so it can change without touching layout.
- Management is a third topic, next to Finance and AI, with "Projects, costs and people" as its first area. It does
  not start from the maths foundation: its lessons give the one formula they need, so the route stays 18 rungs.
- Two new lesson visuals for it: `matrix` (a 2x2 grid with up to 8 placed items) and `lines` (up to 3 series over time,
  one of which may stop early, as actuals do against a plan). Flow diagrams gain the plain kinds `step` and
  `decision` and a `highlight` on boxes and arrows, so a management diagram does not borrow the AI kinds.
- The line chart puts the highlighted series' latest value in the legend, not on the picture, where it would collide
  with the other lines.
- `pnpm qa:visuals --areas <id>` saves one picture per lesson visual, light and dark, so new diagrams are checked by
  eye from the real web build rather than from the YAML.
- The project-management area has 18 rungs in 5 sections, weighted to cost and priorities (9 rungs) over people (4).
  Worked examples are Danish projects in kroner; every figure is cited, and invented example inputs are said to be so.
- Its lessons were written per section in parallel, then checked by a separate pass that recomputed every number,
  spot-checked figures against their sources and looked at every chart in light and dark.
- Choice lists are checked for answer cues (`app.lib.content.cues`): picking the longest option was right in 87% of
  1,550 multiple choice questions and 98% of scenario reasons, so I rewrote every list and now fail one whose right
  option is over 1.25 times the longest wrong one, and an area where the longest, shortest, only hedged or only
  unqualified option beats blind guessing by more than 15 points. After the rewrite the longest option is right in 20%.
- CI is one job per event (pull request: `checks`; push to `main`: `release`), skips branch pushes and main pushes that change no content or app code, and cancels superseded runs, because 4 days of 6 jobs on every push and pull request billed 2,055 minutes against a free 2,000 a month.
- Lessons double as work reference: a one-line `useWhen` and an optional card per rung, either a toolkit (a named,
  published method used as its source states it, cited) or an overview of a field, listed in a Notes tab. Cards are
  optional because a made-up framework is worse than none. Stars live in localStorage, like the settings, so no
  migration; sharing uses the system share sheet, so no new native module.
- The repo is under PolyForm Noncommercial 1.0.0, code and content alike, instead of MIT: anyone may learn from and
  reuse it for noncommercial work, and commercial use stays with me. Contributors grant me a licence to relicense their work
  (CONTRIBUTING.md), so the licence can change later without asking each of them.
- Flow diagrams route every arrow that skips a rank or points back through a lane outside the boxes, and every label sits on its own arrow, because labels floated above whole columns and long arrows ran through boxes in about 50 of 160 visuals. A Jest check lays out every lesson visual at 300, 340 and 380 dp and fails on any collision.
- Accounts for everyone before the Play release: Google or email and password, required before the path, no guest
  mode, because progress lives on the server and one shared log per phone would mix people.
- The app gates on an account remembered in localStorage (`rungwise.account`), not on the Supabase session: the access
  token expires after an hour and refreshing needs a signal, so a phone signed in once keeps working offline.
- Signing out deletes the phone's answers and sync cursor, so the next account starts clean; it pushes first and warns
  if answers would be lost. A session stored before accounts were required is adopted silently, so my phone keeps its
  progress.
- Google sign-in goes through Supabase OAuth in an in-app browser tab (PKCE, `rungwise://auth-callback`), not the
  native Google SDK: no SHA-1 fingerprints to register, so Play's app signing key needs no extra setup.
- Email confirmation and password reset use the 6-digit code from the email, not a link, so no deep link setup.
- Account deletion is `delete_my_account()`, a `security definer` SQL function; answers go with it by cascade.
- The privacy policy and the deletion page are routes of the web build (rungwise.expo.app/privacy and
  /delete-account), so they deploy with the demo and need no other hosting.
- `answer_events` caps every free-form column and takes at most 5,000 rows per account a day, so one account cannot
  fill the free 500 MB database now that sign-ups are open.
