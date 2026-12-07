import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { TabBar } from "@/components/tab-bar";
import { accountsRequired, useAccount } from "@/data";
import { useGreeted, useWelcomed } from "@/onboarding/first-run";

export default function TabsLayout() {
  // A fresh install meets the front page and the intro once, and every launch meets the front page, before the path.
  // Only the tabs redirect: a link straight to a lesson or a checkpoint opens it, intro or not.
  const welcomed = useWelcomed();
  const greeted = useGreeted();
  // Signing out lands here too: no account, no path, outside the web demo.
  const account = useAccount();
  const signedOut = accountsRequired() && account === undefined;
  if (!welcomed || !greeted || signedOut) return <Redirect href="/welcome" />;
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
