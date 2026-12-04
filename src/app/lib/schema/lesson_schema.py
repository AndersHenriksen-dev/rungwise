"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from datetime import date
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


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
    body: Annotated[str, Field(min_length=1)]
    """
    The lesson as Markdown. Maths is plain text with Unicode symbols such as the multiplication sign and superscripts, not LaTeX.
    """
    sources: Annotated[list[str], Field(min_length=1)]
    """
    Ids of the sources the lesson relies on.
    """
    validAsOf: date
    """
    The day the content was last checked against its sources, as YYYY-MM-DD.
    """
