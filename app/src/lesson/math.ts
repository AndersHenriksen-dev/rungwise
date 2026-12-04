import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import "mathjax-full/js/input/tex/base/BaseConfiguration.js";
import "mathjax-full/js/input/tex/ams/AmsConfiguration.js";
import { mathjax } from "mathjax-full/js/mathjax.js";
import { SVG } from "mathjax-full/js/output/svg.js";

/**
 * TeX to SVG with MathJax, in plain JavaScript: no WebView, no network, the same on Android and web. MathJax sizes
 * its output in `ex`, which React Native cannot read, so sizes come back in pixels for a given font size.
 */

/** MathJax's TeX fonts have an x-height of 0.442 em, and it writes its `ex` sizes with that ratio. */
const EX_PER_EM = 0.442;

/** Lesson formulas are short. Longer TeX is refused before MathJax sees it, so a bad pack cannot stall the screen. */
const MAX_TEX_LENGTH = 500;
/** A formula larger than this in pixels is refused, so `\rule` or a huge `\hspace` cannot cover the lesson. */
const MAX_WIDTH = 2000;
const MAX_HEIGHT = 400;
/** Commands that define macros or draw arbitrary space. No lesson needs them, and they can blow up the layout. */
const BLOCKED_COMMANDS =
  /\\(?:def|newcommand|renewcommand|let|rule|hspace|hskip|kern|mkern|vspace|href|url|require)(?![a-zA-Z])/;

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
// fontCache "none" writes every glyph as a path in place, since react-native-svg's support for shared <use> glyphs varies.
const document = mathjax.document("", {
  InputJax: new TeX({ packages: ["base", "ams"] }),
  OutputJax: new SVG({ fontCache: "none" }),
});

/** A formula ready to draw: the SVG markup and its size in pixels. `depth` is how far it hangs below the baseline. */
export type MathSvg = { readonly xml: string; readonly width: number; readonly height: number; readonly depth: number };

const cache = new Map<string, MathSvg | null>();

/** The viewBox's width and height, in thousandths of an em. */
function viewBoxSize(svg: string): { width: number; height: number } | null {
  const match = /viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
  return match ? { width: Number(match[3]), height: Number(match[4]) } : null;
}

function verticalAlign(svg: string): number {
  const match = /vertical-align:\s*(-?[\d.]+)ex/.exec(svg);
  return match ? -Number(match[1]) : 0;
}

/**
 * Render TeX to SVG at `fontSize` pixels. Returns `null` when MathJax cannot parse it, or it is too long, too large or uses a blocked command, so the caller can show the TeX as
 * text instead of breaking the lesson. Results are cached by TeX, display mode and size.
 */
export function texToSvg(tex: string, display: boolean, fontSize: number): MathSvg | null {
  const key = `${display ? "D" : "I"}${fontSize}:${tex}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  let result: MathSvg | null = null;
  try {
    if (tex.length <= MAX_TEX_LENGTH && !BLOCKED_COMMANDS.test(tex)) {
      const svg = adaptor.innerHTML(document.convert(tex, { display }));
      const box = viewBoxSize(svg);
      if (box !== null && !svg.includes('data-mml-node="merror"')) {
        const width = (box.width / 1000) * fontSize;
        const height = (box.height / 1000) * fontSize;
        if (width <= MAX_WIDTH && height <= MAX_HEIGHT) {
          result = { xml: svg, width, height, depth: verticalAlign(svg) * fontSize * EX_PER_EM };
        }
      }
    }
  } catch {
    result = null;
  }
  cache.set(key, result);
  return result;
}
