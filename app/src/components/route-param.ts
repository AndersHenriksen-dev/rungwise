/**
 * The one string value of a route parameter. Expo Router hands back `string | string[] | undefined` for a URL that
 * anyone can type, so anything else is treated as missing.
 */
export function routeParam(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
