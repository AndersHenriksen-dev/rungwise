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


class Kind(Enum):
    """
    What the box stands for, which sets its colour and shape.
    """

    llm = "llm"
    tool = "tool"
    gate = "gate"
    human = "human"
    data = "data"
    end = "end"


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
    What the box stands for, which sets its colour and shape.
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


class Visual(RootModel[LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual]):
    root: Annotated[LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual, Field(title="Visual")]
    """
    A picture inside a lesson, written as a fenced ```visual block of YAML in the lesson's Markdown. It draws the lesson's worked example; a few types can show sliders when `interactive` is true.
    """
