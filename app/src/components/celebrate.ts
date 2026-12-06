import { requireOptionalNativeModule } from "expo";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { getPreferences } from "@/settings/preferences";
import RUNG_DONE_SOUND from "../../assets/sounds/rung-done.wav";

/** Plays the chime at a loudness from 0 to 1. */
type Chime = { play: (volume: number) => void };

let chime: Chime | null | undefined;

/**
 * The chime player, made once. Null when the build has no audio module: expo-audio is native, so an over the air
 * update can reach an older build that lacks it, and that build must stay silent instead of crashing.
 */
function loadChime(): Chime | null {
  if (chime !== undefined) return chime;
  chime = null;
  if (Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") === null) return chime;
  try {
    // Required here, not imported at the top, because importing expo-audio throws when its native module is missing.
    const audio: typeof import("expo-audio") = require("expo-audio");
    // A short cue mixes with a podcast instead of pausing it, and stays quiet when the phone is on silent. The mode is
    // app wide; nothing else plays sound today, so setting it once here is enough.
    void audio
      .setAudioModeAsync({ interruptionMode: "mixWithOthers", playsInSilentMode: false })
      .catch(() => undefined);
    const player = audio.createAudioPlayer(RUNG_DONE_SOUND);
    chime = {
      play: (volume) => {
        player.volume = volume;
        void player
          .seekTo(0)
          .then(() => player.play())
          .catch(() => undefined);
      },
    };
  } catch {
    chime = null;
  }
  return chime;
}

/** Loads the chime ahead of time, so the first press plays it without a delay. */
export function prepareCelebration(): void {
  loadChime();
}

/** Plays the chime at the loudness in my settings, or not at all when sound is off or turned down to 0. */
export function playChime(): void {
  const { soundOn, volume } = getPreferences();
  if (!soundOn || volume === 0) return;
  loadChime()?.play(volume / 100);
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

/** The release after the hitstop: the success buzz and the chime, with the confetti. Never throws. */
export function celebrate(): void {
  buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  playChime();
}
