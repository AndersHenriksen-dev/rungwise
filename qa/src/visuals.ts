import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium, type Page } from "playwright";
import { readPacks } from "./content.ts";
import { serveExport } from "./serve.ts";

/**
 * One picture per lesson visual, light and dark, from the QA web export that `pnpm qa:walk` builds. Run it from the
 * repo root with `pnpm qa:visuals --areas <id,...>`; the pictures land in `outputs/qa/visuals/<scheme>/` as
 * `<node>-<n>.png`. It is for checking new lessons' diagrams and charts by eye, so it checks nothing itself.
 */

const REPO = resolve(import.meta.dirname, "../..");
const CONTENT_BASE = "https://rungwise.expo.app/content/";
const PACKS_DIR = join(REPO, "app", "public", "content");
const PORT = 8792;
const FIRST_OPEN_TIMEOUT_MS = 120_000;
const TIMEOUT_MS = 15_000;
/** A Pixel 7 sized viewport, the phone I use. */
const VIEWPORT = { width: 412, height: 915 };
/** The accessibility labels the visual components start with, which is how a picture is told from other images. */
/** The topic picker's names, which show once a topic's packs are imported. A pack without a topic sits under the first. */
const TOPIC_TITLES: Readonly<Record<string, string>> = { finance: "Finance", ai: "AI", management: "Management" };
const VISUAL_LABEL = /^(Diagram|Bar chart|Line chart|Matrix of|Loss|Growth|Discount)/;

async function shootLesson(page: Page, folder: string, area: string, nodeId: string): Promise<number> {
  await page.goto(`http://127.0.0.1:${PORT}/lesson/${encodeURIComponent(nodeId)}?area=${encodeURIComponent(area)}`);
  await page.getByText("Start questions").first().waitFor({ timeout: TIMEOUT_MS });
  const visuals = page.getByRole("img", { name: VISUAL_LABEL });
  const count = await visuals.count();
  for (let index = 0; index < count; index++) {
    // The card around the picture holds the caption and any legend, which belong in the check too.
    const card = visuals.nth(index).locator("xpath=..");
    await card.scrollIntoViewIfNeeded();
    await card.screenshot({ path: join(folder, `${nodeId}-${index + 1}.png`) });
  }
  return count;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      out: { type: "string", default: join(REPO, "outputs", "qa") },
      areas: { type: "string" },
    },
  });
  const out = resolve(values.out);
  const wanted = values.areas?.split(",").map((area) => area.trim());
  const packs = (await readPacks(PACKS_DIR)).filter((pack) => wanted === undefined || wanted.includes(pack.area));
  if (!existsSync(join(out, "web", "index.html")))
    throw new Error(`no web export in ${out}/web: run pnpm qa:walk first`);
  const topics = [...new Set(packs.map((pack) => TOPIC_TITLES[pack.topic ?? ""] ?? "Finance"))];
  const server = await serveExport(join(out, "web"), PORT);
  const browser = await chromium.launch();
  try {
    for (const scheme of ["light", "dark"] as const) {
      const folder = join(out, "visuals", scheme);
      await mkdir(folder, { recursive: true });
      const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2, colorScheme: scheme });
      const page = await context.newPage();
      await page.route(`${CONTENT_BASE}**`, async (route) => {
        const name = new URL(route.request().url()).pathname.split("/").pop() ?? "";
        const body = await readFile(join(PACKS_DIR, name)).catch(() => undefined);
        await route.fulfill(body ? { status: 200, contentType: "application/json", body } : { status: 404 });
      });
      await page.goto(`http://127.0.0.1:${PORT}/`);
      // A fresh browser is a fresh install: past the front page and the intro, then wait for every pack to import.
      await page.getByRole("button", { name: "Get started", exact: true }).click({ timeout: FIRST_OPEN_TIMEOUT_MS });
      await page.getByRole("button", { name: "Skip", exact: true }).click();
      const topic = page.getByRole("button", { name: /^Current topic/ });
      await topic.click({ timeout: FIRST_OPEN_TIMEOUT_MS });
      for (const title of topics) {
        await page.getByRole("button", { name: new RegExp(`^${title}, `) }).waitFor({ timeout: FIRST_OPEN_TIMEOUT_MS });
      }
      for (const pack of packs) {
        for (const nodeId of pack.route) {
          const count = await shootLesson(page, folder, pack.area, nodeId);
          console.log(`${scheme} ${pack.area}/${nodeId}: ${count}`);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

await main();
