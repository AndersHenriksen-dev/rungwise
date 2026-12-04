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
