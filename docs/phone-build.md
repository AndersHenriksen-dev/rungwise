# Installing the app on my phone

How to get Rungwise onto my Motorola as a real Android app, so it works with the laptop closed. Expo Go served from the
laptop (`exp://10.0.0.17:8081`) stops the moment the laptop sleeps; a standalone build carries its own JavaScript and
runs on its own.

The build runs in Expo's cloud (EAS Build), so no Android Studio is needed. Code changes after that reach the phone over
the air (EAS Update) without a new install. New lessons need neither: the app already downloads content packs from
Supabase on its own.

## What it costs

Nothing. The free Expo plan includes 15 Android builds a month (low priority queue, 45 minute timeout) and over the air
updates for up to 1,000 monthly active users. iOS is out of scope: installing on an iPhone needs the Apple Developer
Program at 99 USD a year.

## One time setup

Steps 1 to 4 happen once. Run the commands in a terminal on the laptop, from the repo root unless the step says `app/`.

### 1. Create an Expo account

Sign up at <https://expo.dev/signup>. Pick a username I am happy to see in URLs; it becomes the project owner. Turn
on two factor authentication in the account settings: whoever controls this account can push code to my phone.

### 2. Install the EAS command line tool and log in

```bash
npm install -g eas-cli
eas login
eas whoami        # prints the username, so the login worked
```

### 3. Link the repo to an Expo project

```bash
cd app
eas init                  # creates the project on expo.dev, writes owner and extra.eas.projectId into app.json
eas update:configure      # writes updates.url into app.json, so the build knows where to look for updates
```

`eas update:configure` may also touch `eas.json`; the `preview` profile already has its channel, so keep what is
there. Commit the `app.json` change on a branch and merge it (or paste the project ID into the project chat and let Claude add
it). Every later build and update reads the project ID from there.

### 4. Give the cloud build the Supabase settings

`.env` is git-ignored, so it never reaches Expo's build servers. Without these two values the app still runs, but
offline only: no sync and no new content packs. Both values are public by design (row level security guards the data),
so `plaintext` visibility is fine.

```bash
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "https://<project>.supabase.co" --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value "<publishable key>" --visibility plaintext
eas env:list --environment preview    # check both are there
```

The values are the same as in my local `.env`.

### 4b. Let CI publish the lessons

Lessons are not inside the APK. On first launch, and whenever it is online, the app downloads `manifest.json` and one
pack per area from the public `content-packs` bucket in Supabase. The `Publish content packs` step of the CI `release` job uploads them on
every push to `main`, but only when the repository has these two settings (GitHub repo, Settings, Secrets and
variables, Actions):

- Variable `SUPABASE_URL`: `https://<project>.supabase.co`.
- Secret `SUPABASE_SECRET_KEY`: the legacy `service_role` key from Supabase (Project settings, API keys, Legacy API
  keys), since Storage only accepts a JWT. It can write to the bucket, so it never goes in `.env` or the app.

To publish by hand instead, set the same two values in the shell and run `uv run content-publish`. It uploads only the
areas whose pack changed, with the version raised by one, so the app replaces them.

## Building and installing

### 5. Start the build

```bash
cd app
pnpm build:phone
```

The first time it asks whether to generate a new Android keystore: answer **yes**. Expo stores it, and every later
build must be signed with the same key, or Android refuses to install it over the old one.

Without the laptop: on GitHub, open Actions, **Phone**, **Run workflow**, pick `main` and `build`. It uses the
`EXPO_TOKEN` secret, skips the build when that commit already has one (from the laptop or an earlier run), waits for the
build and puts the build page link in the run summary. The run fails when the build fails.

The free queue usually takes 10 to 30 minutes. The terminal prints a link to the build page; the laptop can be closed
once the build has started. The build link installs for anyone who has it, so I keep it to myself.

EAS counts the Android `versionCode` up by itself on every build, so each new APK installs over the old one.

### 6. Install the APK on the Motorola

1. Open the build page on the phone (scan the QR code on the build page on expo.dev, or open the link from the email
   Expo sends) and tap **Install**. This downloads an `.apk` file.
2. Open the download. Android asks to allow installs from this source: tap **Settings**, switch on **Allow from this
   source** for the browser, then go back. (On Motorola the same switch is under Settings, Apps, Special app access,
   Install unknown apps.)
3. Tap **Install**. If Google Play Protect warns about an unknown app, tap **More details**, then **Install anyway**.
4. Switch **Allow from this source** off again for the browser.
5. Rungwise is now on the home screen. Turn on flight mode and open it once to check it works offline.

Expo Go can stay installed; the two do not interfere.

## Updating the app

| What changed | What to do | Reaches the phone |
|---|---|---|
| New lessons or content packs | Publish the pack to Supabase as usual | Next time the app checks for content, no action on the phone |
| App code (TypeScript, styles, images) | `pnpm update:phone` from `app/`, or run the **Phone** workflow with `update` | Downloaded on the next launch, applied on the launch after |
| A new native library, an Expo SDK upgrade, or a native setting in `app.json` (icon, package name, plugins) | Bump `version` in `app.json`, then `pnpm build:phone` and install the new APK | After installing |

An over the air update only reaches builds with the same runtime version, which here is the app `version` in `app.json`
(`runtimeVersion` policy `appVersion`). That is the one rule to remember: **bump `version` whenever a change needs a new
build**. Otherwise an update with new native code could reach an old build and crash it.

To see an update straight away: close Rungwise fully (swipe it away from recent apps), open it, wait a few seconds,
close it again and reopen.

## When something goes wrong

- **The build fails at install dependencies:** check that `pnpm-lock.yaml` is committed and up to date (`pnpm install`
  then commit). The build log on expo.dev shows the failing step.
- **The app opens but has no content or sync:** the two `EXPO_PUBLIC_` variables are missing from the `preview`
  environment (step 4). Add them and build again; they are baked in at build time.
- **An update never arrives:** check that the update and the build have the same runtime version on the expo.dev
  Updates page, and that the app was restarted twice.
- **Out of free builds for the month:** over the air updates still work. A local build with Android Studio
  (`pnpm --filter @rungwise/app android`) is the fallback.
