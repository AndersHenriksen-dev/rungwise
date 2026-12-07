"""Tests for the content checker: each rule on a small hand-built graph, and the repo's own content as a whole."""

from __future__ import annotations

import random
from datetime import date

from pydantic import TypeAdapter

from app.lib.content.check import (
    check_content,
    check_freshness,
    check_graph,
    check_lesson,
    check_lesson_markdown,
    check_lesson_math,
    check_question_counts,
    check_reference,
    check_references,
    check_sections,
    check_structure,
    check_template,
)
from app.lib.content.load import AreaFile, Content, Node, NodeFile, Question, SectionFile, load_content
from app.lib.schema.content_pack_schema import Topic
from app.lib.schema.lesson_schema import Kind, Lesson, Reference
from app.lib.shared.settings import REPO_ROOT

TODAY = date(2026, 12, 4)


def question(**fields: object) -> Question:
    base = {"id": "a/q", "nodeId": "a", "depth": "apply", "prompt": "p", "explanation": "e"}
    return TypeAdapter(Question).validate_python({**base, **fields})


def node(node_id: str, prerequisites: list[str], questions: list[Question] | None = None) -> Node:
    meta = NodeFile(title=node_id, area="x", prerequisites=prerequisites, sources=[], validAsOf=TODAY)
    lesson = Lesson(id=node_id, nodeId=node_id, title=node_id, body="text", sources=["s"], validAsOf=TODAY)
    return Node(id=node_id, meta=meta, lesson=lesson, questions=questions or [])


def content(nodes: list[Node], route: list[str]) -> Content:
    return Content(areas=[AreaFile(id="x", title="X", topic=Topic.finance, route=route)], sources=[], nodes=nodes)


class TestReferencesAndGraph:
    def test_flags_an_unknown_prerequisite(self) -> None:
        problems = check_references(content([node("a", ["ghost"])], ["a"]))
        assert problems == ["nodes/a: unknown prerequisite ghost"]

    def test_flags_a_node_on_no_route(self) -> None:
        assert "nodes/b: on no area's route" in check_references(content([node("a", []), node("b", [])], ["a"]))

    def test_finds_a_cycle(self) -> None:
        problems = check_graph(content([node("a", ["b"]), node("b", ["a"])], ["a", "b"]))
        assert any(problem.startswith("graph: cycle") for problem in problems)

    def test_flags_too_many_prerequisites(self) -> None:
        nodes = [node(n, []) for n in "pqrs"] + [node("a", list("pqrs"))]
        assert "nodes/a: 4 prerequisites, at most 3" in check_graph(content(nodes, ["p", "q", "r", "s", "a"]))

    def test_flags_a_route_that_teaches_a_prerequisite_late(self) -> None:
        problems = check_graph(content([node("a", []), node("b", ["a"])], ["b", "a"]))
        assert problems == ["areas.yaml: x needs a on its route before b"]


class TestFreshnessAndCounts:
    def test_flags_old_and_future_dates(self) -> None:
        old = node("a", [])
        old.meta.validAsOf = date(2024, 1, 1)
        assert len(check_freshness(content([old], ["a"]), TODAY)) == 1
        assert len(check_freshness(content([node("a", [])], ["a"]), date(2026, 1, 1))) == 1

    def test_flags_wrong_counts_per_depth(self) -> None:
        problems = check_question_counts(node("a", [], [question(format="ordering", steps=["1", "2", "3"])]))
        assert "nodes/a/questions.yaml: 1 apply questions, expected 4" in problems


class TestLessonMath:
    def lesson(self, body: str) -> Node:
        lesson = node("a", [])
        lesson.lesson.body = body
        return lesson

    def test_accepts_inline_and_display_math(self) -> None:
        body = "Growth is $(1 + r)^n$, about \\$5.\n\n$$FV = PV \\times (1 + r)^{n} \\text{ kr}$$\n\nMore."
        assert check_lesson_math(self.lesson(body)) == []
        assert check_lesson(self.lesson(body)) == []

    def test_flags_display_math_inside_a_paragraph(self) -> None:
        problems = check_lesson_math(self.lesson("Text\n$$x = 1$$"))
        assert problems == ["nodes/a/lesson.md:2: $$ math that is not a paragraph of its own"]

    def test_flags_an_unpaired_dollar_and_an_unknown_command(self) -> None:
        problems = check_lesson_math(self.lesson("Costs $5.\n\n$\\binom{n}{k}$"))
        assert problems == [
            "nodes/a/lesson.md:1: an unpaired $ (math cannot span lines; write \\$ for a dollar sign)",
            "nodes/a/lesson.md:3: \\binom, a TeX command the app does not render",
        ]


