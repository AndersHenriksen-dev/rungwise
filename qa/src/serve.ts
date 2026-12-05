import { readFile, stat } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { extname, join, normalize } from "node:path";

/** Content types for the files an Expo web export holds. */
const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
};

/**
 * The headers expo-sqlite needs on the web (SharedArrayBuffer), the same ones `app.json` gives the dev server and
 * Expo Hosting.
 */
const ISOLATION_HEADERS = {
  "Cross-Origin-Embedder-Policy": "credentialless",
  "Cross-Origin-Opener-Policy": "same-origin",
};

async function isFile(path: string): Promise<boolean> {
  return stat(path).then(
    (s) => s.isFile(),
    () => false,
  );
}

/**
 * Find the file for a request path in a static Expo export: the file itself, `<path>.html`, `<path>/index.html`, or
 * the dynamic route page (`lesson/[nodeId].html`) for one parameter segment.
 */
async function resolveFile(root: string, urlPath: string): Promise<string | undefined> {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const direct = join(root, clean);
  if (!direct.startsWith(root)) return undefined;
  for (const candidate of [direct, `${direct}.html`, join(direct, "index.html")]) {
    if (await isFile(candidate)) return candidate;
  }
  const parent = join(direct, "..");
  const { readdir } = await import("node:fs/promises");
  const dynamic = (await readdir(parent).catch(() => [])).find((name) => /^\[[^\]]+\]\.html$/.test(name));
  return dynamic ? join(parent, dynamic) : undefined;
}

/** Serve an Expo web export on localhost with the isolation headers. Resolves once it is listening. */
export async function serveExport(root: string, port: number): Promise<Server> {
  const server = createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    const file = await resolveFile(root, path);
    if (!file) {
      response.writeHead(404, ISOLATION_HEADERS).end("not found");
      return;
    }
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    response.writeHead(200, { ...ISOLATION_HEADERS, "Content-Type": type }).end(await readFile(file));
  });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return server;
}
