# expo-audio and expo-haptics, for the rung-done moment

## What problem it solves

Passing a sitting or a checkpoint should feel like something happened. A tap in the hand and a short sound do that
faster than any text. `expo-haptics` drives the phone's vibration motor and `expo-audio` plays a sound file, both from
JavaScript.

## Mental model

Both are native modules: Java and Kotlin code compiled into the APK, with a JavaScript wrapper. JavaScript can be
replaced over the air; native code only arrives with a new build. So an over the air update can reach a build that does
not have a module the new JavaScript uses, and calling that module then throws. `requireOptionalNativeModule("Name")`
from `expo` returns `null` instead of throwing, which lets the code check before it imports.

Haptics come in three kinds: impact (a single tap, light to heavy), notification (success, warning, error patterns) and
selection (a tiny tick). An audio player is made once from a bundled asset and replayed by seeking to 0.

## How this repo uses it

- `app/src/components/celebrate.ts` gives a medium impact tap and plays `app/assets/sounds/rung-done.wav`. It loads
  `expo-audio` with `require` only after `requireOptionalNativeModule("ExpoAudio")` finds the module, so a build made
  before the module was added stays silent instead of crashing.
- The audio mode is `mixWithOthers` (a podcast keeps playing) and `playsInSilentMode: false` (no sound when the phone is
  on silent or vibrate).
- The config plugin in `app/app.json` turns off the microphone and background playback, so the only permission it adds
  is `MODIFY_AUDIO_SETTINGS`.
- `useJuice` (`app/src/components/use-juice.ts`) runs the moment in four beats. Wind-up, 1,000 ms (`charge` in
  `celebrate.ts`): no taps, a quiet crackle when the cracks start, and the whoosh timed to end on the hit. expo-haptics
  only plays taps of a fixed strength (light, medium, heavy), with no way to ramp intensity, so taps in the build-up
  blur into the hit; silence before it makes the heavy tap stand out. With reduce motion the short 180 ms version
  (`windUp`) plays instead. Impact: a heavy tap and a crack on the first of two 50 ms impact frames. Release: a success
  notification buzz, then a fading rumble of heavy, medium and light taps, with the thud and the chime played together,
  timed to the flash, the shake, the banner and two confetti bursts. Each firework adds a light tap and a quiet crackle.
  Reduce motion keeps the taps and sounds and drops the movement, the impact frames and the flash.
- In the short reduce-motion wind-up, taps that speed up before a hit work like a drum roll: the brain expects the next
  one, so the heavy tap lands harder.
- Short sounds layered in time read as one bigger event: the whoosh builds, the crack is the contact, the thud gives the
  weight and the chime the reward. Each sits in its own pitch range so they do not mask each other.
- The thud, `app/assets/sounds/rung-impact.wav`, is made the same way: a 0.35 s sine whose pitch drops from 150 Hz to
  45 Hz, a sub an octave below, and a 10 ms burst of noise for the click.
- The chime is made, not downloaded, so there is no licence to track: two bell tones a fifth apart (E6 at 0 ms, B6 at
  90 ms), each a sine with two quieter overtones, a 4 ms attack and an exponential decay, 0.55 s, 22,050 Hz, mono,
  16 bit, peak at 70% of full scale. About 24 KB.

## Commands I will use most

```bash
pnpm exec expo install expo-audio     # from app/: picks the version that matches the SDK
pnpm build:phone                      # a new APK, needed once for the sound to play
pnpm update:phone                     # everything else in this change ships over the air
```

## Common mistakes

- Importing `expo-audio` at the top of a module: on a build without it, the import throws as the app starts.
- Leaving the config plugin's defaults: they add the microphone permission and a background playback service.
- Using the `doNotMix` interruption mode for a sound effect: it pauses whatever else is playing.
- Navigating away in the same tick as the bounce: the screen is gone before anyone sees it.

## Where to read more

- <https://docs.expo.dev/versions/latest/sdk/audio/>
- <https://docs.expo.dev/versions/latest/sdk/haptics/>
- <https://reactnative.dev/docs/animated>
