import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Text, View } from "react-native";
import { useTheme } from "@/theme/theme";
import { Button } from "./button";
import { celebrate, impact, nudge, prepareCelebration } from "./celebrate";
import { Confetti } from "./confetti";

/** How long the press holds the squashed card before the burst, in ms: the hitstop that gives the press its weight. */
const HITSTOP_MS = 90;
/** How long the squash into the press takes, in ms. */
const SQUASH_MS = 70;
/** How small the card gets at the bottom of the squash, as a scale factor. */
const SQUASH_SCALE = 0.92;
/** How long the confetti flies, in ms. */
const BURST_MS = 1100;
/** How long after the press the path opens, in ms: the burst has peaked and is falling by then. */
const LEAVE_DELAY_MS = 1050;
/** With reduce motion, there is nothing to watch, so the path opens almost at once. */
const QUIET_LEAVE_DELAY_MS = 300;
/** How far the screen shakes at its first swing, in dp; each later swing is smaller. */
const SHAKE_DP = 9;
/** The shake's swings, as shares of SHAKE_DP: a quick, decaying wobble. */
const SHAKE_SWINGS = [1, -0.85, 0.6, -0.4, 0.2, 0] as const;
const SHAKE_SWING_MS = 38;

/** Whether the phone asks for less motion, read once and kept up to date. */
function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (live) setReduce(value);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => {
      live = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}

/**
 * The whole moment, on the native driver: the card pops in with a small burst on arrival, and the done press squashes
 * it, holds it for a beat, then lets go with a punch, a screen shake and a big confetti burst. With reduce motion on,
 * nothing moves; the taps and chime still play. Nothing plays after the screen has gone.
 */
function useJuice(celebrating: boolean) {
  const reduceMotion = useReduceMotion();
  const appear = useRef(new Animated.Value(celebrating ? 0 : 1)).current;
  const punch = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const arrivalBurst = useRef(new Animated.Value(0)).current;
  const pressBurst = useRef(new Animated.Value(0)).current;
  // Each burst is only mounted while it can be seen: about 60 views are not worth keeping for the screen's whole life.
  const [arriving, setArriving] = useState(false);
  const [bursting, setBursting] = useState(false);
  const mounted = useRef(true);
  const arrived = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      for (const value of [appear, punch, shake, arrivalBurst, pressBurst]) value.stopAnimation();
    };
  }, [appear, punch, shake, arrivalBurst, pressBurst]);

  // The arrival plays once. Reduce motion is read asynchronously, so it can turn up after the pop has started; then
  // the card just settles, and the tap has already played as it should.
  useEffect(() => {
    if (!celebrating) return;
    if (!arrived.current) {
      arrived.current = true;
      prepareCelebration();
      nudge();
      if (!reduceMotion) {
        setArriving(true);
        Animated.parallel([
          Animated.spring(appear, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
          Animated.timing(arrivalBurst, {
            toValue: 1,
            duration: BURST_MS,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]).start(() => {
          if (mounted.current) setArriving(false);
        });
        return;
      }
    }
    if (reduceMotion) {
      appear.stopAnimation();
      appear.setValue(1);
      arrivalBurst.stopAnimation();
      setArriving(false);
    }
  }, [celebrating, reduceMotion, appear, arrivalBurst]);

  /** Plays the press; calls `release` when the hitstop ends, so the sound and buzz land with the burst. */
  const play = (release: () => void) => {
    if (reduceMotion) {
      release();
      return;
    }
    // The arrival burst stops, so the freeze reads as a freeze and the two bursts never overlap.
    arrivalBurst.stopAnimation();
    setArriving(false);
    Animated.sequence([
      Animated.timing(punch, {
        toValue: SQUASH_SCALE,
        duration: SQUASH_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.delay(HITSTOP_MS),
    ]).start(() => {
      // Left the screen during the hitstop: no sound, buzz or burst for a screen that is gone.
      if (!mounted.current) return;
      release();
      pressBurst.setValue(0);
      setBursting(true);
      Animated.parallel([
        // A loose spring from the squash overshoots well past rest, which reads as a punch.
        Animated.spring(punch, { toValue: 1, velocity: 3, friction: 3, tension: 180, useNativeDriver: true }),
        Animated.sequence(
          SHAKE_SWINGS.map((swing) =>
            Animated.timing(shake, {
              toValue: swing,
              duration: SHAKE_SWING_MS,
              easing: Easing.linear,
              useNativeDriver: true,
            }),
          ),
        ),
        Animated.timing(pressBurst, { toValue: 1, duration: BURST_MS, easing: Easing.linear, useNativeDriver: true }),
      ]).start(() => {
        if (mounted.current) setBursting(false);
      });
    });
  };

  const cardStyle = useMemo(
    () => ({
      // Above the button, so confetti falling past it is drawn on top.
      zIndex: 1,
      opacity: appear,
      transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }, { scale: punch }],
    }),
    [appear, punch],
  );
  const screenStyle = useMemo(
    () => ({
      flex: 1,
      transform: [
        { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-SHAKE_DP, SHAKE_DP] }) },
        { translateY: shake.interpolate({ inputRange: [-1, 0, 1], outputRange: [SHAKE_DP / 3, 0, SHAKE_DP / 3] }) },
      ],
    }),
    [shake],
  );
  return { cardStyle, screenStyle, play, arrivalBurst, pressBurst, arriving, bursting, quiet: reduceMotion };
}

