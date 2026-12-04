import { Text } from "react-native";

export const DISCLAIMER = "Education, not financial advice.";

/** The education-not-advice line the spec requires in the app (SPEC section 4). */
export function Disclaimer() {
  return <Text className="mt-2 text-center text-xs text-muted">{DISCLAIMER}</Text>;
}
