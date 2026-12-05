import type { ReactNode } from "react";
import { View } from "react-native";
import { type Edge, SafeAreaView } from "react-native-safe-area-context";

const ALL_EDGES: readonly Edge[] = ["top", "right", "bottom", "left"];

/** The edges a screen above the tab bar keeps clear: the bar already pads for the bottom inset. */
export const ABOVE_TABS: readonly Edge[] = ["top", "right", "left"];

/**
 * The padded, safe-area page every screen sits in. The padding sits on an inner View because NativeWind does not
 * style SafeAreaView from `className` without extra interop setup.
 */
export function Screen({ children, edges = ALL_EDGES }: { children: ReactNode; edges?: readonly Edge[] }) {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={edges}>
      <View className="flex-1 bg-ground px-5 pb-5 pt-4">{children}</View>
    </SafeAreaView>
  );
}
