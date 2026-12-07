"""Read `content/` into typed objects, so every check and the pack builder work on parsed data only.

The layout is described in docs/content-format.md. Questions and lessons are parsed into the models generated from
the JSON Schema, after the loader adds what the folder already says (the node id), so the files do not repeat it.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import Annotated

import yaml
from pydantic import Field, TypeAdapter

from app.lib.schema.content_pack_schema import Topic
from app.lib.schema.lesson_schema import Kind, Lesson, Reference
from app.lib.schema.question_schema import (
    MultipleChoiceQuestion,
    NumericQuestion,
    OrderingQuestion,
    ScenarioQuestion,
    SpotTheErrorQuestion,
)
from app.lib.schema.source_schema import Source
from app.lib.shared.settings import Strict

Question = Annotated[
    MultipleChoiceQuestion | NumericQuestion | OrderingQuestion | SpotTheErrorQuestion | ScenarioQuestion,
    Field(discriminator="format"),
]


class ReferenceFile(Strict):
    """The `reference:` entry of `node.yaml`: what kind of card `reference.md` is, its heading and its sources."""

    kind: Kind
    title: str
    sources: list[str]


class NodeFile(Strict):
    """`node.yaml`: what the folder name and the lesson file do not already say about a node."""

    title: str
    useWhen: str | None = None
    reference: ReferenceFile | None = None
    area: str
    prerequisites: list[str] = Field(default_factory=list)
    sources: list[str]
    validAsOf: date


class SectionFile(Strict):
    """A named part of an area: it starts at `start` and runs to the next section's start on the route."""

    title: str
    start: str


class AreaFile(Strict):
    """One entry of `areas.yaml`: an area, the topic the app files it under, its route and its named sections."""

    id: str
    title: str
    topic: Topic
    route: list[str]
    sections: list[SectionFile] = Field(default_factory=list)


@dataclass(frozen=True, slots=True)
class Node:
    """A node with its lesson and questions, as read from its folder."""

    id: str
    meta: NodeFile
    lesson: Lesson
    questions: list[Question]


@dataclass(frozen=True, slots=True)
class Content:
    """Everything in `content/`."""

    areas: list[AreaFile]
    sources: list[Source]
    nodes: list[Node]


def _read_yaml(path: Path) -> object:
    with path.open(encoding="utf-8") as file:
        return yaml.safe_load(file)


def _read_reference(folder: Path, meta: NodeFile) -> Reference | None:
    if meta.reference is None:
        return None
    body = (folder / "reference.md").read_text(encoding="utf-8")
    return Reference(kind=meta.reference.kind, title=meta.reference.title, body=body, sources=meta.reference.sources)


def _read_node(folder: Path) -> Node:
    node_id = folder.name
    meta = TypeAdapter(NodeFile).validate_python(_read_yaml(folder / "node.yaml"))
    lesson = Lesson(
        id=node_id,
        nodeId=node_id,
        title=meta.title,
        useWhen=meta.useWhen,
        body=(folder / "lesson.md").read_text(encoding="utf-8"),
        sources=meta.sources,
        validAsOf=meta.validAsOf,
        reference=_read_reference(folder, meta),
    )
    raw_questions = TypeAdapter(list[dict[str, object]]).validate_python(_read_yaml(folder / "questions.yaml"))
    questions = [
        TypeAdapter(Question).validate_python({**raw, "id": f"{node_id}/{raw.get('id')}", "nodeId": node_id})
        for raw in raw_questions
    ]
    return Node(id=node_id, meta=meta, lesson=lesson, questions=questions)


def load_content(root: Path) -> Content:
    """Read and parse every file under `root`.

    Raises:
        pydantic.ValidationError: When a file does not match its shape, naming the field.
    """
    areas = TypeAdapter(list[AreaFile]).validate_python(_read_yaml(root / "areas.yaml"))
    sources = TypeAdapter(list[Source]).validate_python(_read_yaml(root / "sources.yaml"))
    folders = sorted(path for path in (root / "nodes").iterdir() if path.is_dir())
    return Content(areas=areas, sources=sources, nodes=[_read_node(folder) for folder in folders])
