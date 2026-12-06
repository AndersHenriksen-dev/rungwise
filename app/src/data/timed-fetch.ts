/**
 * How long one Supabase request (sign-in, push, pull) may take. React Native's Android networking sets no timeout at
 * all, so a request that stalls in a tunnel would otherwise wait forever and hold up every sync after it.
 */
export const REQUEST_TIMEOUT_MS = 30_000;

/** How long the manifest or one content pack may take to download. Packs are larger than a sync batch. */
export const PACK_TIMEOUT_MS = 60_000;

/** A `fetch` that gives up after `timeoutMs`, as the shape both `fetch` and Supabase's `global.fetch` option take. */
export type Fetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/**
 * Wrap `fetch` so a request that has not finished within `timeoutMs` is aborted and rejects with a clear error. A
 * signal the caller passes still aborts the request. On React Native, `fetch` resolves only once the whole body is
 * downloaded, so the deadline covers the body too; in a browser it covers the request up to the response headers.
 *
 * @param fetchImpl The `fetch` to wrap; a parameter so tests can pass one that never answers.
 */
export function fetchWithTimeout(timeoutMs: number, fetchImpl: Fetch = (input, init) => fetch(input, init)): Fetch {
  return async (input, init) => {
    const controller = new AbortController();
    const outer = init?.signal;
    const forward = () => controller.abort();
    if (outer?.aborted) controller.abort();
    outer?.addEventListener("abort", forward);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    try {
      return await fetchImpl(input, { ...init, signal: controller.signal });
    } catch (error) {
      if (timedOut) throw new Error(`Request timed out after ${timeoutMs} ms`);
      throw error;
    } finally {
      clearTimeout(timer);
      outer?.removeEventListener("abort", forward);
    }
  };
}
