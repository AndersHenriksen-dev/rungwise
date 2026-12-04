import type { ReactNode } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * The padded, safe-area page every screen sits in. The padding sits on an inner View because NativeWind does not
 * style SafeAreaView from `className` without extra interop setup.
 */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View className="flex-1 bg-ground px-5 pb-5 pt-4">{children}</View>
    </SafeAreaView>
  );
}
