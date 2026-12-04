import type { ContentSource } from "@/data";
import { SAMPLE_PACK } from "./sample-pack";

/**
 * A content source that serves the bundled sample pack, for the web demo until the real packs are published. It
 * needs no network, so the demo works offline and shows the same content to every visitor.
 */
export const SAMPLE_CONTENT_SOURCE: ContentSource = {
  manifest: async () => [{ area: SAMPLE_PACK.area, version: SAMPLE_PACK.version, url: "bundled", sha256: "" }],
  pack: async () => SAMPLE_PACK,
};
