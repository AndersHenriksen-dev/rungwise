"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

from . import concept_edge_schema, concept_node_schema, lesson_schema, question_schema, source_schema


class Topic(Enum):
    """
    The topic the area belongs under in the app: finance, ai or management.
    """

    finance = "finance"
    ai = "ai"
    management = "management"


class Section(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
    )
    title: Annotated[str, Field(min_length=1)]
    """
    The section's name, for example The EU AI Act.
    """
    startNodeId: Annotated[str, Field(min_length=1)]
    """
    The first node of the section on the route.
    """


class ContentPack(BaseModel):
    """
    Everything the app needs for one area, published as one versioned, read-only JSON file.
    """

    model_config = ConfigDict(
        extra="forbid",
    )
    area: Annotated[str, Field(min_length=1)]
    """
    The area this pack covers, for example personal-finance-dk.
    """
    title: Annotated[str | None, Field(min_length=1)] = None
    """
    The area's display name, for example Personal finance (Denmark).
    """
    topic: Topic | None = None
    """
    The topic the area belongs under in the app: finance, ai or management.
    """
    sections: list[Section] | None = None
    """
    Named parts of the area, each starting at a node on the route and running to the next section's start, in route order.
    """
    version: Annotated[int, Field(ge=1)]
    """
    Pack version; a higher number replaces a lower one.
    """
    validAsOf: date
    """
    The oldest validAsOf of any lesson in the pack, as YYYY-MM-DD.
    """
    route: list[str]
    """
    Node ids in the order the path shows them. Every node in the pack appears once.
    """
    nodes: list[concept_node_schema.ConceptNode]
    edges: list[concept_edge_schema.ConceptEdge]
    lessons: list[lesson_schema.Lesson]
    questions: list[
        question_schema.MultipleChoiceQuestion
        | question_schema.NumericQuestion
        | question_schema.OrderingQuestion
        | question_schema.SpotTheErrorQuestion
        | question_schema.ScenarioQuestion
    ]
    sources: list[source_schema.Source]
