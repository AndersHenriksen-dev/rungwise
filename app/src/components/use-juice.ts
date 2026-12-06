import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import { useTheme } from "@/theme/theme";
import { celebrate, nudge, prepareCelebration } from "./celebrate";

/** How long the squash into the press takes, in ms. */
const SQUASH_MS = 80;
/** How small the card gets at the bottom of the squash, as a scale factor: a wind-up before the hit. */
const SQUASH_SCALE = 0.86;
/** How long the press holds the squashed card before the release, in ms: the hitstop that gives the press its weight. */
export const HITSTOP_MS = 120;
/** How long each confetti burst flies, in ms. */
const BURST_MS = 1100;
/** The second burst follows the first by this much, in ms, so the release lands as two hits. */
const SECOND_BURST_DELAY_MS = 140;
/** How long the white flash fades over, in ms, and how bright it starts (0 to 1): softer in the dark, where white glares. */
const FLASH_MS = 240;
const FLASH_PEAK = { light: 0.75, dark: 0.4 } as const;
/** How far the whole screen zooms in on the release, as a scale factor, before springing back. */
const ZOOM_PUNCH = 1.07;
/** How far the screen shakes at its first swing, in dp and degrees; each later swing is smaller. */
const SHAKE_DP = 16;
const SHAKE_DEG = 1.4;
/** The shake's swings, as shares of the first: a hard, decaying wobble. */
const SHAKE_SWINGS = [1, -0.9, 0.75, -0.6, 0.45, -0.3, 0.15, 0] as const;
const SHAKE_SWING_MS = 34;
/** How big the score grows on the release, as a scale factor. */
const SCORE_POP = 1.5;
/** How dark the screen gets during the squash and hitstop (0 to 1): the dip makes the flash after it hit harder. */
const DIM_PEAK = 0.35;
/** How long the light rays behind the card turn and fade, in ms, and how far they turn, in degrees. */
const RAYS_MS = 1500;
const RAYS_TURN_DEG = 40;
/** How long the release keeps its layers mounted, in ms: until the last firework has fallen. */
const RELEASE_MS = 1900;

