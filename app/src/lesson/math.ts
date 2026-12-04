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

/** MathJax lays out with an ex of half an em. */
const EX_PER_EM = 0.5;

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

function exAttribute(svg: string, name: string): number {
  const match = new RegExp(`${name}="(-?[\\d.]+)ex"`).exec(svg);
  return match ? Number(match[1]) : 0;
}

function verticalAlign(svg: string): number {
  const match = /vertical-align:\s*(-?[\d.]+)ex/.exec(svg);
  return match ? -Number(match[1]) : 0;
}

/**
 * Render TeX to SVG at `fontSize` pixels. Returns `null` when MathJax cannot parse it, so the caller can show the TeX as
 * text instead of breaking the lesson. Results are cached by TeX, display mode and size.
 */
export function texToSvg(tex: string, display: boolean, fontSize: number): MathSvg | null {
  const key = `${display ? "D" : "I"}${fontSize}:${tex}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  let result: MathSvg | null = null;
  try {
    const node = document.convert(tex, { display });
    const svg = adaptor.innerHTML(node);
    if (!svg.includes("merror")) {
      const ex = fontSize * EX_PER_EM;
      result = {
        xml: svg,
        width: exAttribute(svg, "width") * ex,
        height: exAttribute(svg, "height") * ex,
        depth: verticalAlign(svg) * ex,
      };
    }
  } catch {
    result = null;
  }
  cache.set(key, result);
  return result;
}
