import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { TabBar } from "@/components/tab-bar";
import { useWelcomed } from "@/onboarding/first-run";

export default function TabsLayout() {
  // A fresh install meets the front page and the intro once, before the path. Only the tabs redirect: a link straight
  // to a lesson or a checkpoint opens it, intro or not.
  if (!useWelcomed()) return <Redirect href="/welcome" />;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: "transparent" } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="recap" />
      <Tabs.Screen name="notes" />
    </Tabs>
  );
}
