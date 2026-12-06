import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { type Browser, chromium, type Page } from "playwright";
import { leftovers, type Pack, readPacks, visualBlocks } from "./content.ts";
import { Findings, writeReport } from "./findings.ts";
import { serveExport } from "./serve.ts";

/**
 * The automated walk through the web build with every content pack loaded. Run it from the repo root with
 * `pnpm qa:walk`; the report lands in `outputs/qa/report.md`. It builds the packs and a QA web export (each question
 * carries its answer key in a hidden element), serves them, and drives Chromium through what I do on the phone:
 * read every lesson, answer sittings right and wrong, climb each path through its checkpoints, and open every tab.
 */

const REPO = resolve(import.meta.dirname, "../..");
/** Where the manifest lists the packs (`src/app/config/content/web.yaml`). The walk answers it from PACKS_DIR. */
const CONTENT_BASE = "https://rungwise.expo.app/content/";
/** Where `uv run content-web` writes the packs; the export copies them next to the app, manifest included. */
const PACKS_DIR = join(REPO, "app", "public", "content");
const PORT = 8790;
/** Longest a screen may take to show what the walk waits for. The first open imports every pack, so it gets more. */
const SCREEN_TIMEOUT_MS = 15_000;
const FIRST_OPEN_TIMEOUT_MS = 120_000;
/** A session longer than this is stuck, not long. Checkpoints are 10 questions, sittings 4. */
const MAX_SESSION_QUESTIONS = 20;
/** Extra steps beyond one per rung and checkpoint, for rungs the engine sends me back to. */
const EXTRA_PATH_STEPS = 5;
/** Checkpoints are steps too: one per section of at most 6 rungs, so a path needs about route / 6 more steps. */
const CHECKPOINT_SLACK = 6;
const SUMMARY_TITLES = ["Sitting done", "Checkpoint passed", "Not this time"];

type Options = { readonly out: string; readonly build: boolean; readonly areas: readonly string[] | undefined };

type AnswerKey = { readonly id: string; readonly right: readonly string[]; readonly wrong: readonly string[] };
type SessionResult = {
  readonly title: string;
  readonly score: string;
  readonly message: string;
  readonly ids: string[];
};

const stats: Record<string, number> = {
  areas: 0,
  "lessons opened": 0,
  "questions answered": 0,
  "distinct questions seen": 0,
  "sittings run": 0,
  "checkpoints run": 0,
  "path steps climbed": 0,
};
const seenQuestions = new Set<string>();

function run(command: string, args: readonly string[], env: Record<string, string> = {}): void {
  console.log(`$ ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd: REPO, stdio: "inherit", env: { ...process.env, ...env } });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed with ${result.status}`);
}

function buildSite(out: string): void {
  run("uv", ["run", "content-web", "--fresh"]);
  run(
    "pnpm",
    ["--filter", "@rungwise/app", "exec", "expo", "export", "--platform", "web", "--output-dir", join(out, "web")],
    { EXPO_PUBLIC_QA: "true" },
  );
}

async function openPage(browser: Browser, findings: Findings): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  page.on("pageerror", (error) =>
    findings.add({ severity: "bug", check: "page error", where: new URL(page.url()).pathname, message: error.message }),
  );
  page.on("console", (message) => {
    if (message.type() !== "error" && !message.text().includes("failed")) return;
    findings.add({
      severity: "bug",
      check: `console ${message.type()}`,
      where: new URL(page.url()).pathname,
      message: message.text().split("\n")[0]?.slice(0, 300) ?? "",
    });
  });
  await page.route(`${CONTENT_BASE}**`, async (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop() ?? "";
    const body = await readFile(join(PACKS_DIR, name)).catch(() => undefined);
    await route.fulfill(body ? { status: 200, contentType: "application/json", body } : { status: 404 });
  });
  return page;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function goto(page: Page, path: string): Promise<void> {
  await page.goto(`http://127.0.0.1:${PORT}${path}`);
}

async function checkText(findings: Findings, check: string, where: string, text: string): Promise<void> {
  for (const problem of leftovers(text)) findings.add({ severity: "content", check, where, message: problem });
}

// ---- Startup and the screens that only need to open -----------------------------------------------------------

