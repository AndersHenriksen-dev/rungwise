"""Write the cases the TypeScript evaluator in `engine/` is tested against, computed by this reference.

Run it with `uv run content-fixtures` after changing the grammar. A test fails when the committed
file is stale, so the two evaluators cannot drift apart unnoticed.
"""

from __future__ import annotations

import json

from app.lib.content.expressions import ExpressionError, evaluate
from app.lib.content.templates import render_text
from app.lib.shared.settings import REPO_ROOT, Strict, config_for


class FixtureConfig(Strict):
    """Where the fixture goes, and the hand-written cases in it."""

    target: str
    expressions: list[tuple[str, dict[str, float]]]
    rejected: list[str]
    renders: list[tuple[str, dict[str, float]]]


CONFIG = config_for(__name__, FixtureConfig)

JsonValue = str | float | bool | dict[str, float] | None


def _expression_case(expression: str, variables: dict[str, float]) -> dict[str, JsonValue]:
    try:
        return {"expression": expression, "variables": variables, "expected": evaluate(expression, variables)}
    except ExpressionError:
        return {"expression": expression, "variables": variables, "expected": None, "error": True}


def build_fixture() -> dict[str, list[dict[str, JsonValue]]]:
    """Every case: expressions with their values, expressions that must be refused, and rendered placeholders."""
    return {
        "expressions": [_expression_case(expression, variables) for expression, variables in CONFIG.expressions],
        "rejected": [{"expression": expression} for expression in CONFIG.rejected],
        "renders": [
            {"template": template, "values": values, "expected": render_text(template, values)}
            for template, values in CONFIG.renders
        ],
    }


def fixture_text() -> str:
    """The fixture as it is written to disk, so a test can compare it with the committed file."""
    return json.dumps(build_fixture(), indent=2, ensure_ascii=False) + "\n"


def main() -> int:
    """Rewrite the fixture file from the current grammar."""
    target = REPO_ROOT / CONFIG.target
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(fixture_text(), encoding="utf-8")
    print(f"wrote {CONFIG.target}")
    return 0
