import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DataProvider, isDemoMode } from "@/data";
import { SAMPLE_CONTENT_SOURCE } from "@/screen-data/sample-source";
import { useTheme } from "@/theme/theme";

export default function RootLayout() {
  const theme = useTheme();
  return (
    <DataProvider contentSource={isDemoMode() ? SAMPLE_CONTENT_SOURCE : undefined}>
      <SafeAreaProvider>
        <View style={theme.style} className="flex-1 bg-ground">
          <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
        </View>
      </SafeAreaProvider>
    </DataProvider>
  );
}
