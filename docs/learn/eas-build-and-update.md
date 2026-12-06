# EAS Build and EAS Update

## What problem it solves

A React Native app on a phone needs a signed native build. Making one by hand means Android Studio, the Android SDK and
a keystore on my laptop. EAS Build makes the build on Expo's servers instead, and EAS Update ships JavaScript changes to
installed builds without reinstalling.

## Mental model

The app has two layers. The native layer (React Native, native modules, permissions, the icon) only changes with a new
build. The JavaScript bundle and assets sit on top, and `expo-updates` swaps them for a newer bundle from Expo's servers
when one exists. The runtime version says which bundles fit which native layer: an update only goes to builds with the
same runtime version.

A build profile in `eas.json` names how to build; a channel names which stream of updates a build listens to.

## How this repo uses it

- `app/eas.json` has one profile, `preview`: an APK for direct install (`distribution: internal`), on the `preview`
  channel, reading the `preview` environment variables, with the Node and pnpm versions the repo pins.
  `appVersionSource: remote` with `autoIncrement` lets EAS count the Android `versionCode` up on every build.
- `app/app.json` sets `runtimeVersion` to the `appVersion` policy, so the runtime version is the app `version`.
- `pnpm build:phone` and `pnpm update:phone` in `app/` wrap the two commands.
- `.github/workflows/phone.yml` runs either command from the Actions tab (**Run workflow**, `build` or `update`)
  with the `EXPO_TOKEN` secret, so neither needs the laptop. eas-cli is pinned there, as in the web deploy.
- [docs/phone-build.md](../phone-build.md) is the step by step guide.

## Commands I will use most

```bash
eas build --platform android --profile preview       # pnpm build:phone
eas update --channel preview --environment preview   # pnpm update:phone
eas build:list                                       # recent builds and their links
eas update:list                                      # recent updates per branch
eas env:list --environment preview                   # what the cloud build sees
```

## Common mistakes

- Forgetting to bump `version` for a native change: the old build then accepts an update it cannot run.
- Expecting `.env` to reach the cloud build: it is git-ignored, so the values must be EAS environment variables.
- Losing the keystore: Expo keeps it, but a build signed with a different key cannot install over the old app.
- Expecting an update on the first launch: it downloads on one launch and applies on the next.

## Where to read more

- <https://docs.expo.dev/build/introduction/>
- <https://docs.expo.dev/eas-update/introduction/>
- <https://docs.expo.dev/eas/environment-variables/>
- <https://expo.dev/pricing>
