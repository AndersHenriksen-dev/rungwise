import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { AccountForm } from "@/account/account-form";
import { routeParam } from "@/components/route-param";
import { Screen } from "@/components/screen";
import { useAuth } from "@/data";

export default function AccountScreen() {
  const router = useRouter();
  const auth = useAuth();
  const mode = routeParam(useLocalSearchParams().mode) === "create" ? "create" : "logIn";
  return (
    <Screen>
      <View className="flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
          className="h-12 w-12 items-center justify-center rounded-md border border-line bg-surface"
        >
          <Text className="text-xl font-bold text-ink">‹</Text>
        </Pressable>
      </View>
      <ScrollView className="mt-4 flex-1" contentContainerClassName="pb-6" keyboardShouldPersistTaps="handled">
        <AccountForm auth={auth} initialMode={mode} onSignedIn={() => router.replace("/welcome")} />
      </ScrollView>
    </Screen>
  );
}
