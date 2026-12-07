import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";
import { useTheme } from "@/theme/theme";
import { celebrate, charge, impact, nudge, prepareCelebration, windUp } from "./celebrate";

/**
 * How long the wind-up takes, in ms: the button charges and cracks from the tap while the screen darkens and leans in,
 * and the card is pulled down and squashed in the last CARD_WIND_UP_MS. With reduce motion there is nothing to watch,
 * so only the short QUIET_WIND_UP_MS of taps plays.
 */
export const WIND_UP_MS = 650;
const CARD_WIND_UP_MS = 250;
const QUIET_WIND_UP_MS = 180;
/** How long the button's pieces fly after the impact, in ms. */
const SHARDS_MS = 650;
/** The button trembles harder as the charge builds, in dp, and swells a little just before it bursts. */
const TREMBLE_DP = 3;
const BULGE = 1.06;
/** The wind-up's squash (wider and flatter) and how far the card is pulled down, in dp. */
const WIND_UP_SQUASH = { x: 1.08, y: 0.84 } as const;
const WIND_UP_PULL = 14;
/** How far the screen leans in during the wind-up, and how dark it gets (0 to 1). */
const WIND_UP_ZOOM = 1.03;
const DIM_PEAK = 0.45;
/** How long each impact frame shows, in ms: about 3 frames at 60 Hz, long enough to register, short enough to sting. */
export const IMPACT_FRAME_MS = 50;
/** The release's stretch (taller and narrower) and how far the card springs up, in dp. */
const RELEASE_STRETCH = { x: 0.86, y: 1.22 } as const;
const RELEASE_LIFT = 10;
/** How long each confetti burst flies, in ms. */
const BURST_MS = 1100;
/** The second burst follows the first by this much, in ms, so the release lands as two hits. */
const SECOND_BURST_DELAY_MS = 140;
/** How long the white flash fades over, in ms, and how bright it starts (0 to 1): softer in the dark, where white glares. */
const FLASH_MS = 240;
const FLASH_PEAK = { light: 0.75, dark: 0.4 } as const;
/** How far the whole screen zooms in on the release, as a scale factor, before springing back. */
const ZOOM_PUNCH = 1.08;
/** The shake: a kick down on the hit, then random swings that die away. Sizes in dp and degrees. */
const SHAKE_KICK_DP = 18;
const SHAKE_DP = 15;
const SHAKE_DEG = 1.6;
const SHAKE_SWINGS = 8;
const SHAKE_SWING_MS = 32;
/** How long the colour split on the card lasts, in ms, and how far the two copies sit apart, in dp. */
const SPLIT_MS = 90;
export const SPLIT_DP = 7;
/** How big the score grows on the release, as a scale factor. */
const SCORE_POP = 1.5;
/** How long the light rays behind the card turn and fade, in ms, and how far they turn, in degrees. */
const RAYS_MS = 1500;
const RAYS_TURN_DEG = 40;
/** How long the release keeps its layers mounted, in ms: until the last firework has fallen. */
const RELEASE_MS = 1900;
/** The slow-motion tail: for the first SLOW_SHARE of a burst's time it runs at SLOW_RATE speed, then catches up. */
const SLOW_SHARE = 0.14;
const SLOW_RATE = 0.5;

/** One step of the shake: where the screen is pushed, as shares of SHAKE_DP (x) and SHAKE_KICK_DP (y). */
export type ShakeStep = { readonly x: number; readonly y: number };

/**
 * The shake's path: a straight kick down, then random swings whose size falls with the square of the time left (the
 * "trauma" model from game cameras), ending at rest. Random each hit, so no two shakes feel the same.
 *
 * @param random A source of numbers in [0, 1), so a test can pass a fixed one.
 */
export function shakePath(random: () => number = Math.random): ShakeStep[] {
  const swings = Array.from({ length: SHAKE_SWINGS }, (_, index) => {
    const trauma = (1 - (index + 1) / (SHAKE_SWINGS + 1)) ** 2;
    // Alternate the side, so it reads as a shake and not a drift.
    const side = index % 2 === 0 ? -1 : 1;
    return { x: side * (0.5 + random() * 0.5) * trauma, y: (random() - 0.5) * trauma * 0.8 };
  });
  return [{ x: 0, y: 1 }, ...swings, { x: 0, y: 0 }];
}

/**
 * The button's tremble during the charge: still for the first 40%, then quick side to side swings that grow to
 * TREMBLE_DP by the hit. Sampled into ranges, because the native driver has no easing inside an interpolation.
 */
const TREMBLE = (() => {
  const swings = 22;
  const inputRange = [0, 0.4];
  const outputRange = [0, 0];
  for (let index = 1; index <= swings; index++) {
    inputRange.push(0.4 + (index / swings) * 0.6);
    outputRange.push((index % 2 === 0 ? 1 : -1) * TREMBLE_DP * (index / swings));
  }
  return { inputRange, outputRange, extrapolate: "clamp" as const };
})();

