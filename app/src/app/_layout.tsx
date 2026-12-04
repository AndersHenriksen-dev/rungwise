import { Stack } from "expo-router";
import { DataProvider } from "@/data";

export default function RootLayout() {
  return (
    <DataProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </DataProvider>
  );
}
