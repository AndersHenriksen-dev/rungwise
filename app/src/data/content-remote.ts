import { contentPackSchema, manifestSchema } from "@rungwise/schema";
import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import type { SupabaseSettings } from "./config";
import { type ContentSource, httpContentSource } from "./content-update";
import { fetchWithTimeout, PACK_TIMEOUT_MS } from "./timed-fetch";

/** The public Storage bucket the packs and the manifest are published to (supabase/migrations, the init migration). */
export const CONTENT_BUCKET = "content-packs";

/** Where the manifest lives in a Supabase project's public Storage. */
export function manifestUrl(supabaseUrl: string): string {
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${CONTENT_BUCKET}/manifest.json`;
}

const fetchPack = fetchWithTimeout(PACK_TIMEOUT_MS);

async function fetchText(url: string): Promise<string> {
  const response = await fetchPack(url);
  if (!response.ok) throw new Error(`GET ${url} answered ${response.status}`);
  return response.text();
}

/**
 * Content packs served over HTTP: the manifest at `url` and the packs it lists, parsed with the shared Zod schemas and
 * checked against the manifest's SHA-256.
 */
export function packContentSource(url: string): ContentSource {
  return httpContentSource({
    manifestUrl: url,
    fetchText,
    sha256Hex: (text) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text),
    parseManifest: (raw) => manifestSchema.parse(raw).packs,
    parsePack: (raw) => contentPackSchema.parse(raw),
  });
}

/** The app's content source: the manifest and packs in Supabase Storage. The bucket is public, so this needs no sign-in. */
export function supabaseContentSource(settings: SupabaseSettings): ContentSource {
  return packContentSource(manifestUrl(settings.url));
}
