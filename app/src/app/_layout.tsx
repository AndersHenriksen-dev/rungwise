import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DataProvider, isDemoMode } from "@/data";
import { SAMPLE_CONTENT_SOURCE } from "@/screen-data/sample-source";
import { themeStyle } from "@/theme/theme";

export default function RootLayout() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return (
    <DataProvider contentSource={isDemoMode() ? SAMPLE_CONTENT_SOURCE : undefined}>
      <SafeAreaProvider>
        <View style={themeStyle(scheme)} className="flex-1 bg-ground">
          <StatusBar style={scheme === "dark" ? "light" : "dark"} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
        </View>
      </SafeAreaProvider>
    </DataProvider>
  );
}