async function checkStartup(page: Page, packs: readonly Pack[]): Promise<void> {
  await goto(page, "/");
  // A fresh browser is a fresh install: it meets the front page and the intro first.
  await button(page, "Get started").click({ timeout: FIRST_OPEN_TIMEOUT_MS });
  await button(page, "Next").click();
  await button(page, "Start climbing").click();
  const topic = page.getByRole("button", { name: /^Current topic/ });
  await topic.waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
  // Every pack is imported once the topic picker counts all their lessons; wait for the AI topic to show up.
  await topic.click();
  const total = packs.reduce((sum, pack) => sum + new Set(pack.route).size, 0);
  await page.getByRole("button", { name: /^AI, / }).waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
  console.log(`startup: ${packs.length} packs, ${total} route entries`);
}

async function checkTabs(page: Page, findings: Findings): Promise<void> {
  for (const [path, expect] of [
    ["/progress", /Progress/],
    ["/recap", /Recap/],
    ["/stats", /streak|Rank|rank/],
    ["/settings", /Settings|Theme|theme/],
  ] as const) {
    await goto(page, path);
    const ok = await page
      .getByText(expect)
      .first()
      .waitFor({ timeout: SCREEN_TIMEOUT_MS })
      .then(() => true)
      .catch(() => false);
    if (!ok) findings.add({ severity: "bug", check: "screen opens", where: path, message: `never showed ${expect}` });
    await checkText(findings, "screen text", path, await page.locator("body").innerText());
  }
}

// ---- Lessons ----------------------------------------------------------------------------------------------------

const checkedLessons = new Set<string>();

async function checkLessons(page: Page, findings: Findings, pack: Pack): Promise<void> {
  for (const lesson of pack.lessons) {
    if (checkedLessons.has(lesson.id)) continue;
    checkedLessons.add(lesson.id);
    const where = `/lesson/${lesson.nodeId}`;
    await goto(page, `${where}?area=${pack.area}`);
    const opened = await button(page, "Start questions")
      .waitFor({ timeout: SCREEN_TIMEOUT_MS })
      .then(() => true)
      .catch(() => false);
    if (!opened) {
      findings.add({ severity: "blocker", check: "lesson opens", where, message: "no Start questions button" });
      continue;
    }
    stats["lessons opened"] = (stats["lessons opened"] ?? 0) + 1;
    const text = await page.getByTestId("lesson-scroll").innerText();
    await checkText(findings, "lesson text", where, text);
    if (!text.includes(lesson.title)) {
      findings.add({ severity: "bug", check: "lesson title", where, message: `title "${lesson.title}" not shown` });
    }
    const expected = visualBlocks(lesson.body);
    const drawn = await page.getByTestId("lesson-scroll").locator('[role="img"]:not([aria-label*="\\\\"])').count();
    if (drawn < expected) {
      findings.add({
        severity: "content",
        check: "lesson visuals",
        where,
        message: `${expected} visual blocks in the lesson, ${drawn} drawn; a block the app cannot read is left out`,
      });
    }
  }
}

// ---- Sessions: sittings and checkpoints --------------------------------------------------------------------------

async function questionOrSummary(page: Page): Promise<"question" | "summary"> {
  const key = page.getByTestId("qa-answer-key");
  const summary = page.getByRole("heading").filter({ hasText: new RegExp(`^(${SUMMARY_TITLES.join("|")})$`) });
  await key.or(summary).first().waitFor({ state: "attached", timeout: SCREEN_TIMEOUT_MS });
  return (await key.count()) > 0 ? "question" : "summary";
}

async function answerOne(page: Page, findings: Findings, mode: "right" | "wrong", where: string): Promise<string> {
  const key = JSON.parse((await page.getByTestId("qa-answer-key").textContent()) ?? "{}") as AnswerKey;
  const at = `${where} ${key.id}`;
  seenQuestions.add(key.id);
  await checkText(findings, "question text", at, await page.locator("main, body").first().innerText());
  let taps = mode === "right" ? key.right : key.wrong;
  if (taps.length === 0) {
    findings.add({
      severity: "blocker",
      check: "answerable",
      where: at,
      message: "no right answer fits on the screen",
    });
    taps = key.wrong;
  }
  for (const label of taps) {
    const target = button(page, label).first();
    if ((await target.count()) === 0) {
      findings.add({ severity: "bug", check: "answer control", where: at, message: `no button labelled "${label}"` });
      continue;
    }
    await target.click();
  }
  await button(page, "Check").click();
  const feedback = page.getByText(/^(Right\.|Not quite\.)/).first();
  await feedback.waitFor({ timeout: SCREEN_TIMEOUT_MS });
  const graded = (await feedback.innerText()).startsWith("Right.") ? "right" : "wrong";
  if (graded !== mode) {
    findings.add({
      severity: "blocker",
      check: "grading",
      where: at,
      message: `answered ${mode} with ${JSON.stringify(taps)}, graded ${graded}`,
    });
  }
  stats["questions answered"] = (stats["questions answered"] ?? 0) + 1;
  await button(page, "Continue").click();
  // Wait for this card to go, so the next look at the screen never reads its answer key again.
  await button(page, "Continue").waitFor({ state: "detached", timeout: SCREEN_TIMEOUT_MS });
  return key.id;
}

