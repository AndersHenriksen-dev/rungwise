import { areaParam, itemHref, nextHref, pathHref } from "./next-item";

describe("area links", () => {
  it("keeps a slug and refuses anything else", () => {
    expect(areaParam("personal-finance-dk")).toBe("personal-finance-dk");
    for (const value of [undefined, "", "../stats", "a/b", "x&nodeId=y", "a#b", "A", "-a", "a--b"]) {
      expect(areaParam(value)).toBeUndefined();
    }
  });

  it("links to an area's path, or home for a bad id", () => {
    expect(pathHref("maths-foundation")).toBe("/area/maths-foundation");
    expect(pathHref("../stats")).toBe("/");
    expect(pathHref(undefined)).toBe("/");
  });

  it("carries a valid area and drops a bad one", () => {
    expect(
      nextHref({ kind: "checkpoint", id: "cp-1", title: "Checkpoint", questionNodeIds: [] }, "maths-foundation"),
    ).toBe("/checkpoint/cp-1?area=maths-foundation");
    expect(
      itemHref({ kind: "lesson", id: "n-1", title: "Lesson", status: "open", level: 0, steps: 0, due: false }, "x&y=1"),
    ).toBe("/lesson/n-1");
  });
});
