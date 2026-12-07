import * as Haptics from "expo-haptics";
import { updatePreferences } from "@/settings/preferences";
import { impact, playChime, prepareCelebration } from "./celebrate";

const mockPlayer = { volume: 1, seekTo: jest.fn(() => Promise.resolve()), play: jest.fn() };

// The native audio module is missing in Jest; these stand in for it so the chime loads as it does on a phone.
jest.mock("expo", () => ({ requireOptionalNativeModule: () => ({}) }));
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Heavy: "heavy" },
}));
jest.mock("expo-audio", () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: () => mockPlayer,
}));

describe("playChime", () => {
  beforeEach(() => {
    // Loaded first, so a silent test cannot pass just because the chime failed to load.
    prepareCelebration();
    mockPlayer.seekTo.mockClear();
  });

  it("plays at the volume in my settings", () => {
    updatePreferences({ soundOn: true, volume: 35 });
    playChime();
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);
    expect(mockPlayer.volume).toBeCloseTo(0.35);
  });

  it("stays silent when sound is off", () => {
    updatePreferences({ soundOn: false, volume: 80 });
    playChime();
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
    updatePreferences({ soundOn: true });
    playChime();
    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(1);
  });

  it("stays silent at volume 0", () => {
    updatePreferences({ soundOn: true, volume: 0 });
    playChime();
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });
});

describe("haptics", () => {
  it("stays still when vibration is off, and taps when it is back on", () => {
    jest.mocked(Haptics.impactAsync).mockClear();
    updatePreferences({ vibrationOn: false });
    impact();
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    updatePreferences({ vibrationOn: true });
    impact();
    expect(Haptics.impactAsync).toHaveBeenCalledWith("heavy");
  });
});
