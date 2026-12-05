import { type ContentSource, type ManifestEntry, packContentSource } from "@/data";
import { SAMPLE_CONTENT_SOURCE } from "./sample-source";

/** Where the web build serves the packs that `uv run content-web` writes into `app/public/content/`. */
const WEB_MANIFEST_PATH = "/content/manifest.json";

/**
 * A source that reads `primary`, and `fallback` when the primary manifest cannot be read. Each entry remembers the
 * source whose manifest listed it, so its pack comes from the same place even when two updates overlap.
 */
export function withFallback(primary: ContentSource, fallback: ContentSource): ContentSource {
  const owners = new WeakMap<ManifestEntry, ContentSource>();
  const remember = (source: ContentSource, entries: readonly ManifestEntry[]) => {
    for (const entry of entries) owners.set(entry, source);
    return entries;
  };
  return {
    async manifest() {
      try {
        return remember(primary, await primary.manifest());
      } catch (error: unknown) {
        console.warn("Content manifest failed, using the fallback", error);
        return remember(fallback, await fallback.manifest());
      }
    },
    pack: (entry) => (owners.get(entry) ?? primary).pack(entry),
  };
}

/**
 * The demo's content: on the web, the full packs served next to the app, falling back to the bundled sample pack when
 * they are missing (a local `expo start` without `content-web`); elsewhere, the sample pack.
 *
 * @param origin The page origin on the web, such as `https://rungwise.expo.app`; undefined on a phone.
 */
export function demoContentSource(origin: string | undefined): ContentSource {
  if (!origin) return SAMPLE_CONTENT_SOURCE;
  return withFallback(packContentSource(new URL(WEB_MANIFEST_PATH, origin).toString()), SAMPLE_CONTENT_SOURCE);
}
