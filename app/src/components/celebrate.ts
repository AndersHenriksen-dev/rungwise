import { requireOptionalNativeModule } from "expo";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { getPreferences } from "@/settings/preferences";
import RUNG_DONE_SOUND from "../../assets/sounds/rung-done.wav";
import RUNG_IMPACT_SOUND from "../../assets/sounds/rung-impact.wav";

/** Plays one sound at a loudness from 0 to 1. */
type Sound = { play: (volume: number) => void };
type Sounds = { readonly chime: Sound; readonly impact: Sound };

let sounds: Sounds | null | undefined;

/**
 * The two players, made once: the rising chime and the low impact thud. Null when the build has no audio module:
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
    sounds = { chime: playerFor(RUNG_DONE_SOUND), impact: playerFor(RUNG_IMPACT_SOUND) };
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

/** The thud's share of my volume: it plays under the chime, and the two at full volume together can clip. */
const THUD_LOUDNESS = 0.8;

/** Plays the chime, as the settings screen does to preview the volume. */
export function playChime(): void {
  playSound("chime");
}

/** Runs one haptic, swallowing any failure: a phone without a motor, or a test without the module, just stays still. */
function buzz(run: () => Promise<void>): void {
  try {
    void run().catch(() => undefined);
  } catch {
    // Nothing to do: the haptic is a nicety.
  }
}

/** The press itself: a heavy tap that lands with the card's squash, before the burst. Never throws. */
export function impact(): void {
  buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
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
  const timers = RUMBLE.map(({ afterMs, style }) =>
    setTimeout(() => buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle[style])), afterMs),
  );
  playSound("impact", THUD_LOUDNESS);
  playSound("chime");
  return () => {
    for (const timer of timers) clearTimeout(timer);
  };
}