/** Whether the phone asks for less motion, read once and kept up to date. */
export function useReduceMotion(): boolean {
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

const native = { useNativeDriver: true } as const;

function timing(value: Animated.Value, toValue: number, duration: number, easing = Easing.linear) {
  return Animated.timing(value, { toValue, duration, easing, ...native });
}

/**
 * Every moving part of the rung-done moment, on the native driver. On arrival the card pops in with a small burst. The
 * done press squashes the card and holds it (the hitstop), then releases everything at once: a white flash, a zoom
 * punch and a hard shake of the screen, light rays turning behind the card, the card springing back past rest, the
 * score popping, a slammed-in banner, two different waves of confetti and a fireworks show above. The screen dims
 * during the hitstop, so the flash after it lands harder. With reduce motion on, nothing moves and nothing flashes; the taps and sounds still play.
 * Nothing plays after the screen has gone.
 */
export function useJuice(celebrating: boolean) {
  const reduceMotion = useReduceMotion();
  const flashPeak = FLASH_PEAK[useTheme().scheme];
  const values = useRef({
    appear: new Animated.Value(celebrating ? 0 : 1),
    punch: new Animated.Value(1),
    shake: new Animated.Value(0),
    zoom: new Animated.Value(1),
    flash: new Animated.Value(0),
    score: new Animated.Value(1),
    banner: new Animated.Value(0),
    dim: new Animated.Value(0),
    rays: new Animated.Value(0),
    arrivalBurst: new Animated.Value(0),
    firstBurst: new Animated.Value(0),
    secondBurst: new Animated.Value(0),
  }).current;
  // Each burst and the banner are mounted only while they can be seen: about 100 idle views are not worth keeping.
  const [arriving, setArriving] = useState(false);
  const [released, setReleased] = useState(false);
  // The fireworks start on their own once mounted, so they are told when to go rather than mounted then.
  const [fired, setFired] = useState(false);
  const mounted = useRef(true);
  const arrived = useRef(false);
  const stopRumble = useRef<() => void>(() => undefined);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // A remount (React's strict mode does one) plays the arrival again instead of leaving the card half faded.
      arrived.current = false;
      stopRumble.current();
      for (const value of Object.values(values)) value.stopAnimation();
    };
  }, [values]);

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
          Animated.spring(values.appear, { toValue: 1, friction: 5, tension: 120, ...native }),
          timing(values.arrivalBurst, 1, BURST_MS),
        ]).start(() => {
          if (mounted.current) setArriving(false);
        });
        return;
      }
    }
    if (reduceMotion) {
      values.appear.stopAnimation();
      values.appear.setValue(1);
      values.arrivalBurst.stopAnimation();
      setArriving(false);
    }
  }, [celebrating, reduceMotion, values]);

  const release = () => {
    stopRumble.current = celebrate();
    if (reduceMotion) return;
    values.flash.setValue(flashPeak);
    values.zoom.setValue(ZOOM_PUNCH);
    values.score.setValue(SCORE_POP);
    setFired(true);
    Animated.parallel([
      timing(values.dim, 0, 60),
      timing(values.rays, 1, RAYS_MS, Easing.out(Easing.quad)),
      Animated.delay(RELEASE_MS),
      timing(values.flash, 0, FLASH_MS, Easing.out(Easing.quad)),
      Animated.spring(values.zoom, { toValue: 1, friction: 4, tension: 140, ...native }),
      // A loose spring from the squash overshoots well past rest, which reads as a punch.
      Animated.spring(values.punch, { toValue: 1, velocity: 4, friction: 3, tension: 200, ...native }),
      Animated.spring(values.score, { toValue: 1, friction: 3, tension: 160, ...native }),
      Animated.spring(values.banner, { toValue: 1, friction: 4, tension: 110, ...native }),
      Animated.sequence(SHAKE_SWINGS.map((swing) => timing(values.shake, swing, SHAKE_SWING_MS))),
      timing(values.firstBurst, 1, BURST_MS),
      Animated.sequence([Animated.delay(SECOND_BURST_DELAY_MS), timing(values.secondBurst, 1, BURST_MS)]),
    ]).start(() => {
      if (!mounted.current) return;
      setReleased(false);
      setFired(false);
    });
  };

  /** Plays the press: the squash and the hitstop, then the release with its sounds and taps. */
  const play = () => {
    if (reduceMotion) {
      release();
      return;
    }
    // The arrival burst stops, so the freeze reads as a freeze and the bursts never overlap.
    values.arrivalBurst.stopAnimation();
    setArriving(false);
    // The bursts, banner and flash mount now, unseen at progress 0, so the release frame only has to move them.
    for (const value of [values.firstBurst, values.secondBurst, values.banner, values.flash, values.rays]) {
      value.setValue(0);
    }
    setReleased(true);
    Animated.sequence([
      Animated.parallel([
        timing(values.punch, SQUASH_SCALE, SQUASH_MS, Easing.out(Easing.quad)),
        timing(values.dim, DIM_PEAK, SQUASH_MS + HITSTOP_MS, Easing.in(Easing.quad)),
      ]),
      Animated.delay(HITSTOP_MS),
    ]).start(() => {
      // Left the screen during the hitstop: no sound, buzz or burst for a screen that is gone.
      if (mounted.current) release();
    });
  };

  const styles = useMemo(
    () => ({
      screen: {
        flex: 1,
        transform: [
          { scale: values.zoom },
          { translateX: values.shake.interpolate({ inputRange: [-1, 1], outputRange: [-SHAKE_DP, SHAKE_DP] }) },
          {
            translateY: values.shake.interpolate({
              inputRange: [-1, 0, 1],
              outputRange: [SHAKE_DP / 3, 0, SHAKE_DP / 3],
            }),
          },
          {
            rotate: values.shake.interpolate({
              inputRange: [-1, 1],
              outputRange: [`${-SHAKE_DEG}deg`, `${SHAKE_DEG}deg`],
            }),
          },
        ],
      },
      card: {
        // Above the button, so confetti falling past it is drawn on top.
        zIndex: 1,
        opacity: values.appear,
        transform: [
          { scale: values.appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          { scale: values.punch },
        ],
      },
      score: { alignSelf: "flex-start" as const, transform: [{ scale: values.score }] },
      flash: { opacity: values.flash },
      dim: { opacity: values.dim },
      rays: {
        opacity: values.rays.interpolate({ inputRange: [0, 0.1, 0.6, 1], outputRange: [0, 1, 0.8, 0] }),
        transform: [
          { scale: values.rays.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0.3, 1, 1.15] }) },
          { rotate: values.rays.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${RAYS_TURN_DEG}deg`] }) },
        ],
      },
    }),
    [values],
  );

  return {
    styles,
    play,
    values,
    arriving,
    released,
    fired,
    quiet: reduceMotion,
  };
}
