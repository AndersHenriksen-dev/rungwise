import { importPack, installedPackVersion, type PackToImport } from "./content-import";
import type { AppDatabase } from "./database";

/** One entry of the content manifest: the newest pack for an area and where to get it. */
export type ManifestEntry = {
  readonly area: string;
  readonly version: number;
  readonly url: string;
  readonly sha256: string;
};

/** Where content comes from. Supabase Storage over HTTP in the app, a fake in tests. */
export type ContentSource = {
  manifest(): Promise<readonly ManifestEntry[]>;
  pack(entry: ManifestEntry): Promise<PackToImport>;
};

/** What `updateContent` did for one area. */
export type AreaUpdate = { readonly area: string; readonly version: number; readonly result: "imported" | "skipped" };

/**
 * Bring every area up to the manifest: download each pack that is newer than the installed one and import it. A pack
 * that fails to download, verify or parse throws, and the areas before it stay imported; the next run retries the rest.
 *
 * @param now Returns the current time as an ISO string.
 */
export async function updateContent(
  db: AppDatabase,
  source: ContentSource,
  now: () => string = () => new Date().toISOString(),
): Promise<AreaUpdate[]> {
  const updates: AreaUpdate[] = [];
  for (const entry of await source.manifest()) {
    const installed = installedPackVersion(db, entry.area);
    if (installed !== undefined && installed >= entry.version) {
      updates.push({ area: entry.area, version: installed, result: "skipped" });
      continue;
    }
    const pack = await source.pack(entry);
    importPack(db, pack, now());
    updates.push({ area: entry.area, version: pack.version, result: "imported" });
  }
  return updates;
}

/** The pieces `httpContentSource` needs that live outside this module: parsing and hashing. */
export type HttpContentOptions = {
  readonly manifestUrl: string;
  readonly fetchText: (url: string) => Promise<string>;
  readonly sha256Hex: (text: string) => Promise<string>;
  readonly parseManifest: (raw: unknown) => readonly ManifestEntry[];
  readonly parsePack: (raw: unknown) => PackToImport;
};

/**
 * A content source over HTTP. Each pack is checked against the manifest's SHA-256 before it is parsed, so a truncated
 * download on a bad connection is rejected instead of imported. A relative pack URL is resolved against the manifest.
 */
export function httpContentSource(options: HttpContentOptions): ContentSource {
  return {
    async manifest() {
      return options.parseManifest(JSON.parse(await options.fetchText(options.manifestUrl)));
    },
    async pack(entry) {
      const text = await options.fetchText(new URL(entry.url, options.manifestUrl).toString());
      const hash = await options.sha256Hex(text);
      if (hash.toLowerCase() !== entry.sha256.toLowerCase()) {
        throw new Error(`Pack ${entry.area} v${entry.version} does not match its checksum`);
      }
      const pack = options.parsePack(JSON.parse(text));
      if (pack.area !== entry.area || pack.version !== entry.version) {
        throw new Error(`Pack ${entry.area} v${entry.version} holds ${pack.area} v${pack.version}`);
      }
      return pack;
    },
  };
}
