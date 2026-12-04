"""Tests for drawing template parameters and rendering placeholders."""

from __future__ import annotations

import random

import pytest

from app.lib.content.expressions import ExpressionError
from app.lib.content.templates import draw_param, draw_values, format_value, render_text
from app.lib.schema.question_schema import RangeParam, ValuesParam


class TestDraw:
    def test_range_stays_on_the_grid_and_reaches_both_ends(self) -> None:
        rng = random.Random(1)
        drawn = {draw_param(RangeParam(min=0.01, max=0.05, step=0.01), rng) for _ in range(500)}
        assert drawn == {0.01, 0.02, 0.03, 0.04, 0.05}

    def test_values_picks_from_the_list(self) -> None:
        rng = random.Random(1)
        assert {draw_param(ValuesParam(values=[3, 7]), rng) for _ in range(100)} == {3, 7}

    def test_derived_values_see_earlier_ones(self) -> None:
        values = draw_values({"a": ValuesParam(values=[2])}, {"b": "a * 3", "c": "b + a"}, random.Random(0))
        assert values == {"a": 2, "b": 6, "c": 8}


class TestFormat:
    @pytest.mark.parametrize(
        ("value", "style", "shown"),
        [
            (12345.678, None, "12,345.68"),
            (5.0, None, "5"),
            (12345.678, "kr", "12,346 kr"),
            (1234567.5, "int", "1,234,568"),
            (0.05, "pct", "5%"),
            (0.0525, "pct", "5.25%"),
            (0.0525, "pct1", "5.3%"),
            (0.07, "pct2", "7.00%"),
            (3.14159, "d3", "3.142"),
        ],
    )
    def test_shows_each_format(self, value: float, style: str | None, shown: str) -> None:
        assert format_value(value, style) == shown


class TestRender:
    def test_replaces_every_placeholder(self) -> None:
        assert render_text("{pv:kr} at {r:pct} for {n} years", {"pv": 1000, "r": 0.04, "n": 3}) == (
            "1,000 kr at 4% for 3 years"
        )

    @pytest.mark.parametrize("template", ["{missing}", "{x:euro}", "{x} {"])
    def test_refuses_what_it_cannot_render(self, template: str) -> None:
        with pytest.raises(ExpressionError):
            render_text(template, {"x": 1})
