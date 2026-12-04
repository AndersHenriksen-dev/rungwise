import { texToSvg } from "./math";

describe("texToSvg", () => {
  it("renders a formula to SVG with a size in pixels", () => {
    const svg = texToSvg("FV = P \\times (1 + r)^n", false, 18);
    expect(svg?.xml.startsWith("<svg")).toBe(true);
    expect(svg?.width).toBeGreaterThan(50);
    expect(svg?.height).toBeGreaterThan(10);
  });

  it("renders the commands the lessons use", () => {
    for (const tex of [
      "\\frac{a}{b}",
      "\\text{kr}",
      "\\lim_{n \\to \\infty}",
      "\\lfloor x \\rfloor",
      "\\pm\\sigma\\,",
    ]) {
      expect(texToSvg(tex, false, 18)).not.toBeNull();
    }
    expect(texToSvg("\\begin{aligned} a &= b \\\\ &= c \\end{aligned}", true, 18)).not.toBeNull();
  });

  it("returns null for TeX it cannot parse", () => {
    expect(texToSvg("\\frac{a", false, 18)).toBeNull();
  });
});

describe("texToSvg sizing and limits", () => {
  it("sizes from the viewBox, so x squared at 18 px is about 18 px wide", () => {
    const svg = texToSvg("x^2", false, 18);
    expect(svg?.width).toBeCloseTo(18.2, 0);
    expect(svg?.height).toBeCloseTo(15.2, 0);
  });

  it("refuses TeX longer than 500 characters", () => {
    expect(texToSvg("x+".repeat(300), false, 18)).toBeNull();
  });

  it("refuses commands that draw arbitrary space or define macros", () => {
    for (const tex of ["\\rule{10000pt}{10000pt}", "\\hspace{5000pt}", "\\def\\x{y}", "\\newcommand{\\x}{y}"]) {
      expect(texToSvg(tex, false, 18)).toBeNull();
    }
  });

  it("refuses links and extension loading", () => {
    for (const tex of ["\\href{https://example.com}{x}", "\\url{https://example.com}", "\\require{html}"]) {
      expect(texToSvg(tex, false, 18)).toBeNull();
    }
  });

  it("refuses a formula taller than the screen allows", () => {
    expect(texToSvg("\\begin{matrix}".concat("a\\\\".repeat(40), "\\end{matrix}"), true, 18)).toBeNull();
  });
});
