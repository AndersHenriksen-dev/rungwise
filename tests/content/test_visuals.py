"""Tests for finding and checking the visual blocks in a lesson."""

from __future__ import annotations

from app.lib.content.visuals import check_visuals, find_visual_blocks, without_visuals


def lesson(*block_lines: str) -> str:
    return "\n".join(["# Losses", "", "Some text.", "", "```visual", *block_lines, "```", "", "More text."])


FLOW = [
    "type: flow",
    "nodes:",
    "  - { id: task, label: Task, kind: data }",
    "  - { id: gen, label: Generate, kind: llm }",
    "  - { id: judge, label: Evaluate, kind: gate }",
    "edges:",
    "  - { from: task, to: gen }",
    "  - { from: gen, to: judge }",
    "  - { from: judge, to: gen, label: revise }",
]


MATRIX = [
    "type: matrix",
    "x: { label: Effort, low: low, high: high }",
    "y: { label: Value, low: low, high: high }",
    "quadrants: [Quick wins, Big bets, Fill-ins, Money pits]",
    "items:",
    "  - { label: Export, x: 0.2, y: 0.8, highlight: true }",
]

LINES = [
    "type: lines",
    "format: kr",
    "xLabels: [M1, M2, M3, M4]",
    "series:",
    "  - { label: Planned, values: [100, 200, 300, 400], dashed: true }",
]


class TestFindVisualBlocks:
    def test_finds_the_block_and_the_line_of_its_fence(self) -> None:
        blocks, errors = find_visual_blocks(lesson("type: lossRecovery", "loss: 0.3"))
        assert errors == []
        assert [(block.line, block.source) for block in blocks] == [(5, "type: lossRecovery\nloss: 0.3")]

    def test_leaves_other_fenced_blocks_alone(self) -> None:
        blocks, _ = find_visual_blocks("```python\nx = 1\n```")
        assert blocks == []

    def test_reports_a_fence_that_is_never_closed(self) -> None:
        _, errors = find_visual_blocks("```visual\ntype: lossRecovery\n")
        assert errors == ["line 1: visual block is never closed"]


