import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo } from "react";
import { useColorScheme, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DataProvider } from "@/data";
import { RepositoryProvider } from "@/screen-data/repository-context";
import { createStubRepository } from "@/screen-data/stub-repository";
import { themeStyle } from "@/theme/theme";

export default function RootLayout() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const repository = useMemo(() => createStubRepository(), []);
  return (
    <DataProvider>
      <SafeAreaProvider>
        <RepositoryProvider repository={repository}>
          <View style={themeStyle(scheme)} className="flex-1 bg-ground">
            <StatusBar style={scheme === "dark" ? "light" : "dark"} />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }} />
          </View>
        </RepositoryProvider>
      </SafeAreaProvider>
    </DataProvider>
  );
}