/** Time to progress for a slow-motion tail: half speed for the first 14% of the time, then a steady catch-up. */
export function slowStart(t: number): number {
  const slowEnd = SLOW_SHARE * SLOW_RATE;
  if (t <= SLOW_SHARE) return t * SLOW_RATE;
  return slowEnd + ((t - SLOW_SHARE) / (1 - SLOW_SHARE)) * (1 - slowEnd);
}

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
 * Every moving part of the rung-done moment, on the native driver. On arrival the card pops in with a small burst.
 * The done press winds up (the card is pulled down and squashed while the screen darkens and leans in, with speeding
 * taps and a whoosh), cuts to two impact frames (white on black, then inverted), then releases everything at once:
 * the card stretches and springs back, the screen kicks down and shakes, the card splits into colour fringes for an
 * instant, a white flash fades, light rays turn, the score pops, the banner slams in, two different confetti waves
 * start in slow motion, and a fireworks show goes up. With reduce motion on, nothing moves and nothing flashes; the
 * taps and sounds still play. Nothing plays after the screen has gone.
 */
export function useJuice(celebrating: boolean) {
  const reduceMotion = useReduceMotion();
  const flashPeak = FLASH_PEAK[useTheme().scheme];
  const values = useRef({
    appear: new Animated.Value(celebrating ? 0 : 1),
    stretchX: new Animated.Value(1),
    stretchY: new Animated.Value(1),
    pull: new Animated.Value(0),
    shakeX: new Animated.Value(0),
    shakeY: new Animated.Value(0),
    zoom: new Animated.Value(1),
    flash: new Animated.Value(0),
    split: new Animated.Value(0),
    frame: new Animated.Value(0),
    score: new Animated.Value(1),
    banner: new Animated.Value(0),
    dim: new Animated.Value(0),
    rays: new Animated.Value(0),
    arrivalBurst: new Animated.Value(0),
    firstBurst: new Animated.Value(0),
    secondBurst: new Animated.Value(0),
    charge: new Animated.Value(0),
    burst: new Animated.Value(0),
  }).current;
  // Each layer is mounted only around the moment it can be seen: about 250 idle views are not worth keeping.
  const [arriving, setArriving] = useState(false);
  const [released, setReleased] = useState(false);
  // The fireworks start on their own once mounted, so they are told when to go rather than mounted then.
  const [fired, setFired] = useState(false);
  // The button's shards mount at the impact, not at the press, so they cost nothing during the charge.
  const [shattered, setShattered] = useState(false);
  const mounted = useRef(true);
  const arrived = useRef(false);
  const stops = useRef<(() => void)[]>([]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // A remount (React's strict mode does one) plays the arrival again instead of leaving the card half faded.
      arrived.current = false;
      for (const stop of stops.current) stop();
      stops.current = [];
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

  /** Runs `run` after `ms`, unless the screen has gone by then. */
  const after = (ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      if (mounted.current) run();
    }, ms);
    stops.current.push(() => clearTimeout(timer));
  };

  const release = () => {
    stops.current.push(celebrate());
    if (reduceMotion) return;
    values.frame.setValue(0);
    values.dim.setValue(0);
    // The flash picks up where the inverted, white frame left off, so it reads as one hit, not another flash.
    values.flash.setValue(flashPeak);
    values.zoom.setValue(ZOOM_PUNCH);
    values.score.setValue(SCORE_POP);
    values.split.setValue(1);
    values.stretchX.setValue(RELEASE_STRETCH.x);
    values.stretchY.setValue(RELEASE_STRETCH.y);
    values.pull.setValue(-RELEASE_LIFT);
    setFired(true);
    const shake = shakePath();
    Animated.parallel([
      timing(values.rays, 1, RAYS_MS, slowStart),
      Animated.delay(RELEASE_MS),
      timing(values.flash, 0, FLASH_MS, Easing.out(Easing.quad)),
      timing(values.split, 0, SPLIT_MS),
      Animated.spring(values.zoom, { toValue: 1, friction: 4, tension: 140, ...native }),
      // Loose springs from the stretch overshoot well past rest, which reads as a punch with a wobble after it.
      Animated.spring(values.stretchX, { toValue: 1, friction: 3, tension: 200, ...native }),
      Animated.spring(values.stretchY, { toValue: 1, friction: 3, tension: 200, ...native }),
      Animated.spring(values.pull, { toValue: 0, friction: 4, tension: 160, ...native }),
      Animated.spring(values.score, { toValue: 1, friction: 3, tension: 160, ...native }),
      Animated.spring(values.banner, { toValue: 1, friction: 4, tension: 110, ...native }),
      Animated.sequence(shake.map((step) => timing(values.shakeX, step.x, SHAKE_SWING_MS))),
      Animated.sequence(shake.map((step) => timing(values.shakeY, step.y, SHAKE_SWING_MS))),
      timing(values.firstBurst, 1, BURST_MS, slowStart),
      Animated.sequence([Animated.delay(SECOND_BURST_DELAY_MS), timing(values.secondBurst, 1, BURST_MS, slowStart)]),
    ]).start(() => {
      if (!mounted.current) return;
      setReleased(false);
      setFired(false);
      setShattered(false);
      // The button comes back, in case the path did not open.
      values.charge.setValue(0);
      values.burst.setValue(0);
    });
  };

  /** Plays the press: the wind-up, the two impact frames, then the release with its sounds and taps. */
  const play = () => {
    if (reduceMotion) {
      stops.current.push(windUp());
      after(QUIET_WIND_UP_MS, () => {
        impact();
        after(IMPACT_FRAME_MS * 2, release);
      });
      return;
    }
    // The arrival burst stops, so the wind-up reads as a held breath and the bursts never overlap.
    values.arrivalBurst.stopAnimation();
    setArriving(false);
    // Every layer mounts now, unseen at 0, so the release frame only has to move them.
    for (const value of [
      values.firstBurst,
      values.secondBurst,
      values.banner,
      values.flash,
      values.rays,
      values.frame,
      values.charge,
      values.burst,
    ]) {
      value.setValue(0);
    }
    setReleased(true);
    stops.current.push(charge(WIND_UP_MS));
    const easeIn = Easing.in(Easing.quad);
    Animated.parallel([
      timing(values.charge, 1, WIND_UP_MS),
      Animated.sequence([
        Animated.delay(WIND_UP_MS - CARD_WIND_UP_MS),
        timing(values.stretchX, WIND_UP_SQUASH.x, CARD_WIND_UP_MS, easeIn),
      ]),
      Animated.sequence([
        Animated.delay(WIND_UP_MS - CARD_WIND_UP_MS),
        timing(values.stretchY, WIND_UP_SQUASH.y, CARD_WIND_UP_MS, easeIn),
      ]),
      Animated.sequence([
        Animated.delay(WIND_UP_MS - CARD_WIND_UP_MS),
        timing(values.pull, WIND_UP_PULL, CARD_WIND_UP_MS, easeIn),
      ]),
      timing(values.zoom, WIND_UP_ZOOM, WIND_UP_MS, easeIn),
      timing(values.dim, DIM_PEAK, WIND_UP_MS, easeIn),
    ]).start(({ finished }) => {
      if (!finished || !mounted.current) return;
      impact();
      // Hidden at once, under the first impact frame, not a frame later when the timing first ticks.
      values.burst.setValue(0.02);
      setShattered(true);
      timing(values.burst, 1, SHARDS_MS, Easing.out(Easing.quad)).start();
      values.frame.setValue(1);
      after(IMPACT_FRAME_MS, () => values.frame.setValue(2));
      after(IMPACT_FRAME_MS * 2, release);
    });
  };

  const styles = useMemo(
    () => ({
      screen: {
        flex: 1,
        transform: [
          { scale: values.zoom },
          { translateX: values.shakeX.interpolate({ inputRange: [-1, 1], outputRange: [-SHAKE_DP, SHAKE_DP] }) },
          {
            translateY: values.shakeY.interpolate({
              inputRange: [-1, 1],
              outputRange: [-SHAKE_KICK_DP, SHAKE_KICK_DP],
            }),
          },
          {
            rotate: values.shakeX.interpolate({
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
          { translateY: values.pull },
          { scale: values.appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          { scaleX: values.stretchX },
          { scaleY: values.stretchY },
        ],
      },
      score: { alignSelf: "flex-start" as const, transform: [{ scale: values.score }] },
      flash: { opacity: values.flash },
      dim: { opacity: values.dim },
      // The two colour fringes, thrown to opposite sides for an instant on the hit.
      splits: ([1, -1] as const).map((side) => ({
        opacity: values.split,
        transform: [
          { translateX: values.split.interpolate({ inputRange: [0, 1], outputRange: [0, side * SPLIT_DP] }) },
          { translateY: values.split.interpolate({ inputRange: [0, 1], outputRange: [0, (-side * SPLIT_DP) / 2] }) },
        ],
      })),
      // Gone from the impact on: its pieces fly off instead.
      buttonGone: {
        opacity: values.burst.interpolate({ inputRange: [0, 0.01], outputRange: [1, 0], extrapolate: "clamp" }),
      },
      button: {
        transform: [
          { translateX: values.charge.interpolate(TREMBLE) },
          {
            scale: values.charge.interpolate({
              inputRange: [0, 0.75, 0.97, 1],
              outputRange: [1, 1, BULGE, BULGE],
              extrapolate: "clamp",
            }),
          },
        ],
      },
      glow: {
        opacity: values.charge.interpolate({
          inputRange: [0, 0.3, 1],
          outputRange: [0, 0.35, 0.75],
          extrapolate: "clamp",
        }),
        transform: [
          { scale: values.charge.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08], extrapolate: "clamp" }) },
        ],
      },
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
    shattered,
    quiet: reduceMotion,
  };
}
