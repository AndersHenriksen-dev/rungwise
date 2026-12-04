/** @jest-environment node */
import {
  deviceId,
  insertEvents,
  listAnswers,
  markSynced,
  recordAnswer,
  toEngineAnswer,
  unsyncedAnswers,
} from "./answers";
import { createTestDatabase } from "./test-database";

const ANSWER = {
  questionId: "interest-q1",
  nodeId: "interest",
  depth: "apply",
  format: "numeric",
  context: "lesson",
  correct: true,
} as const;

describe("recordAnswer", () => {
  it("stores the answer with a UUIDv7 id, this device's id and a UTC time", () => {
    const db = createTestDatabase();
    const event = recordAnswer(db, { ...ANSWER, answeredAt: new Date("2026-12-04T08:15:00+01:00") });
    expect(event.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
    expect(event.deviceId).toBe(deviceId(db));
    expect(listAnswers(db)).toEqual([
      { ...ANSWER, id: event.id, deviceId: event.deviceId, answeredAt: "2026-12-04T07:15:00.000Z" },
    ]);
  });

  it("keeps the same device id across calls", () => {
    const db = createTestDatabase();
    expect(deviceId(db)).toBe(deviceId(db));
  });

  it("queues new answers for the push until they are marked synced", () => {
    const db = createTestDatabase();
    const first = recordAnswer(db, ANSWER);
    const second = recordAnswer(db, { ...ANSWER, correct: false });
    expect(unsyncedAnswers(db, 10).map((e) => e.id)).toEqual([first.id, second.id]);
    markSynced(db, [first.id], "2026-12-04T09:00:00.000Z");
    expect(unsyncedAnswers(db, 10).map((e) => e.id)).toEqual([second.id]);
  });
});

describe("insertEvents", () => {
  it("ignores an event it already holds, keeping the stored copy", () => {
    const db = createTestDatabase();
    const event = recordAnswer(db, ANSWER);
    insertEvents(db, [{ ...event, correct: false }], "2026-12-04T09:00:00.000Z");
    expect(listAnswers(db)).toEqual([event]);
    expect(unsyncedAnswers(db, 10)).toHaveLength(1);
  });

  it("lists answers in time order whatever offset they arrived with", () => {
    const db = createTestDatabase();
    const base = recordAnswer(db, ANSWER);
    insertEvents(
      db,
      [{ ...base, id: "0193a1b2-c3d4-7e5f-8a6b-7c8d9e0f1a2b", answeredAt: "2026-12-04T00:30:00+02:00" }],
      null,
    );
    expect(listAnswers(db)[0]?.answeredAt).toBe("2026-12-03T22:30:00.000Z");
  });
});

describe("toEngineAnswer", () => {
  it("turns the time into a Date and keeps a checkpoint id", () => {
    const db = createTestDatabase();
    const event = recordAnswer(db, { ...ANSWER, context: "checkpoint", checkpointId: "interest" });
    expect(toEngineAnswer(event)).toEqual({
      nodeId: "interest",
      depth: "apply",
      correct: true,
      answeredAt: new Date(event.answeredAt),
      context: "checkpoint",
      checkpointId: "interest",
    });
  });
});
