"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class ConceptNode(BaseModel):
    """
    One concept in the shared graph: one idea, taught by one lesson.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable kebab-case identifier, unique across every area.
    """
    title: Annotated[str, Field(min_length=1)]
    """
    Short human-readable name.
    """
    area: Annotated[str, Field(min_length=1)]
    """
    The area whose route this node sits on, for example personal-finance-dk.
    """
