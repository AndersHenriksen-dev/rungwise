/** @jest-environment node */
import { type Fetch, fetchWithTimeout } from "./timed-fetch";

/** A fetch that never answers on its own, like a request stalled in a tunnel, but stops when its signal aborts. */
const stalled: Fetch = (_input, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
  });

describe("fetchWithTimeout", () => {
  afterEach(() => jest.useRealTimers());

  it("rejects a request that stalls past the deadline", async () => {
    jest.useFakeTimers();
    const request = fetchWithTimeout(1_000, stalled)("https://example.test");
    jest.advanceTimersByTime(1_000);
    await expect(request).rejects.toThrow("Request timed out after 1000 ms");
  });

  it("passes a response through when it arrives in time", async () => {
    const answer: Fetch = async () => new Response("ok");
    const response = await fetchWithTimeout(1_000, answer)("https://example.test");
    expect(await response.text()).toBe("ok");
  });

  it("still aborts when the caller's own signal does", async () => {
    const caller = new AbortController();
    const request = fetchWithTimeout(60_000, stalled)("https://example.test", { signal: caller.signal });
    caller.abort();
    await expect(request).rejects.toThrow("aborted");
  });
});
