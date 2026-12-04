"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from . import depth_level_schema


class RangeParam(BaseModel):
    """
    min + k * step for a uniform whole k, so max is reachable when it lies on the grid.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    min: float
    max: float
    step: Annotated[float, Field(gt=0.0)]


class ValuesParam(BaseModel):
    """
    One of these values, uniformly.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    values: Annotated[list[float], Field(min_length=1)]


class Choice(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    text: Annotated[str, Field(min_length=1)]
    """
    The option text. May hold placeholders.
    """
    correct: bool


class AbsoluteTolerance(BaseModel):
    """
    How far the typed answer may be from the exact one.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    absolute: Annotated[float, Field(gt=0.0)]


class RelativeTolerance(BaseModel):
    """
    How far the typed answer may be from the exact one.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    relative: Annotated[float, Field(gt=0.0)]


class NumericAnswer(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    expression: Annotated[str, Field(title="Expression")]
    """
    Arithmetic over parameter and derived names: numbers, + - * / **, parentheses, and ln, log10, exp, sqrt, abs, min, max, floor, ceil, round(x, n).
    """
    unit: Annotated[str | None, Field(min_length=1)] = None
    """
    Shown next to the number pad, for example kr, % or years.
    """
    tolerance: AbsoluteTolerance | RelativeTolerance
    """
    How far the typed answer may be from the exact one.
    """


class MultipleChoiceQuestion(BaseModel):
    """
    Pick the one correct option.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier: the node id, a slash, then a kebab-case slug unique within the node.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the question tests.
    """
    depth: depth_level_schema.DepthLevel
    prompt: Annotated[str, Field(min_length=1)]
    """
    The question text. May hold {name} or {name:format} placeholders.
    """
    explanation: Annotated[str, Field(min_length=1)]
    """
    Shown after answering: why the right answer is right. May hold placeholders.
    """
    params: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], RangeParam | ValuesParam] | None,
        Field(title="Params"),
    ] = None
    """
    Parameters drawn fresh on every attempt, by name.
    """
    derived: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], str] | None, Field(title="Derived")
    ] = None
    """
    Values computed from the parameters, by name, evaluated in the order written.
    """
    sources: list[str] | None = None
    """
    Ids of the sources the question relies on, when they differ from the lesson's.
    """
    format: Literal["multipleChoice"]
    options: Annotated[list[Choice], Field(max_length=5, min_length=3)]
    """
    Exactly one option is correct. The app shuffles them.
    """


class NumericQuestion(BaseModel):
    """
    Type a number on the number pad.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier: the node id, a slash, then a kebab-case slug unique within the node.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the question tests.
    """
    depth: depth_level_schema.DepthLevel
    prompt: Annotated[str, Field(min_length=1)]
    """
    The question text. May hold {name} or {name:format} placeholders.
    """
    explanation: Annotated[str, Field(min_length=1)]
    """
    Shown after answering: why the right answer is right. May hold placeholders.
    """
    params: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], RangeParam | ValuesParam] | None,
        Field(title="Params"),
    ] = None
    """
    Parameters drawn fresh on every attempt, by name.
    """
    derived: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], str] | None, Field(title="Derived")
    ] = None
    """
    Values computed from the parameters, by name, evaluated in the order written.
    """
    sources: list[str] | None = None
    """
    Ids of the sources the question relies on, when they differ from the lesson's.
    """
    format: Literal["numeric"]
    answer: NumericAnswer


class OrderingQuestion(BaseModel):
    """
    Put the steps in order.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier: the node id, a slash, then a kebab-case slug unique within the node.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the question tests.
    """
    depth: depth_level_schema.DepthLevel
    prompt: Annotated[str, Field(min_length=1)]
    """
    The question text. May hold {name} or {name:format} placeholders.
    """
    explanation: Annotated[str, Field(min_length=1)]
    """
    Shown after answering: why the right answer is right. May hold placeholders.
    """
    params: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], RangeParam | ValuesParam] | None,
        Field(title="Params"),
    ] = None
    """
    Parameters drawn fresh on every attempt, by name.
    """
    derived: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], str] | None, Field(title="Derived")
    ] = None
    """
    Values computed from the parameters, by name, evaluated in the order written.
    """
    sources: list[str] | None = None
    """
    Ids of the sources the question relies on, when they differ from the lesson's.
    """
    format: Literal["ordering"]
    steps: Annotated[list[str], Field(max_length=7, min_length=3)]
    """
    The steps in the correct order. The app shuffles them.
    """


class SpotTheErrorQuestion(BaseModel):
    """
    Tap the line of a worked solution that holds the mistake.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier: the node id, a slash, then a kebab-case slug unique within the node.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the question tests.
    """
    depth: depth_level_schema.DepthLevel
    prompt: Annotated[str, Field(min_length=1)]
    """
    The question text. May hold {name} or {name:format} placeholders.
    """
    explanation: Annotated[str, Field(min_length=1)]
    """
    Shown after answering: why the right answer is right. May hold placeholders.
    """
    params: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], RangeParam | ValuesParam] | None,
        Field(title="Params"),
    ] = None
    """
    Parameters drawn fresh on every attempt, by name.
    """
    derived: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], str] | None, Field(title="Derived")
    ] = None
    """
    Values computed from the parameters, by name, evaluated in the order written.
    """
    sources: list[str] | None = None
    """
    Ids of the sources the question relies on, when they differ from the lesson's.
    """
    format: Literal["spotTheError"]
    lines: Annotated[list[str], Field(max_length=8, min_length=3)]
    """
    The worked solution, one step per line.
    """
    errorLine: Annotated[int, Field(ge=0)]
    """
    Zero-based index of the wrong line.
    """


class ScenarioQuestion(BaseModel):
    """
    Which option wins, and why: pick the winner, then the reason.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier: the node id, a slash, then a kebab-case slug unique within the node.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the question tests.
    """
    depth: depth_level_schema.DepthLevel
    prompt: Annotated[str, Field(min_length=1)]
    """
    The question text. May hold {name} or {name:format} placeholders.
    """
    explanation: Annotated[str, Field(min_length=1)]
    """
    Shown after answering: why the right answer is right. May hold placeholders.
    """
    params: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], RangeParam | ValuesParam] | None,
        Field(title="Params"),
    ] = None
    """
    Parameters drawn fresh on every attempt, by name.
    """
    derived: Annotated[
        dict[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9_]*$")], str] | None, Field(title="Derived")
    ] = None
    """
    Values computed from the parameters, by name, evaluated in the order written.
    """
    sources: list[str] | None = None
    """
    Ids of the sources the question relies on, when they differ from the lesson's.
    """
    format: Literal["scenario"]
    options: Annotated[list[Choice], Field(max_length=4, min_length=2)]
    """
    The options to compare. Exactly one wins.
    """
    reasons: Annotated[list[Choice], Field(max_length=4, min_length=3)]
    """
    Candidate reasons. Exactly one is the right one.
    """
