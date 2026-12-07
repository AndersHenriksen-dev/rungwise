import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { type Browser, chromium, type Page } from "playwright";
import { type Pack, readPacks } from "./content.ts";
import { serveExport } from "./serve.ts";

/**
 * Screenshots of every screen at phone size, in light and dark, from the QA web export that `pnpm qa:walk` builds.
 * Run it from the repo root with `pnpm qa:shots`; the pictures land in `outputs/qa/shots/<scheme>/`. It is for
 * looking at layout and readability, so it checks nothing and only stops when a screen never shows.
 */

const REPO = resolve(import.meta.dirname, "../..");
const CONTENT_BASE = "https://rungwise.expo.app/content/";
const PACKS_DIR = join(REPO, "app", "public", "content");
const PORT = 8791;
const TIMEOUT_MS = 15_000;
const FIRST_OPEN_TIMEOUT_MS = 120_000;
/**
 * A Pixel 7 sized viewport, the phone I use. `--width` and `--height` change it: 360 x 640 at `--scale 3` gives the
 * 1080 x 1920 pictures the Play Store wants, which allows no ratio above 2:1.
 */
const VIEWPORT = { width: 412, height: 915 };

type Viewport = { readonly width: number; readonly height: number };
/** Question formats worth one picture each, as the pack names them. */
const FORMATS = ["multipleChoice", "numeric", "ordering", "scenario", "spotTheError"] as const;

type AnswerKey = { readonly id: string; readonly right: readonly string[]; readonly wrong: readonly string[] };
type Scheme = "light" | "dark";

async function openPage(browser: Browser, scheme: Scheme, scale: number, viewport: Viewport): Promise<Page> {
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: scheme });
  const page = await context.newPage();
  await page.route(`${CONTENT_BASE}**`, async (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop() ?? "";
    const body = await readFile(join(PACKS_DIR, name)).catch(() => undefined);
    await route.fulfill(body ? { status: 200, contentType: "application/json", body } : { status: 404 });
  });
  return page;
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function shoot(page: Page, folder: string, name: string): Promise<void> {
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(folder, `${name}.png`) });
  console.log(`  ${name}`);
}

async function goto(page: Page, path: string, waitFor: RegExp | string): Promise<void> {
  await page.goto(`http://127.0.0.1:${PORT}${path}`);
  const text = page.getByText(waitFor);
  const control = page.getByRole("button", { name: waitFor });
  await text.or(control).first().waitFor({ timeout: TIMEOUT_MS });
}

async function formatOf(page: Page, packs: readonly Pack[]): Promise<string> {
  const key = JSON.parse((await page.getByTestId("qa-answer-key").textContent()) ?? "{}") as AnswerKey;
  for (const pack of packs) {
    const question = pack.questions.find((q) => q.id === key.id) as { format?: string } | undefined;
    if (question) return question.format ?? "unknown";
  }
  return "unknown";
}

/** Answer the question on screen, right or wrong, and wait for the feedback. */
async function answer(page: Page, mode: "right" | "wrong"): Promise<void> {
  const key = JSON.parse((await page.getByTestId("qa-answer-key").textContent()) ?? "{}") as AnswerKey;
  for (const label of mode === "right" ? key.right : key.wrong) await button(page, label).first().click();
  await button(page, "Check").click();
  await page
    .getByText(/^(Right\.|Not quite\.)/)
    .first()
    .waitFor({ timeout: TIMEOUT_MS });
}

/** Walk sittings until every question format has a picture, before and after answering. */
async function shootQuestions(page: Page, folder: string, packs: readonly Pack[]): Promise<void> {
  const wanted = new Set<string>(FORMATS);
  let summaryShot = false;
  for (const pack of packs) {
    for (const nodeId of new Set(pack.questions.map((q) => q.nodeId))) {
      if (wanted.size === 0 && summaryShot) return;
      await page.goto(`http://127.0.0.1:${PORT}/practice/${nodeId}?area=${pack.area}`);
      for (let turn = 0; turn < 8; turn++) {
        const key = page.getByTestId("qa-answer-key");
        const summary = page.getByRole("heading").filter({ hasText: /^(Sitting done|Not this time)$/ });
        await key.or(summary).first().waitFor({ state: "attached", timeout: TIMEOUT_MS });
        if ((await key.count()) === 0) {
          if (!summaryShot) await shoot(page, folder, "40-sitting-summary");
          summaryShot = true;
          break;
        }
        const format = await formatOf(page, packs);
        const fresh = wanted.delete(format);
        if (fresh) await shoot(page, folder, `30-question-${format}`);
        await answer(page, turn % 2 === 0 ? "wrong" : "right");
        if (fresh) await shoot(page, folder, `31-feedback-${format}`);
        await button(page, "Continue").click();
        await button(page, "Continue").waitFor({ state: "detached", timeout: TIMEOUT_MS });
      }
    }
  }
}

