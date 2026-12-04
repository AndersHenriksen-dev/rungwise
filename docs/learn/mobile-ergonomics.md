# Mobile ergonomics: thumb zones, touch targets, accessibility

## What problem it solves

Rungwise is used on a commute, one-handed, often standing. A control that is small or at the top of the screen gets
missed or needs two hands, and a screen reader user gets nothing from an unlabelled icon. These rules make the app
usable in those conditions.

## Mental model

- **Thumb zone.** Holding a phone in one hand, the thumb reaches the bottom half easily and the top corners badly. So
  the question prompt (read, not touched) sits at the top and every answer control and the Check button sit at the
  bottom.
- **Touch targets.** At least 48 dp on Android (Apple says 44 pt). Below that, misses climb fast. Rows here are 56 dp.
- **Accessibility tree.** A screen reader reads `accessibilityRole`, `accessibilityLabel` and `accessibilityState`, not
  the pixels. Every control needs a label that makes sense heard alone ("Delete digit", not "⌫").
- **Not colour alone.** Right and wrong also differ in lightness and come with words ("Right.", "Not quite."), and a
  short vibration through `expo-haptics`.

## How this repo uses it

- [button.tsx](../../app/src/components/button.tsx) and [answer-option.tsx](../../app/src/components/answer-option.tsx)
  are at least 56 dp tall; the number pad keys are 56 dp.
- [question-card.tsx](../../app/src/questions/question-card.tsx) pushes the answer controls down with a flexible spacer
  and buzzes on Check.
- Ordering is tap-to-place, not drag-and-drop, because dragging is unreliable with one thumb on a moving train.
- Tests query by role and label (`getByRole("button", { name: "Check" })`), so a missing label fails a test.

## Commands and APIs I will use most

```tsx
<Pressable accessibilityRole="button" accessibilityLabel="Back to the path" className="h-12 w-12" />
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
```

Android: Settings, Accessibility, TalkBack, to hear the app as a screen reader user does.

## Common mistakes

- An icon-only button with no `accessibilityLabel`.
- `disabled` without `accessibilityState={{ disabled }}`, so TalkBack does not say it.
- Testing only in the emulator with a mouse, which hides thumb-reach problems. Check on the phone, one-handed.

## Read more

- [Android accessibility: touch target size](https://support.google.com/accessibility/android/answer/7101858)
- [React Native accessibility](https://reactnative.dev/docs/accessibility)
- [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)
