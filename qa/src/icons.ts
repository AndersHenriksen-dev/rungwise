import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Page } from "playwright";

/**
 * Draws the Rungwise mark and exports every icon file the Expo app uses, so the PNGs in `app/assets/` are rebuilt
 * from one drawing. The mark is an R whose stem is a ladder: two done rungs in green and the current rung in yellow,
 * the same meaning the colours have on the path.
 */

const ASSETS = join(import.meta.dirname, "..", "..", "app", "assets");

/** Colours from `app/src/theme/tokens.json`: ink and ground for each mode, plus `correct` and `accent`. */
const ON_DARK = { letter: "#f3efe6", done: "#4ade80", current: "#e9b949" };
const ON_LIGHT = { letter: "#1b1a17", done: "#15803d", current: "#e9b949" };
const MONO = { letter: "#ffffff", done: "#ffffff", current: "#ffffff" };
const DARK_GROUND = "#1b1a17";

/** The mark's share of each canvas. The Android share keeps it inside the 66% safe circle of an adaptive icon. */
const ICON_SHARE = 0.74;
const ADAPTIVE_SHARE = 0.5;
const FAVICON_SHARE = 0.9;

type MarkColors = { letter: string; done: string; current: string };

/** The mark on a 200 by 200 grid, centred, with a transparent background. */
function markSvg(colors: MarkColors): string {
  const rungs = [148, 111, 74]
    .map((y, i) => {
      const fill = i === 2 ? colors.current : colors.done;
      return `<rect x="58" y="${y - 6.5}" width="26" height="13" fill="${fill}"/>`;
    })
    .join("");
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img"><title>Rungwise</title>',
    `<g fill="none" stroke="${colors.letter}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">`,
    '<path d="M50 36 V164"/><path d="M92 36 V164"/>',
    '<path d="M92 36 H118 A34 34 0 0 1 118 104 H92"/><path d="M116 104 L152 164"/>',
    `</g>${rungs}</svg>`,
  ].join("");
}

/** An HTML page that draws the mark at `share` of a square canvas, on `ground` or on nothing. */
function canvasHtml(size: number, mark: string, share: number, ground?: string, radius = 0): string {
  const inner = Math.round(size * share);
  const background = ground ? `background:${ground};border-radius:${radius}px;` : "";
  return `<html><body style="margin:0;background:transparent">
<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;${background}">
<div style="width:${inner}px;height:${inner}px">${mark.replace("<svg ", '<svg width="100%" height="100%" ')}</div>
</div></body></html>`;
}

/** Screenshot `html` into `app/assets/<file>`. Opaque files carry no alpha channel, which the iOS icon must not have. */
async function render(page: Page, file: string, size: number, html: string, opaque = false): Promise<void> {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html);
  await page.screenshot({ path: join(ASSETS, file), omitBackground: !opaque });
  console.log(`wrote app/assets/${file}`);
}

/** Write the SVG masters and every PNG named in `app/app.json`. */
async function main(): Promise<void> {
  await mkdir(join(ASSETS, "brand"), { recursive: true });
  const masters = { "mark-on-dark.svg": ON_DARK, "mark-on-light.svg": ON_LIGHT, "mark-mono.svg": MONO };
  for (const [name, colors] of Object.entries(masters)) {
    await writeFile(join(ASSETS, "brand", name), `${markSvg(colors)}\n`);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const dark = markSvg(ON_DARK);
  await render(page, "icon.png", 1024, canvasHtml(1024, dark, ICON_SHARE, DARK_GROUND), true);
  await render(page, "android-icon-foreground.png", 1024, canvasHtml(1024, dark, ADAPTIVE_SHARE));
  await render(page, "android-icon-background.png", 1024, canvasHtml(1024, "", 0, DARK_GROUND), true);
  await render(page, "android-icon-monochrome.png", 1024, canvasHtml(1024, markSvg(MONO), ADAPTIVE_SHARE));
  await render(page, "splash-icon.png", 1024, canvasHtml(1024, markSvg(ON_LIGHT), 1));
  await render(page, "splash-icon-dark.png", 1024, canvasHtml(1024, dark, 1));
  await render(page, "favicon.png", 48, canvasHtml(48, dark, FAVICON_SHARE, DARK_GROUND, 11));
  await browser.close();
}

await main();
