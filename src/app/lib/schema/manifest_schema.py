"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class Pack(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    area: Annotated[str, Field(min_length=1)]
    """
    The area the pack covers.
    """
    version: Annotated[int, Field(ge=1)]
    """
    Pack version; a higher number replaces a lower one.
    """
    url: Annotated[str, Field(pattern="^https://")]
    """
    Where to download the pack.
    """
    sha256: Annotated[str, Field(pattern="^[a-f0-9]{64}$")]
    """
    Hex SHA-256 of the pack file, checked after download.
    """


class Manifest(BaseModel):
    """
    The list of published content packs, which the app reads to decide what to download.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    packs: list[Pack]
