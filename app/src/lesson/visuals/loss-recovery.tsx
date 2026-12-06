import { formatValue } from "@rungwise/engine";
import type { Visual } from "@rungwise/schema";
import { useState } from "react";
import { Text } from "react-native";
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from "react-native-svg";
import { Slider } from "@/components/slider";
import { useVisualColors, VisualFrame } from "./visual-frame";
import { recoveryGain } from "./visual-maths";

type LossRecoveryVisual = Extract<Visual, { type: "lossRecovery" }>;

const BARS_HEIGHT = 190;
const CURVE_HEIGHT = 140;
/** The curve's axes: losses up to 80% (the schema's limit), gains up to 400%, which an 80% loss needs. */
const MAX_LOSS = 0.8;
const MAX_GAIN = 4;
const LOSS_STEP = 0.05;

/** A loss reads as the lesson writes it (30%); the gain gets one decimal (42.9%), since it is rarely round. */
const lossText = (value: number) => formatValue(value, "pct");
const gainText = (value: number) => formatValue(value, "pct1");

function Bars({
  loss,
  start,
  amount,
  width,
}: {
  loss: number;
  start: number;
  amount: (value: number) => string;
  width: number;
}) {
  const c = useVisualColors();
  const top = 20;
  const bottom = BARS_HEIGHT - 22;
  const height = bottom - top;
  const barWidth = Math.min(64, width / 5);
  const lossTop = top + height * loss;
  const xs = [0.17, 0.5, 0.83].map((share) => width * share - barWidth / 2);
  const label = (x: number, y: number, text: string, fill = c("ink"), weight: "400" | "700" = "700") => (
    <SvgText x={x + barWidth / 2} y={y} fill={fill} fontSize={12} fontWeight={weight} textAnchor="middle">
      {text}
    </SvgText>
  );
  const [startX = 0, afterX = 0, backX = 0] = xs;
  return (
    <Svg width={width} height={BARS_HEIGHT}>
      <Line x1={0} x2={width} y1={top} y2={top} stroke={c("line")} strokeDasharray="4 4" />
      <Rect x={startX} y={top} width={barWidth} height={height} rx={8} fill={c("bar")} />
      <Rect
        x={afterX}
        y={top}
        width={barWidth}
        height={lossTop - top}
        rx={8}
        fill={c("incorrect-soft")}
        stroke={c("incorrect")}
        strokeDasharray="4 3"
      />
      <Rect x={afterX} y={lossTop} width={barWidth} height={bottom - lossTop} rx={8} fill={c("bar")} />
      <Rect x={backX} y={lossTop} width={barWidth} height={bottom - lossTop} rx={8} fill={c("bar")} />
      <Rect x={backX} y={top} width={barWidth} height={lossTop - top} rx={8} fill={c("accent")} />
      {label(startX, top - 6, amount(start))}
      {label(backX, top - 6, amount(start))}
      {label(afterX, (top + lossTop) / 2 + 4, `−${lossText(loss)}`, c("incorrect"))}
      {label(backX, (top + lossTop) / 2 + 4, `+${gainText(recoveryGain(loss))}`, c("on-accent"))}
      {label(afterX, lossTop + 16, amount(start * (1 - loss)))}
      {label(backX, lossTop + 16, amount(start * (1 - loss)))}
      {label(startX, BARS_HEIGHT - 4, "Start", c("muted"), "400")}
      {label(afterX, BARS_HEIGHT - 4, "After the loss", c("muted"), "400")}
      {label(backX, BARS_HEIGHT - 4, "Climb back", c("muted"), "400")}
    </Svg>
  );
}

function Curve({ loss, width }: { loss: number; width: number }) {
  const c = useVisualColors();
  const left = 36;
  const right = 8;
  const top = 14;
  const bottom = 20;
  const x = (value: number) => left + ((width - left - right) * value) / MAX_LOSS;
  const y = (value: number) =>
    CURVE_HEIGHT - bottom - ((CURVE_HEIGHT - bottom - top) * Math.min(value, MAX_GAIN)) / MAX_GAIN;
  const curve = Array.from({ length: 81 }, (_, step) => step / 100)
    .map((value, step) => `${step === 0 ? "M" : "L"}${x(value).toFixed(1)} ${y(recoveryGain(value)).toFixed(1)}`)
    .join("");
  const text = (tx: number, ty: number, value: string, anchor: "start" | "middle" | "end") => (
    <SvgText key={`${value}-${tx}-${ty}`} x={tx} y={ty} fill={c("muted")} fontSize={11} textAnchor={anchor}>
      {value}
    </SvgText>
  );
  return (
    <Svg width={width} height={CURVE_HEIGHT}>
      <Line x1={left} x2={width - right} y1={y(0)} y2={y(0)} stroke={c("line")} />
      {[0, 1, 2, 3, 4].map((gain) => text(left - 6, y(gain) + 4, `${gain * 100}%`, "end"))}
      {[0, 0.2, 0.4, 0.6, 0.8].map((value) =>
        text(x(value), CURVE_HEIGHT - 4, `${Math.round(value * 100)}%`, value === MAX_LOSS ? "end" : "middle"),
      )}
      <Path
        d={`M${x(0)} ${y(0)}L${x(MAX_LOSS)} ${y(MAX_LOSS)}`}
        stroke={c("muted")}
        strokeDasharray="3 4"
        fill="none"
      />
      {text(x(MAX_LOSS), y(MAX_LOSS) + 16, "if it were equal", "end")}
      <Path d={curve} stroke={c("ink")} strokeWidth={2.5} fill="none" />
      <Line x1={x(loss)} x2={x(loss)} y1={y(recoveryGain(loss))} y2={y(0)} stroke={c("accent")} strokeWidth={2} />
      <Circle cx={x(loss)} cy={y(recoveryGain(loss))} r={6} fill={c("accent")} stroke={c("surface")} strokeWidth={2} />
    </Svg>
  );
}

/** A loss and the larger gain that undoes it, as three bars, then the gain needed for every loss as a curve. */
export function LossRecovery({ visual }: { visual: LossRecoveryVisual }) {
  const [loss, setLoss] = useState(visual.loss);
  const start = visual.start ?? 100;
  const amount = (value: number) => (visual.start === undefined ? formatValue(value, "int") : formatValue(value, "kr"));
  const gain = recoveryGain(loss);
  const summary = (
    <Text>
      {amount(start)} falls <Text className="font-bold text-incorrect">{lossText(loss)}</Text> to{" "}
      {amount(start * (1 - loss))}. Getting back to {amount(start)} takes{" "}
      <Text className="font-bold text-correct">+{gainText(gain)}</Text>, because the gain is measured from the smaller
      amount.
    </Text>
  );
  return (
    <VisualFrame
      label={`Bars and a curve: a ${lossText(loss)} loss needs a ${gainText(gain)} gain to recover`}
      summary={summary}
      caption={visual.caption ?? "The gain needed rises faster than the loss. Past 50% it is more than double."}
      controls={
        visual.interactive ? (
          <Slider
            label="Loss"
            min={LOSS_STEP}
            max={MAX_LOSS}
            step={LOSS_STEP}
            value={loss}
            display={lossText(loss)}
            onChange={setLoss}
          />
        ) : null
      }
    >
      {(width) => (
        <>
          <Bars loss={loss} start={start} amount={amount} width={width} />
          <Curve loss={loss} width={width} />
        </>
      )}
    </VisualFrame>
  );
}
