"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from enum import StrEnum
from typing import Annotated, Any

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field


class Depth(StrEnum):
    """
    The question's depth level. Inline rather than a $ref, because the generator does not resolve references across files.
    """

    remember = "remember"
    understand = "understand"
    apply = "apply"
    analyse = "analyse"
    evaluate = "evaluate"


class Format(StrEnum):
    multipleChoice = "multipleChoice"
    numeric = "numeric"
    ordering = "ordering"
    spotTheError = "spotTheError"
    scenario = "scenario"
    freeText = "freeText"


class Context(StrEnum):
    """
    Where the answer was given: a new lesson, a spaced review or a checkpoint.
    """

    lesson = "lesson"
    review = "review"
    checkpoint = "checkpoint"


class AnswerEvent(BaseModel):
    """
    One answer to one question: a row in the append-only event log that the phone writes and Supabase stores. Mastery and FSRS state are recomputed from these, so a row is never changed after it is written.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$")]
    """
    UUIDv7 made on the device, so ids sort by creation time and a resend is recognised as the same event.
    """
    questionId: Annotated[str, Field(min_length=1)]
    nodeId: Annotated[str, Field(min_length=1)]
    depth: Depth
    """
    The question's depth level. Inline rather than a $ref, because the generator does not resolve references across files.
    """
    format: Format
    context: Context
    """
    Where the answer was given: a new lesson, a spaced review or a checkpoint.
    """
    checkpointId: Annotated[str | None, Field(min_length=1)] = None
    """
    Set on checkpoint answers only: the id of the last node the checkpoint covers.
    """
    correct: bool
    answeredAt: AwareDatetime
    """
    When the answer was given, ISO 8601 with a time zone.
    """
    deviceId: Annotated[str, Field(min_length=1)]
    """
    A random id per install, so a merged log still says where each answer came from.
    """
    response: Any | None = None
    """
    What was answered, in the question format's own shape. Kept for the stats screen and later re-grading.
    """
