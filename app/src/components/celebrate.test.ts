import { updatePreferences } from "@/settings/preferences";
import { playChime } from "./celebrate";

const mockPlayer = { volume: 1, seekTo: jest.fn(() => Promise.resolve()), play: jest.fn() };

// The native audio module is missing in Jest; these stand in for it so the chime loads as it does on a phone.
jest.mock("expo", () => ({ requireOptionalNativeModule: () => ({}) }));
jest.mock("expo-audio", () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: () => mockPlayer,
}));

describe("playChime", () => {
  beforeEach(() => {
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
  });

  it("stays silent at volume 0", () => {
    updatePreferences({ soundOn: true, volume: 0 });
    playChime();
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();
  });
});
