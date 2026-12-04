import { depthLevelSchema } from "./index";

describe("depthLevelSchema", () => {
  it("accepts a Bloom level", () => {
    expect(depthLevelSchema.parse("apply")).toBe("apply");
  });

  it("rejects anything else", () => {
    expect(depthLevelSchema.safeParse("create").success).toBe(false);
  });
});