async function shootScheme(
  browser: Browser,
  out: string,
  scheme: Scheme,
  scale: number,
  viewport: Viewport,
  packs: readonly Pack[],
) {
  const folder = join(out, scheme);
  await mkdir(folder, { recursive: true });
  console.log(`== ${scheme}`);
  const page = await openPage(browser, scheme, scale, viewport);
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await button(page, "Get started").waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
  await shoot(page, folder, "00-welcome");
  await button(page, "Get started").click();
  const finish = button(page, "Start climbing");
  for (let index = 1; (await finish.count()) === 0; index++) {
    await shoot(page, folder, `00-intro-${index}`);
    await button(page, "Next").click();
  }
  await shoot(page, folder, "00-intro-last");
  await finish.click();
  const topic = page.getByRole("button", { name: /^Current topic/ });
  await topic.waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
  await page.getByText(/./).first().waitFor();
  await shoot(page, folder, "01-home");
  await topic.click();
  await page.getByRole("button", { name: /^AI, / }).waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
  await shoot(page, folder, "02-topic-picker");
  await page.keyboard.press("Escape");

  for (const area of ["maths-foundation", "personal-finance-dk", "ai-regulation"]) {
    await goto(page, `/area/${area}`, /Start /);
    await shoot(page, folder, `10-area-${area}`);
  }

  const lessons: [string, string][] = [
    ["maths-foundation", packs.find((p) => p.area === "maths-foundation")?.route[0] ?? ""],
    ["personal-finance-dk", packs.find((p) => p.area === "personal-finance-dk")?.route[3] ?? ""],
    ["ai-regulation", packs.find((p) => p.area === "ai-regulation")?.route[0] ?? ""],
  ];
  for (const [area, nodeId] of lessons) {
    await goto(page, `/lesson/${nodeId}?area=${area}`, "Start questions");
    await shoot(page, folder, `20-lesson-${area}-top`);
    await page.mouse.move(VIEWPORT.width / 2, VIEWPORT.height / 2);
    await page.mouse.wheel(0, 700);
    await shoot(page, folder, `21-lesson-${area}-middle`);
    await page.mouse.wheel(0, 100_000);
    await shoot(page, folder, `22-lesson-${area}-end`);
  }

  await shootQuestions(page, folder, packs);

  for (const [path, name, text] of [
    ["/progress", "60-progress", /Progress/],
    ["/recap", "61-recap", /Recap/],
    ["/stats", "62-stats", /streak|Rank|rank/],
    ["/settings", "63-settings", /Settings|Theme|theme/],
  ] as const) {
    await goto(page, path, text);
    await shoot(page, folder, name);
  }
  await page.context().close();
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      out: { type: "string", default: join(REPO, "outputs", "qa") },
      scale: { type: "string", default: "1" },
      width: { type: "string", default: String(VIEWPORT.width) },
      height: { type: "string", default: String(VIEWPORT.height) },
      schemes: { type: "string", default: "light,dark" },
    },
  });
  const out = resolve(values.out);
  const scale = Number(values.scale);
  if (!(scale > 0)) throw new Error(`--scale must be a positive number, not ${values.scale}`);
  const viewport = { width: Number(values.width), height: Number(values.height) };
  if (!(viewport.width > 0 && viewport.height > 0)) throw new Error("--width and --height must be positive numbers");
  const schemes = values.schemes.split(",").map((scheme) => scheme.trim());
  const unknown = schemes.filter((scheme) => scheme !== "light" && scheme !== "dark");
  if (unknown.length > 0) throw new Error(`unknown schemes: ${unknown.join(", ")}; use light and dark`);
  const packs = await readPacks(PACKS_DIR);
  const server = await serveExport(join(out, "web"), PORT);
  const browser = await chromium.launch();
  try {
    for (const scheme of schemes as Scheme[]) {
      await shootScheme(browser, join(out, "shots"), scheme, scale, viewport, packs);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

await main();