/**
 * The end of a session: how it went in one number and one sentence, and the way back to the path. With `celebrate`,
 * for a passed sitting or checkpoint, the card pops in with a burst of confetti, and the done press squashes the card,
 * holds it, then releases a punch, a screen shake, a big burst, a buzz and a chime before the path opens.
 */
export function SessionSummary({
  title,
  message,
  correct,
  total,
  doneLabel = "Back to the path",
  celebrate: celebrating = false,
  onDone,
}: {
  title: string;
  message: string;
  correct: number;
  total: number;
  doneLabel?: string;
  celebrate?: boolean;
  onDone: () => void;
}) {
  const juice = useJuice(celebrating);
  const { colors } = useTheme();
  const confettiColors = useMemo(() => [colors.accent, colors.correct], [colors.accent, colors.correct]);
  const leaving = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (leaving.current !== null) clearTimeout(leaving.current);
    },
    [],
  );
  const finish = () => {
    if (!celebrating) return onDone();
    // A second press during the bounce would leave twice.
    if (leaving.current !== null) return;
    impact();
    juice.play(celebrate);
    leaving.current = setTimeout(
      () => {
        // Cleared after leaving, so the button works again if the path did not open.
        leaving.current = null;
        onDone();
      },
      juice.quiet ? QUIET_LEAVE_DELAY_MS : LEAVE_DELAY_MS,
    );
  };
  return (
    <Animated.View style={juice.screenStyle}>
      <View className="flex-1 justify-end gap-4">
        <Animated.View style={juice.cardStyle}>
          <View className="gap-2 rounded-xl bg-ink p-5">
            <Text accessibilityRole="header" className="text-2xl font-bold text-inverse">
              {title}
            </Text>
            <Text className="text-4xl font-bold text-accent">
              {correct} / {total}
            </Text>
            <Text className="text-base text-inverse opacity-80">{message}</Text>
          </View>
          {juice.arriving ? (
            <Confetti progress={juice.arrivalBurst} colors={confettiColors} ringColor={colors.accent} small />
          ) : null}
          {juice.bursting ? (
            <Confetti progress={juice.pressBurst} colors={confettiColors} ringColor={colors.correct} />
          ) : null}
        </Animated.View>
        <Button label={doneLabel} variant={celebrating ? "correct" : "primary"} onPress={finish} />
      </View>
    </Animated.View>
  );
}