async function runSession(
  page: Page,
  findings: Findings,
  mode: "right" | "wrong",
  where: string,
): Promise<SessionResult | undefined> {
  const ids: string[] = [];
  for (let turn = 0; turn <= MAX_SESSION_QUESTIONS; turn++) {
    const state = await questionOrSummary(page).catch(() => undefined);
    if (state === undefined) {
      findings.add({
        severity: "blocker",
        check: "session",
        where,
        message: "neither a question nor a summary showed",
      });
      return undefined;
    }
    if (state === "summary") {
      const title = await page.getByRole("heading").first().innerText();
      const body = await page.locator("body").innerText();
      const score = /(\d+) \/ (\d+)/.exec(body)?.[0] ?? "";
      const message =
        body
          .split(score)[1]
          ?.split("\n")
          .find((line) => line.trim() !== "") ?? "";
      return { title, score, message: message.trim(), ids };
    }
    ids.push(await answerOne(page, findings, mode, where));
  }
  findings.add({ severity: "blocker", check: "session", where, message: `no summary after ${MAX_SESSION_QUESTIONS}` });
  return undefined;
}

async function checkFailedSitting(page: Page, findings: Findings, pack: Pack, nodeId: string): Promise<void> {
  const where = `/practice/${nodeId}`;
  await goto(page, `${where}?area=${pack.area}`);
  const result = await runSession(page, findings, "wrong", where);
  stats["sittings run"] = (stats["sittings run"] ?? 0) + 1;
  if (result && !/passes a sitting/.test(result.message)) {
    findings.add({
      severity: "bug",
      check: "failed sitting",
      where,
      message: `all wrong, but said "${result.message}"`,
    });
  }
}

// ---- Climbing a path ----------------------------------------------------------------------------------------------

async function nextStep(page: Page): Promise<string | "complete" | undefined> {
  const start = page.getByRole("button", { name: /^Start / });
  const complete = page.getByText("Every rung climbed");
  const shown = await start
    .or(complete)
    .first()
    .waitFor({ timeout: SCREEN_TIMEOUT_MS })
    .then(() => true)
    .catch(() => false);
  if (!shown) return undefined;
  if ((await complete.count()) > 0) return "complete";
  return (await start.first().getAttribute("aria-label"))?.replace(/^Start /, "");
}

async function checkPathScreen(page: Page, findings: Findings, pack: Pack): Promise<void> {
  const where = `/area/${pack.area}`;
  const heading = await page.locator("body").innerText();
  if (pack.title && !heading.includes(pack.title)) {
    findings.add({ severity: "bug", check: "area title", where, message: `pack title "${pack.title}" not shown` });
  }
  if (heading.includes("Coming soon")) {
    findings.add({
      severity: "blocker",
      check: "path opens",
      where,
      message: "shows Coming soon for an installed pack",
    });
  }
  await checkText(findings, "path text", where, heading);
}

