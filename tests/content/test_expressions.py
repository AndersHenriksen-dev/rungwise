"""Tests for the expression evaluator: the shared grammar, its rounding, and the errors it must raise."""

from __future__ import annotations

import math

import pytest

from app.lib.content.expressions import ExpressionError, evaluate, names_in, round_half_away


class TestEvaluate:
    def test_follows_arithmetic_precedence(self) -> None:
        assert evaluate("1 + 2 * 3 ** 2", {}) == 19

    def test_reads_variables(self) -> None:
        assert evaluate("pv * (1 + r) ** n", {"pv": 1000, "r": 0.1, "n": 2}) == pytest.approx(1210)

    def test_knows_the_functions(self) -> None:
        assert evaluate("ln(exp(2)) + log10(100) + sqrt(9) + abs(-1) + max(1, 2) + min(1, 2)", {}) == pytest.approx(11)

    @pytest.mark.parametrize("expression", ["1 / x", "ln(x - 1)", "sqrt(x - 1)", "(x - 1) ** 0.5", "nope"])
    def test_refuses_values_that_do_not_exist(self, expression: str) -> None:
        with pytest.raises(ExpressionError):
            evaluate(expression, {"x": 0})

    @pytest.mark.parametrize(
        "expression", ["-x ** 2", "-2 ** 2", "2 * -ln(x) ** 2", "x ^ 2", "x % 2", "pow(x, 2)", "x < 1", "'a'"]
    )
    def test_refuses_syntax_outside_the_shared_grammar(self, expression: str) -> None:
        with pytest.raises(ExpressionError):
            evaluate(expression, {"x": 2})

    @pytest.mark.parametrize(("expression", "value"), [("(-x) ** 2", 4), ("-(x ** 2)", -4), ("2 ** -x", 0.25)])
    def test_accepts_unambiguous_minus_signs(self, expression: str, value: float) -> None:
        assert evaluate(expression, {"x": 2}) == value


class TestRoundHalfAway:
    @pytest.mark.parametrize(
        ("value", "digits", "expected"),
        [(2.5, 0, 3), (-2.5, 0, -3), (1.005, 2, 1.01), (0.125, 2, 0.13), (1234.5, -2, 1200), (0.49999, 0, 0)],
    )
    def test_rounds_half_away_from_zero(self, value: float, digits: int, expected: float) -> None:
        assert math.isclose(round_half_away(value, digits), expected)

    def test_refuses_fractional_digits(self) -> None:
        with pytest.raises(ExpressionError):
            round_half_away(1.0, 0.5)


def test_names_in_skips_function_names() -> None:
    assert names_in("ln(pv) * r + max(n, 1)") == {"pv", "r", "n"}
