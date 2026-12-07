import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";
import { Screen } from "@/components/screen";
import { INTRO_PAGES } from "@/onboarding/copy";
import { markGreeted, markWelcomed, useGreeted, useWelcomed } from "@/onboarding/first-run";
import { FrontPage } from "@/onboarding/front-page";
import { IntroPageView } from "@/onboarding/intro-pages";

/** The front page, then the intro pages one at a time the first time. -1 is the front page. */
const FRONT = -1;

export default function WelcomeScreen() {
  const router = useRouter();
  const welcomed = useWelcomed();
  const greeted = useGreeted();
  const [step, setStep] = useState(FRONT);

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

  // Typing /welcome or going back after the intro lands on the path: the intro is once only.
  if (welcomed && greeted) return <Redirect href="/" />;
  // Each launch, and each return after a long idle, opens on the front page; Get started then goes straight to the path.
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
        // Accounts are not open yet (sign-ups are off), so no account actions: both buttons show greyed, "coming soon".
        // Opening them later means adding the two screens and passing `accounts={{ onCreateAccount, onLogIn }}`.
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
