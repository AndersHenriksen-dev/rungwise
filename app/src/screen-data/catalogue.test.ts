import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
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

  it("lists every area in content/areas.yaml, so none lands under the wrong topic", () => {
    const areas = parse(readFileSync(join(__dirname, "../../../content/areas.yaml"), "utf8")) as { id: string }[];
    const listed = new Set(TOPICS.flatMap((topic) => topic.areas.map((area) => area.id)));
    expect(areas.map((area) => area.id).filter((id) => !listed.has(id))).toEqual([]);
  });
});

describe("areaTitle", () => {
  it("uses the listed title, else a readable form of the id", () => {
    expect(areaTitle("personal-finance-dk")).toBe("Personal finance (Denmark)");
    expect(areaTitle("sample-maths")).toBe("Money maths");
    expect(areaTitle("micro-economics")).toBe("Micro economics");
  });
});
