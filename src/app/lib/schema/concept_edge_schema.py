"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class ConceptEdge(BaseModel):
    """
    A prerequisite link in the concept graph: the node `from` must be learned before the node `to`.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    from_: Annotated[str, Field(alias="from", min_length=1)]
    """
    Id of the prerequisite node.
    """
    to: Annotated[str, Field(min_length=1)]
    """
    Id of the node that depends on it.
    """
