import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DataProvider, isDemoMode } from "@/data";
import { useHomeAfterIdle } from "@/navigation/home-after-idle";
import { demoContentSource } from "@/screen-data/demo-source";
import { useTheme } from "@/theme/theme";

// Built once, so a re-render does not restart the content update. `window` is missing on a phone and while the static
// web pages are rendered at export time.
const DEMO_CONTENT_SOURCE = isDemoMode()
  ? demoContentSource(typeof window === "undefined" ? undefined : window.location?.origin)
  : undefined;

export default function RootLayout() {
  const theme = useTheme();
  useHomeAfterIdle();
  return (
    <DataProvider contentSource={DEMO_CONTENT_SOURCE}>
      <SafeAreaProvider>
        <View style={theme.style} className="flex-1 bg-ground">
          <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
        </View>
      </SafeAreaProvider>
    </DataProvider>
  );
}
