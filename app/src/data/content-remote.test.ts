import { manifestUrl } from "./content-remote";

describe("manifestUrl", () => {
  it("points at the public content-packs bucket, whatever the trailing slash", () => {
    const expected = "https://abc.supabase.co/storage/v1/object/public/content-packs/manifest.json";
    expect(manifestUrl("https://abc.supabase.co")).toBe(expected);
    expect(manifestUrl("https://abc.supabase.co/")).toBe(expected);
  });
});
