"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from datetime import date
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class Source(BaseModel):
    """
    A document that lessons and questions cite, with the licence it is used under.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    id: Annotated[str, Field(pattern="^[a-z0-9]+(-[a-z0-9]+)*$")]
    """
    Stable kebab-case identifier that lessons and questions cite.
    """
    title: Annotated[str, Field(min_length=1)]
    """
    Title of the page or document.
    """
    publisher: Annotated[str, Field(min_length=1)]
    """
    Who publishes it, for example Skatteforvaltningen.
    """
    url: Annotated[str, Field(pattern="^https://")]
    """
    Where to read it.
    """
    licence: Annotated[str, Field(min_length=1)]
    """
    The terms the content is used under, for example CC BY 4.0, or the publisher's reuse terms.
    """
    accessedOn: date
    """
    The day the source was last read and checked, as YYYY-MM-DD.
    """
