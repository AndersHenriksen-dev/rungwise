import type { ContentSource, ManifestEntry } from "@/data";
import { withFallback } from "./demo-source";

const entry = (area: string): ManifestEntry => ({ area, version: 1, url: `${area}.json`, sha256: "" });

function fakeSource(area: string, fails = false): ContentSource & { packs: string[] } {
  const packs: string[] = [];
  return {
    packs,
    manifest: async () => {
      if (fails) throw new Error("GET manifest.json answered 404");
      return [entry(area)];
    },
    pack: async (e) => {
      packs.push(e.area);
      throw new Error("not needed");
    },
  };
}

describe("withFallback", () => {
  it("reads the primary source when its manifest loads", async () => {
    const primary = fakeSource("full");
    const fallback = fakeSource("sample");
    const source = withFallback(primary, fallback);
    const [listed] = await source.manifest();
    expect(listed).toEqual(entry("full"));
    if (listed) await source.pack(listed).catch(() => undefined);
    expect(primary.packs).toEqual(["full"]);
    expect(fallback.packs).toEqual([]);
  });

  it("uses the fallback for the manifest and its packs when the primary manifest fails", async () => {
    const primary = fakeSource("full", true);
    const fallback = fakeSource("sample");
    const source = withFallback(primary, fallback);
    const [listed] = await source.manifest();
    expect(listed).toEqual(entry("sample"));
    if (listed) await source.pack(listed).catch(() => undefined);
    expect(fallback.packs).toEqual(["sample"]);
    expect(primary.packs).toEqual([]);
  });
});
