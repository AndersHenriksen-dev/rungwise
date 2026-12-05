import { type ContentSource, packContentSource } from "@/data";
import { SAMPLE_CONTENT_SOURCE } from "./sample-source";

/** Where the web build serves the packs that `uv run content-web` writes into `app/public/content/`. */
const WEB_MANIFEST_PATH = "/content/manifest.json";

/**
 * A source that reads `primary`, and `fallback` when the primary manifest cannot be read. The choice is made once per
 * manifest call, so every pack comes from the same source as the manifest that listed it.
 */
export function withFallback(primary: ContentSource, fallback: ContentSource): ContentSource {
  let chosen = primary;
  return {
    async manifest() {
      try {
        chosen = primary;
        return await primary.manifest();
      } catch (error: unknown) {
        console.warn("Content manifest failed, using the fallback", error);
        chosen = fallback;
        return fallback.manifest();
      }
    },
    pack: (entry) => chosen.pack(entry),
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