class TestLessonMarkdown:
    def test_accepts_the_supported_subset(self) -> None:
        lesson = node("a", [])
        lesson.lesson.body = "## T\n\nSome *term* and **bold**.\n\n- one\n1. two\n\n| a | b |\n|---|---|\n| 1 | 2 |"
        assert check_lesson_markdown(lesson) == []

    def test_flags_a_title_heading(self) -> None:
        lesson = node("a", [])
        lesson.lesson.body = "# A\n\ntext"
        assert check_lesson_markdown(lesson) == [
            "nodes/a/lesson.md:1: a # heading (the lesson screen shows the title already), which the app cannot show"
        ]

    def test_flags_a_wrapped_list_item_and_a_link(self) -> None:
        lesson = node("a", [])
        lesson.lesson.body = "- one\n  continued\n\nSee [here](https://example.com)."
        assert check_lesson_markdown(lesson) == [
            "nodes/a/lesson.md:2: an indented line (wrapped or nested list item, or code), which the app cannot show",
            "nodes/a/lesson.md:4: a link or an image, which the app cannot show",
        ]

    def test_reads_a_visual_block_as_a_visual_not_as_markdown_or_maths(self) -> None:
        lesson = node("a", [])
        flow = "type: flow\nnodes:\n  - { id: a, label: A, kind: llm }\n  - { id: b, label: B, kind: end }\nedges:"
        lesson.lesson.body = f"Text.\n\n```visual\n{flow}\n  - {{ from: a, to: b }}\n```\n\nCosts $5$."
        assert check_lesson_markdown(lesson) == []
        assert check_lesson_math(lesson) == []
        assert check_lesson(lesson) == []

    def test_reports_a_broken_visual_block_with_its_line(self) -> None:
        lesson = node("a", [])
        lesson.lesson.body = "Text.\n\n```visual\ntype: lossRecovery\nloss: 30\n```"
        [problem] = check_lesson(lesson)
        assert problem.startswith("nodes/a/lesson.md: line 3: lossRecovery visual does not match the schema")


