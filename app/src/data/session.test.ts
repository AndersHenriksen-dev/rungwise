/** @jest-environment node */
import type { SupabaseClient } from "@supabase/supabase-js";
import { currentAccount, forgetAccount, rememberAccount } from "./account";
import { deviceId, listAnswers, recordAnswer } from "./answers";
import type { AppDatabase } from "./database";
import { adoptStoredSession, adoptUser, signOutHere } from "./session";
import { syncCursor, syncOnce } from "./sync";
import { createTestDatabase } from "./test-database";

function answer(db: AppDatabase): void {
  recordAnswer(db, {
    questionId: "q1",
    nodeId: "interest",
    depth: "remember",
    format: "multipleChoice",
    context: "review",
    correct: true,
  });
}

/** Just enough of a Supabase client for the session functions: a stored session and a local sign-out. */
function fakeClient(userId: string | undefined) {
  const signOut = jest.fn().mockResolvedValue({ error: null });
  const session = userId ? { user: { id: userId, email: "me@example.com" } } : null;
  const client = { auth: { getSession: async () => ({ data: { session } }), signOut } };
  return { client: client as unknown as SupabaseClient, signOut };
}

beforeEach(() => forgetAccount());

describe("adoptUser", () => {
  it("keeps the progress of a phone from before accounts", () => {
    const db = createTestDatabase();
    answer(db);
    adoptUser(db, { id: "u1", email: "me@example.com" });
    expect(listAnswers(db)).toHaveLength(1);
    expect(currentAccount()).toEqual({ userId: "u1", email: "me@example.com" });
  });

  it("starts a different account from an empty log", () => {
    const db = createTestDatabase();
    adoptUser(db, { id: "u1", email: "a@example.com" });
    answer(db);
    adoptUser(db, { id: "u1", email: "a@example.com" });
    expect(listAnswers(db)).toHaveLength(1);
    adoptUser(db, { id: "u2", email: "b@example.com" });
    expect(listAnswers(db)).toHaveLength(0);
    expect(currentAccount()?.userId).toBe("u2");
  });
});

describe("signOutHere", () => {
  it("drops the answers, the cursor and the account but keeps the device id", async () => {
    const db = createTestDatabase();
    const phone = deviceId(db);
    rememberAccount({ userId: "u1", email: "me@example.com" });
    answer(db);
    const pulled = listAnswers(db).map((event) => ({ seq: 7, event }));
    await syncOnce(db, { push: async () => {}, pullAfter: async () => pulled });
    expect(syncCursor(db)).toBe(7);
    const { client, signOut } = fakeClient("u1");
    await signOutHere(db, client);
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(listAnswers(db)).toHaveLength(0);
    expect(syncCursor(db)).toBe(0);
    expect(currentAccount()).toBeUndefined();
    expect(deviceId(db)).toBe(phone);
  });

  it("waits for a running sync, so its pull cannot land after the wipe", async () => {
    const db = createTestDatabase();
    adoptUser(db, { id: "u1", email: "a@example.com" });
    let finishRun = () => {};
    const run = new Promise<void>((resolve) => {
      finishRun = () => {
        answer(db);
        resolve();
      };
    });
    const signingOut = signOutHere(db, fakeClient("u1").client, { idle: () => run });
    finishRun();
    await signingOut;
    expect(listAnswers(db)).toHaveLength(0);
  });
});

describe("adoptStoredSession", () => {
  it("adopts a session stored before accounts were required", async () => {
    const db = createTestDatabase();
    await adoptStoredSession(db, fakeClient("u1").client);
    expect(currentAccount()?.userId).toBe("u1");
  });

  it("leaves a signed-out phone signed out", async () => {
    const db = createTestDatabase();
    await adoptStoredSession(db, fakeClient(undefined).client);
    expect(currentAccount()).toBeUndefined();
  });
});
