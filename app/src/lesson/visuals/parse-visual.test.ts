import { parseVisual } from "./parse-visual";

describe("parseVisual", () => {
  it("reads a block's YAML into a typed visual", () => {
    expect(parseVisual("type: lossRecovery\nloss: 0.3\nstart: 100000")).toEqual({
      type: "lossRecovery",
      loss: 0.3,
      start: 100_000,
    });
  });

  it("reads a flow with flow-style YAML lists", () => {
    const visual = parseVisual(
      "type: flow\nnodes:\n  - { id: a, label: A, kind: llm }\n  - { id: b, label: B, kind: end }\nedges:\n  - { from: a, to: b }",
    );
    expect(visual?.type).toBe("flow");
  });

  it("gives nothing back for YAML that does not parse or a shape the schema refuses", () => {
    expect(parseVisual("type: [lossRecovery")).toBeUndefined();
    expect(parseVisual("type: lossRecovery\nloss: 30")).toBeUndefined();
    expect(parseVisual("type: pie")).toBeUndefined();
    expect(parseVisual("")).toBeUndefined();
  });
});
