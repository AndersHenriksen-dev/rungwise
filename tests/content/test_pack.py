"""Tests for the pack builder: the repo's content becomes a pack the shared schema accepts."""

from __future__ import annotations

from app.lib.content.load import load_content
from app.lib.content.pack import build_pack
from app.lib.schema.content_pack_schema import ContentPack, Topic
from app.lib.shared.settings import REPO_ROOT


def test_the_maths_pack_round_trips_through_the_schema() -> None:
    content = load_content(REPO_ROOT / "content")
    pack = build_pack(content, "maths-foundation", 1)
    reparsed = ContentPack.model_validate_json(pack.model_dump_json(by_alias=True, exclude_none=True))
    assert reparsed.route == [node.id for node in reparsed.nodes]
    assert len(reparsed.questions) == 18 * len(reparsed.nodes)
    assert {edge.from_ for edge in reparsed.edges} <= set(reparsed.route)
    assert {source.id for source in reparsed.sources} == {s for lesson in reparsed.lessons for s in lesson.sources}


def test_a_pack_names_its_area_and_topic() -> None:
    pack = build_pack(load_content(REPO_ROOT / "content"), "ai-evaluation", 1)
    assert (pack.title, pack.topic) == ("Evaluating AI systems", Topic.ai)


def test_a_pack_carries_its_named_sections() -> None:
    pack = build_pack(load_content(REPO_ROOT / "content"), "ai-regulation", 1)
    assert [(s.title, s.startNodeId) for s in pack.sections or []][:2] == [
        ("The EU AI Act", "ai-act-scope-and-roles"),
        ("GDPR for AI", "gdpr-for-ai"),
    ]


def test_a_pack_carries_reference_cards_and_their_sources() -> None:
    pack = build_pack(load_content(REPO_ROOT / "content"), "project-management", 1)
    card = next(lesson.reference for lesson in pack.lessons if lesson.id == "pm-earned-value")
    assert card is not None
    assert card.kind.value == "toolkit"
    assert set(card.sources) <= {source.id for source in pack.sources}
