"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from enum import Enum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, RootModel


class Format(Enum):
    """
    How the values are written, as in question placeholders. Defaults to none.
    """

    kr = "kr"
    int = "int"
    pct = "pct"
    pct1 = "pct1"


class Direction(Enum):
    """
    Which way the flow reads. Defaults to right.
    """

    right = "right"
    down = "down"


class Quadrant(RootModel[str]):
    root: Annotated[str, Field(max_length=16, min_length=1)]


class XLabel(RootModel[str]):
    root: Annotated[str, Field(max_length=8, min_length=1)]


class Kind(Enum):
    """
    What the box stands for, which sets its colour and shape. step and decision are the plain kinds for diagrams that are not about AI.
    """

    llm = "llm"
    tool = "tool"
    gate = "gate"
    human = "human"
    data = "data"
    end = "end"
    step = "step"
    decision = "decision"


class FlowNode(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Unique within the diagram; edges refer to it.
    """
    label: Annotated[str, Field(max_length=24, min_length=1)]
    """
    The text in the box. About 14 characters fit on a phone.
    """
    kind: Kind
    """
    What the box stands for, which sets its colour and shape. step and decision are the plain kinds for diagrams that are not about AI.
    """
    highlight: bool | None = None
    """
    Draw the box in the accent colour, for a path the lesson is about, such as the critical path.
    """


class FlowEdge(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    from_: Annotated[str, Field(alias="from", min_length=1)]
    to: Annotated[str, Field(min_length=1)]
    label: Annotated[str | None, Field(max_length=16, min_length=1)] = None
    """
    A short word on the arrow, such as pass or revise.
    """
    highlight: bool | None = None
    """
    Draw the arrow in the accent colour and thicker, for a path the lesson is about.
    """


class Bar(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    label: Annotated[str, Field(max_length=12, min_length=1)]
    """
    Up to 12 characters, which fit beside the bars on a phone.
    """
    value: Annotated[float, Field(ge=0.0)]
    highlight: bool | None = None
    """
    Draw this bar in the accent colour, for the number the example is about.
    """


class MatrixAxis(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    label: Annotated[str, Field(max_length=20, min_length=1)]
    """
    What the axis measures, such as Value or Effort.
    """
    low: Annotated[str, Field(max_length=6, min_length=1)]
    """
    The word at the low end, such as low or rare. Up to 6 characters, which fit left of the grid.
    """
    high: Annotated[str, Field(max_length=6, min_length=1)]
    """
    The word at the high end, such as high or likely. Up to 6 characters, which fit left of the grid.
    """


class MatrixItem(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    label: Annotated[str, Field(max_length=12, min_length=1)]
    """
    Up to 12 characters, which fit beside the dot on a phone. Unique within the chart.
    """
    x: Annotated[float, Field(ge=0.0, le=1.0)]
    """
    Position along the x axis, from 0 (low) to 1 (high).
    """
    y: Annotated[float, Field(ge=0.0, le=1.0)]
    """
    Position along the y axis, from 0 (low) to 1 (high).
    """
    highlight: bool | None = None
    """
    Draw this item in the accent colour, for the one the example is about.
    """


class LineSeries(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    label: Annotated[str, Field(max_length=12, min_length=1)]
    """
    Up to 12 characters, shown in the legend. Unique within the chart.
    """
    values: Annotated[list[float], Field(max_length=24, min_length=2)]
    """
    One value per x label, from the first. A series may stop early, such as actual cost so far against the full plan.
    """
    dashed: bool | None = None
    """
    Draw the line dashed, for a plan or a forecast.
    """
    highlight: bool | None = None
    """
    Draw the line in the accent colour, for the series the example is about. At most one series is highlighted.
    """


class LossRecoveryVisual(BaseModel):
    """
    A loss as a share of the start, and the larger gain it takes to get back.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["lossRecovery"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    loss: Annotated[float, Field(ge=0.05, le=0.8)]
    """
    The loss as a fraction of the start, for example 0.3 for 30%.
    """
    start: Annotated[float | None, Field(gt=0.0)] = None
    """
    The amount before the loss, in kroner, so the picture follows the lesson's worked example. Without it the start is 100.
    """
    interactive: bool | None = None
    """
    Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.
    """


class GrowthVisual(BaseModel):
    """
    Compound growth against simple growth of the same amount, with interest on interest shaded between them.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["growth"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    principal: Annotated[float, Field(gt=0.0)]
    """
    An amount in kroner.
    """
    rate: Annotated[float, Field(ge=0.01, le=0.12)]
    """
    A yearly rate as a fraction, for example 0.05 for 5%. With sliders on, the slider moves in whole percent from 1% to 12%.
    """
    years: Annotated[int, Field(ge=5, le=40)]
    """
    Years shown.
    """
    interactive: bool | None = None
    """
    Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.
    """


class DiscountVisual(BaseModel):
    """
    An amount received in the future, stepped back to today one year at a time.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["discount"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    amount: Annotated[float, Field(gt=0.0)]
    """
    An amount in kroner.
    """
    rate: Annotated[float, Field(ge=0.01, le=0.12)]
    """
    A yearly rate as a fraction, for example 0.05 for 5%. With sliders on, the slider moves in whole percent from 1% to 12%.
    """
    years: Annotated[int, Field(ge=2, le=12)]
    """
    Years until the amount is received.
    """
    interactive: bool | None = None
    """
    Show sliders so the reader can change the numbers. Off by default: use it only where moving a number teaches something a still picture cannot.
    """


class BarsVisual(BaseModel):
    """
    The numbers of a worked example as labelled bars, such as a balance year by year or two fees side by side.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["bars"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    format: Format | None = None
    """
    How the values are written, as in question placeholders. Defaults to none.
    """
    bars: Annotated[list[Bar], Field(max_length=12, min_length=2)]


class FlowVisual(BaseModel):
    """
    Boxes joined by arrows, laid out automatically. An edge may point back to an earlier box, which draws a loop.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["flow"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    direction: Direction | None = None
    """
    Which way the flow reads. Defaults to right.
    """
    nodes: Annotated[list[FlowNode], Field(max_length=10, min_length=2)]
    edges: Annotated[list[FlowEdge], Field(max_length=16, min_length=1)]


class MatrixVisual(BaseModel):
    """
    A 2x2 grid with labelled axes and items placed on it, such as value against effort or probability against impact.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["matrix"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    x: MatrixAxis
    y: MatrixAxis
    quadrants: Annotated[list[Quadrant] | None, Field(max_length=4, min_length=4)] = None
    """
    A name for each quadrant, in reading order: top left, top right, bottom left, bottom right.
    """
    items: Annotated[list[MatrixItem], Field(max_length=8, min_length=1)]


class LinesVisual(BaseModel):
    """
    Up to three series over time as lines, such as a cumulative budget against actual cost.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    type: Literal["lines"]
    caption: Annotated[str | None, Field(max_length=140, min_length=1)] = None
    """
    A short line shown under the picture.
    """
    format: Format | None = None
    """
    How the values are written, as in question placeholders. Defaults to none.
    """
    xLabels: Annotated[list[XLabel], Field(max_length=24, min_length=2)]
    """
    The label of each point in time, such as M1 to M12. The first and last are always shown, others where they fit.
    """
    series: Annotated[list[LineSeries], Field(max_length=3, min_length=1)]


class Visual(
    RootModel[LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual | MatrixVisual | LinesVisual]
):
    root: Annotated[
        LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual | MatrixVisual | LinesVisual,
        Field(title="Visual"),
    ]
    """
    A picture inside a lesson, written as a fenced ```visual block of YAML in the lesson's Markdown. It draws the lesson's worked example; a few types can show sliders when `interactive` is true.
    """
