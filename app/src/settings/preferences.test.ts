import type * as PreferencesModule from "./preferences";

/** Loads the module afresh with this text already stored, as the app does when it starts. */
function loadWith(stored: object): PreferencesModule.Preferences {
  globalThis.localStorage?.setItem("rungwise.settings", JSON.stringify(stored));
  let read: PreferencesModule.Preferences | undefined;
  jest.isolateModules(() => {
    read = (require("./preferences") as typeof PreferencesModule).getPreferences();
  });
  if (read === undefined) throw new Error("preferences did not load");
  return read;
}

describe("stored sound settings", () => {
  it("reads settings saved before sound existed as sound on at 60", () => {
    expect(loadWith({ unlockAll: true, scheme: "dark", hue: 42 })).toMatchObject({
      unlockAll: true,
      soundOn: true,
      volume: 60,
    });
  });

  it("falls back to the defaults for a volume out of range, a fraction or a sound flag that is not a boolean", () => {
    expect(loadWith({ soundOn: "yes", volume: 150 })).toMatchObject({ soundOn: true, volume: 60 });
    expect(loadWith({ soundOn: false, volume: 50.5 })).toMatchObject({ soundOn: false, volume: 60 });
  });
});
