import { requireOptionalNativeModule } from "expo";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { getPreferences } from "@/settings/preferences";
import FIREWORK_CRACKLE_SOUND from "../../assets/sounds/firework-crackle.wav";
import RUNG_CRACK_SOUND from "../../assets/sounds/rung-crack.wav";
import RUNG_DONE_SOUND from "../../assets/sounds/rung-done.wav";
import RUNG_IMPACT_SOUND from "../../assets/sounds/rung-impact.wav";
import RUNG_WHOOSH_SOUND from "../../assets/sounds/rung-whoosh.wav";

/** Plays one sound at a loudness from 0 to 1. */
type Sound = { play: (volume: number) => void };
type Sounds = {
  readonly chime: Sound;
  readonly impact: Sound;
  readonly whoosh: Sound;
  readonly crack: Sound;
  readonly crackle: Sound;
};

let sounds: Sounds | null | undefined;

/**
 * The players, made once: the rising chime, the low impact thud, the wind-up whoosh, the impact crack and the
 * firework crackle. Null when the build has no audio module:
 * expo-audio is native, so an over the air update can reach an older build that lacks it, and that build must stay
 * silent instead of crashing.
 */
function loadSounds(): Sounds | null {
  if (sounds !== undefined) return sounds;
  sounds = null;
  if (Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") === null) return sounds;
  try {
    // Required here, not imported at the top, because importing expo-audio throws when its native module is missing.
    const audio: typeof import("expo-audio") = require("expo-audio");
    // A short cue mixes with a podcast instead of pausing it, and stays quiet when the phone is on silent. The mode is
    // app wide; nothing else plays sound today, so setting it once here is enough.
    void audio
      .setAudioModeAsync({ interruptionMode: "mixWithOthers", playsInSilentMode: false })
      .catch(() => undefined);
    const playerFor = (source: number): Sound => {
      const player = audio.createAudioPlayer(source);
      return {
        play: (volume) => {
          player.volume = volume;
          void player
            .seekTo(0)
            .then(() => player.play())
            .catch(() => undefined);
        },
      };
    };
    sounds = {
      chime: playerFor(RUNG_DONE_SOUND),
      impact: playerFor(RUNG_IMPACT_SOUND),
      whoosh: playerFor(RUNG_WHOOSH_SOUND),
      crack: playerFor(RUNG_CRACK_SOUND),
      crackle: playerFor(FIREWORK_CRACKLE_SOUND),
    };
  } catch {
    sounds = null;
  }
  return sounds;
}

/** Loads the sounds ahead of time, so the first press plays them without a delay. */
export function prepareCelebration(): void {
  loadSounds();
}

/** Plays one sound at the loudness in my settings, or not at all when sound is off or turned down to 0. */
function playSound(name: keyof Sounds, loudness = 1): void {
  const { soundOn, volume } = getPreferences();
  if (!soundOn || volume === 0) return;
  loadSounds()?.[name].play((volume / 100) * loudness);
}

/** The whoosh's and each crackle's share of my volume: both sit under the hit, never over it. */
const WHOOSH_LOUDNESS = 0.6;
const CRACKLE_LOUDNESS = 0.45;

/** The thud's share of my volume: it plays under the chime, and the two at full volume together can clip. */
const THUD_LOUDNESS = 0.8;

/** Plays the chime, as the settings screen does to preview the volume. */
export function playChime(): void {
  playSound("chime");
}

/**
 * Runs one haptic unless vibration is off in my settings, swallowing any failure: a phone without a motor, or a test
 * without the module, just stays still.
 */
export function buzz(run: () => Promise<void>): void {
  if (!getPreferences().vibrationOn) return;
  try {
    void run().catch(() => undefined);
  } catch {
    // Nothing to do: the haptic is a nicety.
  }
}

/** Taps during the wind-up, closer and closer together and a little heavier, so the build-up is felt in the hand. */
const WIND_UP_TAPS: readonly { readonly afterMs: number; readonly style: keyof typeof Haptics.ImpactFeedbackStyle }[] =
  [
    { afterMs: 0, style: "Light" },
    { afterMs: 80, style: "Light" },
    { afterMs: 135, style: "Medium" },
  ];

/** Plays a list of taps on a timer; returns a function that cancels the ones not yet played. */
function tapsOver(taps: typeof WIND_UP_TAPS): () => void {
  const timers = taps.map(({ afterMs, style }) =>
    setTimeout(() => buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle[style])), afterMs),
  );
  return () => {
    for (const timer of timers) clearTimeout(timer);
  };
}

/** The wind-up: speeding taps and the rising whoosh. Returns a function that cancels the taps. Never throws. */
export function windUp(): () => void {
  playSound("whoosh", WHOOSH_LOUDNESS);
  return tapsOver(WIND_UP_TAPS);
}

/**
 * The long wind-up on the button, as a share of `ms`: taps that speed up like a drum roll and end at the impact, the
 * crackle as the cracks spread, and the whoosh timed to end on the hit.
 */
const CHARGE_TAPS: readonly { readonly at: number; readonly style: keyof typeof Haptics.ImpactFeedbackStyle }[] = [
  { at: 0, style: "Light" },
  { at: 0.28, style: "Light" },
  { at: 0.48, style: "Light" },
  { at: 0.64, style: "Medium" },
  { at: 0.76, style: "Medium" },
  { at: 0.85, style: "Medium" },
  { at: 0.92, style: "Heavy" },
];
const CRACKLE_AT = 0.45;
const CHARGE_CRACKLE_LOUDNESS = 0.35;
/** The whoosh is about 260 ms long and should end on the hit. */
const WHOOSH_MS = 260;

/** The long wind-up over `ms` milliseconds. Returns a function that cancels whatever has not played yet. */
export function charge(ms: number): () => void {
  const stopTaps = tapsOver(CHARGE_TAPS.map(({ at, style }) => ({ afterMs: Math.round(at * ms), style })));
  const sounds = [
    setTimeout(() => playSound("crackle", CHARGE_CRACKLE_LOUDNESS), CRACKLE_AT * ms),
    setTimeout(() => playSound("whoosh", WHOOSH_LOUDNESS), Math.max(0, ms - WHOOSH_MS)),
  ];
  return () => {
    stopTaps();
    for (const timer of sounds) clearTimeout(timer);
  };
}

/** The impact frame: the heaviest tap and the crack. Never throws. */
export function impact(): void {
  buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
  playSound("crack");
}

/** A firework bursting: a light tap and a quiet crackle, so the show is heard over the chime, not on top of it. */
export function fireworkBang(): void {
  buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  playSound("crackle", CRACKLE_LOUDNESS);
}

/** A light tap, for the card arriving after a pass. Never throws. */
export function nudge(): void {
  buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

/** Gaps between the taps of the release rumble, in ms: heavy, heavy, medium, light, fading out like an aftershock. */
// Styles by name, looked up only when a tap plays, so loading this module never touches the haptics module.
const RUMBLE: readonly { readonly afterMs: number; readonly style: keyof typeof Haptics.ImpactFeedbackStyle }[] = [
  { afterMs: 70, style: "Heavy" },
  { afterMs: 140, style: "Medium" },
  { afterMs: 230, style: "Light" },
  { afterMs: 340, style: "Light" },
];

/**
 * The release after the hitstop: the success buzz, a fading rumble of taps, and the thud and chime together. Returns a
 * function that cancels the rest of the rumble, for a screen that goes before it ends. Never throws.
 */
export function celebrate(): () => void {
  buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  const stop = tapsOver(RUMBLE);
  playSound("impact", THUD_LOUDNESS);
  playSound("chime");
  return stop;
}
