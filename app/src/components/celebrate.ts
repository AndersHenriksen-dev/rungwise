import { requireOptionalNativeModule } from "expo";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import RUNG_DONE_SOUND from "../../assets/sounds/rung-done.wav";

/** Loudness of the chime, 0 to 1: a cue, not a fanfare. */
const CHIME_VOLUME = 0.6;

type Chime = { play: () => void };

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
    player.volume = CHIME_VOLUME;
    chime = {
      play: () => {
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

/** The feel of finishing a rung: a firm tap and a short rising chime. Never throws; a missing piece is skipped. */
export function celebrate(): void {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
  loadChime()?.play();
}
