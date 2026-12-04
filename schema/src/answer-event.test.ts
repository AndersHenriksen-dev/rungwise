import { answerEventSchema } from "./index";

const VALID = {
  id: "0193a1b2-c3d4-7e5f-8a6b-7c8d9e0f1a2b",
  questionId: "compound-interest-q1",
  nodeId: "compound-interest",
  depth: "apply",
  format: "numeric",
  context: "lesson",
  correct: true,
  answeredAt: "2026-12-04T08:15:00+01:00",
  deviceId: "phone",
};

describe("answerEventSchema", () => {
  it("accepts a complete answer", () => {
    expect(answerEventSchema.parse(VALID)).toEqual(VALID);
  });

  it("rejects an id that is not a UUIDv7", () => {
    const v4 = "0193a1b2-c3d4-4e5f-8a6b-7c8d9e0f1a2b";
    expect(answerEventSchema.safeParse({ ...VALID, id: v4 }).success).toBe(false);
  });

  it("rejects a time without a time zone", () => {
    expect(answerEventSchema.safeParse({ ...VALID, answeredAt: "2026-12-04T08:15:00" }).success).toBe(false);
  });

  it("rejects unknown fields, so a typo never reaches the log", () => {
    expect(answerEventSchema.safeParse({ ...VALID, corect: true }).success).toBe(false);
  });
});
