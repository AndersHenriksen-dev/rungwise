import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Platform, Text } from "react-native";
import { Screen } from "@/components/screen";
import { accountsRequired, useAccount, useAuth } from "@/data";
import { INTRO_PAGES } from "@/onboarding/copy";
import { markGreeted, markWelcomed, useGreeted, useWelcomed } from "@/onboarding/first-run";
import { FrontPage } from "@/onboarding/front-page";
import { IntroPageView } from "@/onboarding/intro-pages";

/** The front page, then the intro pages one at a time the first time. -1 is the front page. */
const FRONT = -1;

/**
 * The front page for someone not signed in. Google sign-in starts right here; email opens the account form. A Google
 * error shows under the buttons, and success re-renders the welcome screen into Get started or the intro.
 */
function SignedOutFrontPage() {
  const router = useRouter();
  const auth = useAuth();
  const [error, setError] = useState<string>();
  const onGoogle = async () => {
    setError(undefined);
    const outcome = await auth.signInWithGoogle();
    if (outcome?.kind === "error") setError(outcome.message);
  };
  return (
    <Screen>
      <FrontPage
        onGetStarted={() => {}}
        accounts={{
          onGoogle: () => void onGoogle(),
          onLogIn: () => router.push("/account?mode=logIn"),
          onCreateAccount: () => router.push("/account?mode=create"),
        }}
      />
      {error ? (
        <Text accessibilityRole="alert" className="mt-2 text-center text-sm text-ink">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();
  const welcomed = useWelcomed();
  const greeted = useGreeted();
  const [step, setStep] = useState(FRONT);
  // Everyone signs in before the path, except in the web demo, which has no accounts.
  const account = useAccount();
  const needsAccount = accountsRequired() && account === undefined;

  // Android's back button steps back through the intro instead of closing the app.
  useEffect(() => {
    if (Platform.OS === "web") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (step === FRONT) return false;
      setStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  const finish = () => {
    markGreeted();
    markWelcomed();
    router.replace("/");
  };

  if (needsAccount) return <SignedOutFrontPage />;
  // Typing /welcome or going back after the intro lands on the path: the intro is once only.
  if (welcomed && greeted) return <Redirect href="/" />;
  // Each launch, and each return after a long idle, opens on the front page. Get started then opens the path.
  if (welcomed)
    return (
      <Screen>
        <FrontPage onGetStarted={finish} />
      </Screen>
    );
  const page = INTRO_PAGES[step];
  return (
    <Screen>
      {page === undefined ? (
        <FrontPage onGetStarted={() => setStep(0)} />
      ) : (
        <IntroPageView
          page={page}
          index={step}
          count={INTRO_PAGES.length}
          onNext={() => (step === INTRO_PAGES.length - 1 ? finish() : setStep(step + 1))}
          onSkip={finish}
        />
      )}
    </Screen>
  );
}
