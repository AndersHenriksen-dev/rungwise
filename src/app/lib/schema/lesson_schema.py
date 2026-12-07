"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class Kind(Enum):
    """
    toolkit for a proven method, formula, checklist or template; overview for a map of a field.
    """

    toolkit = "toolkit"
    overview = "overview"


class Reference(BaseModel):
    """
    An optional card to come back to: a toolkit (a named, published method, used as its source states it) or an overview of a field.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    kind: Kind
    """
    toolkit for a proven method, formula, checklist or template; overview for a map of a field.
    """
    title: Annotated[str, Field(min_length=1)]
    """
    The card's heading; for a toolkit, the method's name as its source gives it.
    """
    body: Annotated[str, Field(min_length=1)]
    """
    The card as Markdown, in the same subset as the lesson body.
    """
    sources: Annotated[list[str], Field(min_length=1)]
    """
    Ids of the sources the card relies on; for a toolkit, where the method is published.
    """


class Lesson(BaseModel):
    """
    The reading for one node: up to about 1,000 words of Markdown with derivations and worked examples.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable identifier; equal to the node id, since each node has one lesson.
    """
    nodeId: Annotated[str, Field(min_length=1)]
    """
    Id of the node the lesson teaches.
    """
    title: Annotated[str, Field(min_length=1)]
    """
    Heading shown above the lesson.
    """
    useWhen: Annotated[str | None, Field(min_length=1)] = None
    """
    One sentence naming the work situation the lesson is for, shown above it and in the Notes tab.
    """
    body: Annotated[str, Field(min_length=1)]
    """
    The lesson as Markdown. Maths is plain text with Unicode symbols such as the multiplication sign and superscripts, not LaTeX.
    """
    reference: Reference | None = None
    """
    An optional card to come back to: a toolkit (a named, published method, used as its source states it) or an overview of a field.
    """
    sources: Annotated[list[str], Field(min_length=1)]
    """
    Ids of the sources the lesson relies on.
    """
    validAsOf: date
    """
    The day the content was last checked against its sources, as YYYY-MM-DD.
    """