async function climb(page: Page, findings: Findings, pack: Pack): Promise<void> {
  const where = `/area/${pack.area}`;
  const maxSteps = pack.route.length * 2 + EXTRA_PATH_STEPS;
  let failedOnce = false;
  let openedAll = false;
  let previous = "";
  let repeats = 0;
  for (let step = 0; step < maxSteps; step++) {
    await goto(page, where);
    const next = await nextStep(page);
    if (step === 0) await checkPathScreen(page, findings, pack);
    if (next === undefined) {
      findings.add({
        severity: "blocker",
        check: "path next step",
        where,
        message: "no Start button and not complete",
      });
      return;
    }
    if (next === "complete") {
      console.log(`${pack.area}: path complete after ${step} steps`);
      return;
    }
    const body = await page.locator("body").innerText();
    const locked = await page.getByRole("button", { name: /, locked$/ }).count();
    console.log(`${pack.area} step ${step + 1}: ${next} (${locked} rungs locked)`);
    if (locked === 0 && !next.startsWith("Checkpoint") && !openedAll) {
      openedAll = true;
      stats["steps to open a whole path"] = Math.max(stats["steps to open a whole path"] ?? 0, step);
      if (step > pack.route.length + CHECKPOINT_SLACK) {
        findings.add({
          severity: "bug",
          check: "unlocking pace",
          where,
          message: `${step} sessions, all right, to open ${pack.route.length} rungs`,
        });
      }
      return;
    }
    const detail = `${next}|${body}`;
    repeats = detail === previous ? repeats + 1 : 0;
    previous = detail;
    if (repeats >= 2) {
      findings.add({
        severity: "blocker",
        check: "path moves on",
        where,
        message: `"${next}" stayed the next step after 3 passed sessions`,
      });
      return;
    }
    await page.getByRole("button", { name: `Start ${next}`, exact: true }).click();
    await page.waitForURL(/\/(lesson|checkpoint)\//, { timeout: SCREEN_TIMEOUT_MS });
    const url = new URL(page.url());
    if (url.pathname.startsWith("/checkpoint/")) {
      const result = await runSession(page, findings, "right", url.pathname);
      stats["checkpoints run"] = (stats["checkpoints run"] ?? 0) + 1;
      if (result && result.title !== "Checkpoint passed") {
        findings.add({
          severity: "blocker",
          check: "checkpoint",
          where: url.pathname,
          message: `all right, but "${result.title}" ${result.score}`,
        });
      }
    } else {
      const nodeId = url.pathname.split("/").pop() ?? "";
      if (!failedOnce) {
        failedOnce = true;
        await checkFailedSitting(page, findings, pack, nodeId);
        await goto(page, `${url.pathname}${url.search}`);
      }
      await button(page, "Start questions").click();
      const result = await runSession(page, findings, "right", `/practice/${nodeId}`);
      stats["sittings run"] = (stats["sittings run"] ?? 0) + 1;
      if (result && !/^Rung (passed|deepened)/.test(result.message)) {
        findings.add({
          severity: "blocker",
          check: "passed sitting",
          where: `/practice/${nodeId}`,
          message: `all right, but said "${result.message}"`,
        });
      }
    }
    stats["path steps climbed"] = (stats["path steps climbed"] ?? 0) + 1;
  }
  console.log(`${pack.area}: stopped after ${maxSteps} steps without completing the path`);
}

// ---- Main ---------------------------------------------------------------------------------------------------------

function options(): Options {
  const { values } = parseArgs({
    options: {
      out: { type: "string", default: join(REPO, "outputs", "qa") },
      "skip-build": { type: "boolean", default: false },
      areas: { type: "string" },
    },
  });
  return {
    out: resolve(values.out),
    build: !values["skip-build"],
    areas: values.areas?.split(",").map((area) => area.trim()),
  };
}

async function main(): Promise<number> {
  const opts = options();
  if (opts.build) buildSite(opts.out);
  const all = await readPacks(PACKS_DIR);
  const unknown = (opts.areas ?? []).filter((area) => !all.some((pack) => pack.area === area));
  if (unknown.length > 0) throw new Error(`unknown areas: ${unknown.join(", ")}`);
  const packs = all.filter((pack) => opts.areas === undefined || opts.areas.includes(pack.area));
  const findings = new Findings();
  const server = await serveExport(join(opts.out, "web"), PORT);
  const browser = await chromium.launch();
  try {
    const page = await openPage(browser, findings);
    await checkStartup(page, packs);
    for (const pack of packs) {
      console.log(`== ${pack.area}`);
      stats.areas = (stats.areas ?? 0) + 1;
      try {
        await checkLessons(page, findings, pack);
        await climb(page, findings, pack);
      } catch (error: unknown) {
        // One area that breaks the walk must not hide what the other areas would show.
        const message = error instanceof Error ? (error.message.split("\n")[0] ?? "") : String(error);
        findings.add({ severity: "blocker", check: "walk", where: `/area/${pack.area}`, message });
      }
    }
    await checkTabs(page, findings);
  } finally {
    stats["distinct questions seen"] = seenQuestions.size;
    await browser.close();
    server.close();
    await writeReport(opts.out, findings.items, stats);
  }
  console.log(`report: ${join(opts.out, "report.md")}`);
  return findings.count("blocker") + findings.count("bug") > 0 ? 1 : 0;
}

process.exitCode = await main();