class TestQuestions:
    def test_needs_exactly_one_correct_option(self) -> None:
        options = [{"text": t, "correct": True} for t in "abc"]
        assert check_structure(question(format="multipleChoice", options=options)) == [
            "a/q: options: 3 correct, expected exactly 1"
        ]

    def test_flags_an_error_line_past_the_end(self) -> None:
        problems = check_structure(question(format="spotTheError", lines=["1", "2", "3"], errorLine=3))
        assert problems == ["a/q: errorLine 3 is past the last of 3 lines"]

    def test_finds_options_that_render_the_same_on_some_draw(self) -> None:
        options = [
            {"text": "{x}", "correct": True},
            {"text": "{y}", "correct": False},
            {"text": "never", "correct": False},
        ]
        q = question(
            format="multipleChoice",
            params={"x": {"min": 1, "max": 3, "step": 1}, "y": {"values": [2]}},
            options=options,
        )
        assert any("two entries both read '2'" in problem for problem in check_template(q, random.Random(0)))

    def test_finds_a_division_by_zero_on_some_draw(self) -> None:
        q = question(
            format="numeric",
            params={"r": {"min": 0, "max": 0.05, "step": 0.01}},
            answer={"expression": "1 / r", "tolerance": {"absolute": 0.1}},
        )
        assert check_template(q, random.Random(0)) != []

    def test_finds_a_bare_placeholder_that_hides_decimals(self) -> None:
        q = question(
            format="numeric",
            prompt="A call costs {r} USD.",
            params={"r": {"values": [0.004]}},
            answer={"expression": "r", "tolerance": {"absolute": 0.001}},
        )
        assert check_template(q, random.Random(0)) == [
            "a/q: {r} hides decimals of its value; give it a format such as d3"
        ]

    def test_finds_a_hidden_derived_value_in_an_option(self) -> None:
        options = [
            {"text": "{c} USD", "correct": True},
            {"text": "never", "correct": False},
            {"text": "always", "correct": False},
            {"text": "sometimes", "correct": False},
        ]
        q = question(
            format="multipleChoice",
            params={"r": {"min": 0.001, "max": 0.009, "step": 0.001}},
            derived={"c": "r * 3"},
            options=options,
        )
        assert check_template(q, random.Random(0)) == [
            "a/q: {c} hides decimals of its value; give it a format such as d3"
        ]

    def test_accepts_float_noise_on_a_bare_placeholder(self) -> None:
        q = question(
            format="numeric",
            prompt="Total {t}.",
            params={"a": {"values": [0.1]}},
            derived={"t": "a + 0.2"},
            answer={"expression": "t", "tolerance": {"absolute": 0.01}},
        )
        assert check_template(q, random.Random(0)) == []

    def test_accepts_a_formatted_placeholder_with_many_decimals(self) -> None:
        q = question(
            format="numeric",
            prompt="A call costs {r:d3} USD.",
            params={"r": {"values": [0.004]}},
            answer={"expression": "r", "tolerance": {"absolute": 0.001}},
        )
        assert check_template(q, random.Random(0)) == []

    def test_finds_a_derived_value_read_before_it_is_defined(self) -> None:
        q = question(format="ordering", steps=["1", "2", "3"], params={"a": {"values": [1]}}, derived={"b": "c + a"})
        assert check_template(q, random.Random(0)) == ["a/q: derived b reads c before it is defined"]


def test_the_repo_content_passes_every_check() -> None:
    assert check_content(load_content(REPO_ROOT / "content"), date.today()) == []


class TestSections:
    def _area(self, sections: list[SectionFile]) -> AreaFile:
        return AreaFile(id="x", title="X", topic=Topic.ai, route=["a", "b", "c"], sections=sections)

    def test_accepts_sections_in_route_order(self) -> None:
        sections = [SectionFile(title="One", start="a"), SectionFile(title="Two", start="c")]
        assert check_sections(self._area(sections)) == []

    def test_refuses_a_start_off_the_route(self) -> None:
        problems = check_sections(self._area([SectionFile(title="One", start="z")]))
        assert problems == ["areas.yaml: x section One starts at z, not on its route"]

    def test_refuses_sections_out_of_order_or_not_from_the_start(self) -> None:
        for starts in (["b"], ["a", "c", "b"], ["a", "a"]):
            sections = [SectionFile(title=s, start=s) for s in starts]
            assert len(check_sections(self._area(sections))) == 1


class TestReferenceCard:
    def card(self, body: str, use_when: str | None = None) -> Node:
        found = node("a", [])
        found.lesson.useWhen = use_when
        found.lesson.reference = Reference(kind=Kind.toolkit, title="EVM", body=body, sources=["s"])
        return found

    def test_accepts_a_short_card_in_the_subset(self) -> None:
        assert (
            check_reference(self.card("## Formula\n\n$$CPI = \\frac{EV}{AC}$$\n\n- Count accepted work", "you report"))
            == []
        )

    def test_flags_a_long_card_and_a_long_use_when_line(self) -> None:
        problems = check_reference(self.card("word " * 201, "word " * 31))
        assert problems == [
            "nodes/a/node.yaml: useWhen has 31 words, at most 30",
            "nodes/a/reference.md: 201 words, at most 200",
        ]

    def test_flags_markdown_the_app_cannot_show(self) -> None:
        assert check_reference(self.card("See [GAO](https://gao.gov)")) == [
            "nodes/a/reference.md:1: a link or an image, which the app cannot show"
        ]

    def test_flags_an_unknown_card_source(self) -> None:
        found = self.card("text")
        assert "nodes/a: unknown source s" in check_references(content([found], ["a"]))
