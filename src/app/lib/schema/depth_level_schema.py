"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from enum import StrEnum


class DepthLevel(StrEnum):
    """
    A depth level of a node, following Bloom's taxonomy from the lowest to the highest.
    """

    remember = "remember"
    understand = "understand"
    apply = "apply"
    analyse = "analyse"
    evaluate = "evaluate"