class TestCheckVisuals:
    def test_accepts_each_type(self) -> None:
        assert check_visuals(lesson("type: lossRecovery", "loss: 0.3")) == []
        assert check_visuals(lesson("type: growth", "principal: 10000", "rate: 0.05", "years: 30")) == []
        assert check_visuals(lesson("type: discount", "amount: 10000", "rate: 0.06", "years: 8")) == []
        assert check_visuals(lesson(*FLOW, "direction: down", "caption: Evaluator loop")) == []
        bars = ["type: bars", "format: kr", "bars:", "  - { label: Year 1, value: 10500 }"]
        assert check_visuals(lesson(*bars, "  - { label: Year 2, value: 11025, highlight: true }")) == []

    def test_accepts_sliders_and_a_start_amount(self) -> None:
        assert check_visuals(lesson("type: lossRecovery", "loss: 0.3", "start: 100000", "interactive: true")) == []

    def test_a_lesson_without_visuals_has_no_problems(self) -> None:
        assert check_visuals("# Title\n\nJust text.") == []

    def test_rejects_an_unknown_type(self) -> None:
        assert check_visuals(lesson("type: pie")) == [
            "line 5: visual block needs a type, one of lossRecovery, growth, discount, bars, flow, matrix, lines"
        ]

    def test_rejects_a_value_outside_its_range(self) -> None:
        [error] = check_visuals(lesson("type: lossRecovery", "loss: 30"))
        assert error.startswith("line 5: lossRecovery visual does not match the schema: loss:")

    def test_rejects_a_misspelled_field(self) -> None:
        [error] = check_visuals(lesson("type: lossRecovery", "loss: 0.3", "los: 0.2"))
        assert "los" in error

    def test_rejects_yaml_that_does_not_parse(self) -> None:
        [error] = check_visuals(lesson("type: [lossRecovery"))
        assert error.startswith("line 5: visual block is not valid YAML")

    def test_accepts_a_matrix_and_lines_with_a_series_that_stops_early(self) -> None:
        assert check_visuals(lesson(*MATRIX)) == []
        assert check_visuals(lesson(*LINES, "  - { label: Actual, values: [120, 260], highlight: true }")) == []

    def test_accepts_the_plain_flow_kinds_and_a_highlighted_path(self) -> None:
        flow = [
            "type: flow",
            "nodes:",
            "  - { id: a, label: Design, kind: step, highlight: true }",
            "  - { id: b, label: Go or stop, kind: decision }",
            "edges:",
            "  - { from: a, to: b, highlight: true }",
        ]
        assert check_visuals(lesson(*flow)) == []

    def test_rejects_a_matrix_item_off_the_grid(self) -> None:
        [error] = check_visuals(lesson(*MATRIX, "  - { label: Audit, x: 1.4, y: 0.5 }"))
        assert error.startswith("line 5: matrix visual does not match the schema: items.1.x")

    def test_rejects_a_line_series_longer_than_its_x_labels(self) -> None:
        assert check_visuals(lesson(*LINES, "  - { label: Actual, values: [1, 2, 3, 4, 5] }")) == [
            "line 5: series 'Actual' has 5 values but there are only 4 x labels"
        ]

    def test_rejects_repeated_labels_and_two_highlighted_series(self) -> None:
        assert check_visuals(lesson(*MATRIX, "  - { label: Export, x: 0.7, y: 0.2 }")) == [
            "line 5: item label 'Export' is used twice"
        ]
        twice = [
            "  - { label: Planned, values: [1, 2], highlight: true }",
            "  - { label: B, values: [1, 2], highlight: true }",
        ]
        assert check_visuals(lesson(*LINES, *twice)) == [
            "line 5: more than one series is highlighted",
            "line 5: series label 'Planned' is used twice",
        ]

    def test_rejects_a_flow_edge_to_an_unknown_node(self) -> None:
        assert check_visuals(lesson(*FLOW, "  - { from: judge, to: out }")) == [
            "line 5: edge refers to unknown node 'out'"
        ]

    def test_rejects_a_duplicate_flow_node_id(self) -> None:
        errors = check_visuals(lesson(*FLOW[:4], "  - { id: task, label: Again, kind: end }", *FLOW[5:7]))
        assert errors == ["line 5: node id 'task' is used twice"]


def test_without_visuals_blanks_the_block_and_keeps_line_numbers() -> None:
    body = lesson("type: lossRecovery", "loss: 0.3")
    assert without_visuals(body).split("\n") == ["# Losses", "", "Some text.", *[""] * 6, "More text."]


class TestReadsLikeTheApp:
    def test_rejects_yaml_1_1_numbers_and_booleans_the_app_reads_as_text(self) -> None:
        [error] = check_visuals(lesson("type: growth", "principal: 10_000", "rate: 0.05", "years: 30"))
        assert "principal" in error
        [error] = check_visuals(lesson("type: lossRecovery", "loss: 0.3", "interactive: yes"))
        assert "interactive" in error

    def test_rejects_an_infinite_value(self) -> None:
        assert check_visuals(lesson("type: lossRecovery", "loss: 0.3", "start: 1e999")) == [
            "line 5: visual block holds an infinite or not-a-number value"
        ]

    def test_rejects_a_block_that_is_too_long(self) -> None:
        [error] = check_visuals(lesson("type: lossRecovery", "loss: 0.3", "caption: " + "x" * 5000))
        assert "characters" in error

    def test_still_reads_ordinary_numbers_and_booleans(self) -> None:
        assert check_visuals(lesson("type: lossRecovery", "loss: 0.3", "start: 1e5", "interactive: true")) == []


def test_without_visuals_blanks_the_closing_fence_of_a_block_with_a_blank_body() -> None:
    assert without_visuals("```visual\n\n```\nText") == "\n\n\nText"
