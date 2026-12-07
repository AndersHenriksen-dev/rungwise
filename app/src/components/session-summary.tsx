import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, type LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/theme";
import { Button } from "./button";
import { fireworkBang } from "./celebrate";
import { ClearedBanner } from "./cleared-banner";
import { BURSTS, Confetti } from "./confetti";
import { Fireworks } from "./fireworks";
import { type CardBox, ImpactFrames } from "./impact-frame";
import { LightRays } from "./light-rays";
import { useJuice } from "./use-juice";

/**
 * How long after the press the path opens, in ms: the wind-up and impact frames take 280 ms, and every firework has
 * burst and the confetti is falling by the end.
 */
const LEAVE_DELAY_MS = 1900;
/** With reduce motion, there is nothing to watch, so the path opens once the taps after the release have ended. */
const QUIET_LEAVE_DELAY_MS = 700;
/** The colour fringes of the split on the hit. */
const SPLIT_COLORS = ["#ff2d75", "#22d3ee"] as const;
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
  const { colors, scheme } = useTheme();
  const confettiColors = useMemo(() => [colors.accent, colors.correct], [colors.accent, colors.correct]);
  // Where the screen and the card are, for the impact frames' drawing. Read from layout, so transforms do not skew it.
  const [screenSize, setScreenSize] = useState<{ width: number; height: number } | null>(null);
  const [card, setCard] = useState<CardBox | null>(null);
  const onScreenLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setScreenSize({ width, height });
  };
  const onCardLayout = (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setCard({ x, y, width, height });
  };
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
    <View style={{ flex: 1 }} onLayout={onScreenLayout}>
      <Animated.View style={juice.styles.screen}>
        {juice.released ? <Fireworks colors={FIREWORK_COLORS} go={juice.fired} onBang={fireworkBang} /> : null}
        <View className="flex-1 justify-end gap-4">
          <Animated.View style={juice.styles.card} onLayout={onCardLayout}>
            {juice.released
              ? juice.styles.splits.map((style, index) => (
                  <Animated.View
                    key={SPLIT_COLORS[index]}
                    pointerEvents="none"
                    style={[
                      StyleSheet.absoluteFill,
                      { borderRadius: 20, borderWidth: 3, borderColor: SPLIT_COLORS[index] },
                      style,
                    ]}
                  />
                ))
              : null}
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
          {screenSize !== null && card !== null ? (
            <ImpactFrames
              frame={juice.values.frame}
              card={card}
              width={screenSize.width}
              height={screenSize.height}
              dark={scheme === "dark"}
            />
          ) : null}
        </>
      ) : null}
    </View>
  );
}
