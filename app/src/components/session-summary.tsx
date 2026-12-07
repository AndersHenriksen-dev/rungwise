import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewInstance,
} from "react-native";
import { useTheme } from "@/theme/theme";
import { Button } from "./button";
import { ButtonBurst, type Point } from "./button-burst";
import { fireworkBang } from "./celebrate";
import { ClearedBanner } from "./cleared-banner";
import { BURSTS, Confetti } from "./confetti";
import { Fireworks } from "./fireworks";
import { type CardBox, ImpactFrames } from "./impact-frame";
import { LightRays } from "./light-rays";
import { useJuice } from "./use-juice";

/**
 * How long after the press the path opens, in ms: the wind-up and impact frames take 1,100 ms and the release 2,300 ms, so every firework has
 * burst and the confetti is falling by the end.
 */
const LEAVE_DELAY_MS = 3400;
/** How far the glow behind the charging button reaches past it, in dp. */
const GLOW_DP = 10;
/** With reduce motion, there is nothing to watch, so the path opens once the taps after the release have ended. */
const QUIET_LEAVE_DELAY_MS = 700;
/** The colour fringes of the split on the hit. */
const SPLIT_COLORS = ["#ff2d75", "#22d3ee"] as const;
/** The flash is white in both schemes: it reads as brightness, not as a colour. The dim before it is black. */
const FLASH_COLOR = "#ffffff";
const DIM_COLOR = "#000000";
/** Firework colours: bright on both the light and the dark ground. */
const FIREWORK_COLORS = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#06b6d4"] as const;

function centreOf(box: CardBox): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Where the finger landed on the button, in dp from its top left corner. The press's page position, less where the
 * root and the button sit, works whichever child of the button was touched. Without one, it is the button's centre.
 */
function tapOn(button: CardBox, rootOffset: Point | null, page?: GestureResponderEvent["nativeEvent"]): Point {
  if (rootOffset === null || page === undefined || !Number.isFinite(page.pageX) || !Number.isFinite(page.pageY)) {
    return { x: button.width / 2, y: button.height / 2 };
  }
  const clamp = (value: number, size: number) => Math.min(Math.max(value, 0), size);
  return {
    x: clamp(page.pageX - rootOffset.x - button.x, button.width),
    y: clamp(page.pageY - rootOffset.y - button.y, button.height),
  };
}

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
  // Where the card is, for the impact frames' drawing. Read from layout, so transforms do not skew it.
  const [card, setCard] = useState<CardBox | null>(null);
  const windowSize = useWindowDimensions();
  const onCardLayout = (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setCard({ x, y, width, height });
  };
  // Where the done button is, where the root sits in the window, and where the finger landed on the button.
  const root = useRef<ViewInstance>(null);
  // Where the root sits in the window: the dim, the flash and the impact frames cover the whole window from there, so
  // the zoomed screen and the button's glow never show past their edges.
  const [rootOffset, setRootOffset] = useState<Point | null>(null);
  const onScreenLayout = () => {
    root.current?.measureInWindow((left: number, top: number) => {
      if (Number.isFinite(left) && Number.isFinite(top)) setRootOffset({ x: left, y: top });
    });
  };
  const [button, setButton] = useState<CardBox | null>(null);
  const [tap, setTap] = useState<Point | null>(null);
  const onButtonLayout = (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setButton({ x, y, width, height });
  };
  const buttonSize = useMemo(() => (button === null ? null : { width: button.width, height: button.height }), [button]);
  const offset = rootOffset ?? { x: 0, y: 0 };
  const burstProps = {
    charge: juice.values.charge,
    burst: juice.values.burst,
    glowColor: colors.accent,
    shardColor: colors.correct,
  };
  // The card and the hit, in window coordinates, for the impact frames.
  const cardInWindow = useMemo(
    () => (card === null ? null : { ...card, x: card.x + offset.x, y: card.y + offset.y }),
    [card, offset.x, offset.y],
  );
  const hit = useMemo(
    () => (button === null || tap === null ? null : { x: button.x + tap.x + offset.x, y: button.y + tap.y + offset.y }),
    [button, tap, offset.x, offset.y],
  );
  const leaving = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (leaving.current !== null) clearTimeout(leaving.current);
    },
    [],
  );
  const finish = (event?: GestureResponderEvent) => {
    if (!celebrating) return onDone();
    // A second press during the bounce would leave twice.
    if (leaving.current !== null) return;
    if (button !== null) {
      const box = button;
      const page = event?.nativeEvent;
      setTap(tapOn(box, rootOffset, page));
      // Measured again now, since the screen may have still been sliding in when it was laid out.
      root.current?.measureInWindow((left: number, top: number) => {
        if (!Number.isFinite(left) || !Number.isFinite(top)) return;
        const fresh = { x: left, y: top };
        setRootOffset(fresh);
        setTap(tapOn(box, fresh, page));
      });
    }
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
    <View ref={root} style={{ flex: 1 }} onLayout={onScreenLayout}>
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
          <View onLayout={onButtonLayout}>
            <Animated.View style={juice.styles.button}>
              <Animated.View style={juice.styles.buttonGone}>
                {juice.released ? (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      {
                        position: "absolute",
                        left: -GLOW_DP,
                        right: -GLOW_DP,
                        top: -GLOW_DP,
                        bottom: -GLOW_DP,
                        borderRadius: 14 + GLOW_DP,
                        backgroundColor: colors.accent,
                      },
                      juice.styles.glow,
                    ]}
                  />
                ) : null}
                <Button label={doneLabel} variant={celebrating ? "correct" : "primary"} onPress={finish} />
              </Animated.View>
              {juice.released && tap !== null && buttonSize !== null ? (
                <ButtonBurst part="charge" tap={tap} size={buttonSize} {...burstProps} />
              ) : null}
            </Animated.View>
            {juice.shattered && tap !== null && buttonSize !== null ? (
              <ButtonBurst part="shards" tap={tap} size={buttonSize} {...burstProps} />
            ) : null}
          </View>
        </View>
      </Animated.View>
      {juice.released ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: -offset.x,
            top: -offset.y,
            width: windowSize.width,
            height: windowSize.height,
          }}
        >
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: DIM_COLOR }, juice.styles.dim]}
          />
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: FLASH_COLOR }, juice.styles.flash]}
          />
          {cardInWindow !== null && windowSize.width > 0 && windowSize.height > 0 ? (
            <ImpactFrames
              frame={juice.values.frame}
              card={cardInWindow}
              centre={hit ?? centreOf(cardInWindow)}
              width={windowSize.width}
              height={windowSize.height}
              dark={scheme === "dark"}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
