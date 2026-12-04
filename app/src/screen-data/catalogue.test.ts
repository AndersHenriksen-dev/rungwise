import { areaTitle, MATHS_FOUNDATION, TOPICS } from "./catalogue";

describe("catalogue", () => {
  it("lists the spec's two topics, each starting from the shared maths foundation", () => {
    expect(TOPICS.map((topic) => topic.title)).toEqual(["Finance", "AI"]);
    expect(TOPICS.every((topic) => topic.areas[0] === MATHS_FOUNDATION)).toBe(true);
  });

  it("gives each area one id across topics", () => {
    const ids = TOPICS.flatMap((topic) => topic.areas.filter((area) => area !== MATHS_FOUNDATION).map((a) => a.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("areaTitle", () => {
  it("uses the listed title, else a readable form of the id", () => {
    expect(areaTitle("personal-finance-dk")).toBe("Personal finance (Denmark)");
    expect(areaTitle("sample-maths")).toBe("Money maths");
    expect(areaTitle("micro-economics")).toBe("Micro economics");
  });
});
