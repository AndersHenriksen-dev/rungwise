/** @jest-environment node */
import { createHash } from "node:crypto";
import { installedPackVersion, type PackToImport } from "./content-import";
import { httpContentSource, type ManifestEntry, updateContent } from "./content-update";
import { createTestDatabase } from "./test-database";

const NOW = () => "2026-12-04T08:00:00.000Z";

function pack(area: string, version: number): PackToImport {
  return {
    area,
    version,
    validAsOf: "2026-12-01",
    route: [`${area}-node`],
    nodes: [{ id: `${area}-node`, title: "Node", area }],
    edges: [],
    lessons: [],
    questions: [],
    sources: [],
  };
}

const sha256Hex = async (text: string) => createHash("sha256").update(text).digest("hex");

function server(files: Record<string, string>) {
  return async (url: string) => {
    const body = files[url];
    if (body === undefined) throw new Error(`404 ${url}`);
    return body;
  };
}

async function entry(area: string, version: number, text: string): Promise<ManifestEntry> {
  return { area, version, url: `${area}-v${version}.json`, sha256: await sha256Hex(text) };
}

function source(files: Record<string, string>) {
  return httpContentSource({
    manifestUrl: "https://example.test/content/manifest.json",
    fetchText: server(files),
    sha256Hex,
    parseManifest: (raw) => (raw as { packs: ManifestEntry[] }).packs,
    parsePack: (raw) => raw as PackToImport,
  });
}

describe("updateContent over HTTP", () => {
  it("downloads and imports packs newer than the installed ones, and skips the rest", async () => {
    const db = createTestDatabase();
    const a1 = JSON.stringify(pack("a", 1));
    const b1 = JSON.stringify(pack("b", 1));
    const manifest = JSON.stringify({ packs: [await entry("a", 1, a1), await entry("b", 1, b1)] });
    const files = {
      "https://example.test/content/manifest.json": manifest,
      "https://example.test/content/a-v1.json": a1,
      "https://example.test/content/b-v1.json": b1,
    };
    expect((await updateContent(db, source(files), NOW)).map((u) => u.result)).toEqual(["imported", "imported"]);
    expect((await updateContent(db, source(files), NOW)).map((u) => u.result)).toEqual(["skipped", "skipped"]);
  });

  it("rejects a pack whose checksum does not match, importing nothing for it", async () => {
    const db = createTestDatabase();
    const good = JSON.stringify(pack("a", 1));
    const manifest = JSON.stringify({ packs: [await entry("a", 1, good)] });
    const files = {
      "https://example.test/content/manifest.json": manifest,
      "https://example.test/content/a-v1.json": good.slice(0, -5),
    };
    await expect(updateContent(db, source(files), NOW)).rejects.toThrow("checksum");
  });

  it("rejects a pack that is not the one the manifest names", async () => {
    const db = createTestDatabase();
    const wrong = JSON.stringify(pack("a", 2));
    const manifest = JSON.stringify({ packs: [await entry("a", 1, wrong)] });
    const files = {
      "https://example.test/content/manifest.json": manifest,
      "https://example.test/content/a-v1.json": wrong,
    };
    await expect(updateContent(db, source(files), NOW)).rejects.toThrow("holds a v2");
  });

  it("keeps the installed packs when the app starts with no signal", async () => {
    const db = createTestDatabase();
    const a1 = JSON.stringify(pack("a", 1));
    const files = {
      "https://example.test/content/manifest.json": JSON.stringify({ packs: [await entry("a", 1, a1)] }),
      "https://example.test/content/a-v1.json": a1,
    };
    await updateContent(db, source(files), NOW);
    await expect(updateContent(db, source({}), NOW)).rejects.toThrow("404");
    expect(installedPackVersion(db, "a")).toBe(1);
  });
});
