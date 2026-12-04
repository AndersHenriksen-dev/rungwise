import type { AnswerEvent } from "@rungwise/schema";
import { fromRemoteRow, toRemoteRow } from "./supabase-remote";

const EVENT: AnswerEvent = {
  id: "0193a1b2-c3d4-7e5f-8a6b-7c8d9e0f1a2b",
  questionId: "q1",
  nodeId: "interest",
  depth: "evaluate",
  format: "scenario",
  context: "checkpoint",
  checkpointId: "interest",
  correct: false,
  answeredAt: "2026-12-04T07:15:00.000Z",
  deviceId: "phone",
  response: { choice: 2 },
};

describe("Supabase row mapping", () => {
  it("round-trips an event through its table row", () => {
    expect(fromRemoteRow({ seq: 7, ...toRemoteRow(EVENT) })).toEqual({ seq: 7, event: EVENT });
  });

  it("drops null optional columns instead of passing nulls on", () => {
    const { checkpointId: _c, response: _r, ...plain } = EVENT;
    const row = { seq: 1, ...toRemoteRow(plain) };
    expect(fromRemoteRow(row).event).toEqual(plain);
  });

  it("accepts the +00:00 offset Postgres returns", () => {
    const row = { seq: 1, ...toRemoteRow(EVENT), answered_at: "2026-12-04T07:15:00+00:00" };
    expect(fromRemoteRow(row).event.answeredAt).toBe("2026-12-04T07:15:00+00:00");
  });

  it("rejects a row with a depth the schema does not know", () => {
    expect(() => fromRemoteRow({ seq: 1, ...toRemoteRow(EVENT), depth: "create" })).toThrow();
  });
});
