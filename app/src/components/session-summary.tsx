import { useEffect, useMemo, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/theme";
import { Button } from "./button";
import { impact, nudge } from "./celebrate";
import { ClearedBanner } from "./cleared-banner";
import { BURSTS, Confetti } from "./confetti";
import { Fireworks } from "./fireworks";
import { LightRays } from "./light-rays";
import { useJuice } from "./use-juice";

/** How long after the press the path opens, in ms: every firework has burst and the confetti is falling by then. */
const LEAVE_DELAY_MS = 1650;
/** With reduce motion, there is nothing to watch, so the path opens as soon as the rumble of taps has ended. */
const QUIET_LEAVE_DELAY_MS = 420;
/** The flash is white in both schemes: it reads as brightness, not as a colour. The dim before it is black. */
const FLASH_COLOR = "#ffffff";
const DIM_COLOR = "#000000";
/** Firework colours: bright on both the light and the dark ground. */
const FIREWORK_COLORS = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#06b6d4"] as const;

/**
 * The end of a session: how it went in one number and one sentence, and the way back to the path. With `celebrate`,
 * for a passed sitting or checkpoint, the done press plays the whole rung-done moment (see `useJuice`) and names it in
 * the banner, `clearedLabel`, before the path opens.
 */
export function SessionSummary({
  title,
  message,
  correct,
  total,
  doneLabel = "Back to the path",
  celebrate: celebrating = false,
  clearedLabel = "Rung cleared!",
  onDone,
}: {
  title: string;
  message: string;
  correct: number;
  total: number;
  doneLabel?: string;
  celebrate?: boolean;
  clearedLabel?: string;
  onDone: () => void;
}) {
  const juice = useJuice(celebrating);
  const { colors } = useTheme();
  const confettiColors = useMemo(() => [colors.accent, colors.correct], [colors.accent, colors.correct]);
  const leaving = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (leaving.current !== null) clearTimeout(leaving.current);
    },
    [],
  );
  const finish = () => {
    if (!celebrating) return onDone();
    // A second press during the bounce would leave twice.
    if (leaving.current !== null) return;
    impact();
    juice.play();
    leaving.current = setTimeout(
      () => {
        // Cleared after leaving, so the button works again if the path did not open.
        leaving.current = null;
        onDone();
      },
      juice.quiet ? QUIET_LEAVE_DELAY_MS : LEAVE_DELAY_MS,
    );
  };
  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={juice.styles.screen}>
        {juice.released ? <Fireworks colors={FIREWORK_COLORS} go={juice.fired} onBang={nudge} /> : null}
        <View className="flex-1 justify-end gap-4">
          <Animated.View style={juice.styles.card}>
            {juice.released ? <LightRays color={colors.accent} style={juice.styles.rays} /> : null}
            {juice.released ? (
              <ClearedBanner label={clearedLabel} progress={juice.values.banner} color={colors.correct} />
            ) : null}
            <View className="gap-2 rounded-xl bg-ink p-5">
              <Text accessibilityRole="header" className="text-2xl font-bold text-inverse">
                {title}
              </Text>
              <Animated.View style={juice.styles.score}>
                <Text className="text-4xl font-bold text-accent">
                  {correct} / {total}
                </Text>
              </Animated.View>
              <Text className="text-base text-inverse opacity-80">{message}</Text>
            </View>
            {juice.arriving ? (
              <Confetti
                progress={juice.values.arrivalBurst}
                colors={confettiColors}
                ringColor={colors.accent}
                shape={BURSTS.fountain}
              />
            ) : null}
            {juice.released ? (
              <>
                <Confetti
                  progress={juice.values.firstBurst}
                  colors={confettiColors}
                  ringColor={colors.correct}
                  shape={BURSTS.blast}
                />
                <Confetti
                  progress={juice.values.secondBurst}
                  colors={confettiColors}
                  ringColor={colors.accent}
                  shape={BURSTS.tower}
                />
              </>
            ) : null}
          </Animated.View>
          <Button label={doneLabel} variant={celebrating ? "correct" : "primary"} onPress={finish} />
        </View>
      </Animated.View>
      {juice.released ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: DIM_COLOR }, juice.styles.dim]}
          />
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: FLASH_COLOR }, juice.styles.flash]}
          />
        </>
      ) : null}
    </View>
  );
}
