"""Draw a question template's numbers and render its text, as the app does on every attempt.

The app does this in TypeScript; this module is the reference the checker runs on hundreds of draws per template, and
the source of the fixture the TypeScript evaluator is tested against.
"""

from __future__ import annotations

import math
import random
import re
from collections.abc import Mapping

from app.lib.content.expressions import ExpressionError, evaluate, round_half_away
from app.lib.schema.question_schema import RangeParam, ValuesParam

PLACEHOLDER = re.compile(r"\{([a-z][a-z0-9_]*)(?::([a-z0-9]+))?\}")
FORMATS = ("kr", "int", "pct", "pct1", "pct2", "d1", "d2", "d3", "d4")


def _decimals_of(step: float) -> int:
    text = repr(step)
    return len(text.split(".")[1]) if "." in text and "e" not in text else 0


def draw_param(param: RangeParam | ValuesParam, rng: random.Random) -> float:
    """Draw one parameter: `min + k * step` for a uniform whole k, or one of a list of values."""
    if isinstance(param, ValuesParam):
        return float(rng.choice(param.values))
    count = math.floor((param.max - param.min) / param.step + 1e-9)
    value = param.min + rng.randint(0, count) * param.step
    return round(value, _decimals_of(param.step))


def draw_values(
    params: Mapping[str, RangeParam | ValuesParam] | None,
    derived: Mapping[str, str] | None,
    rng: random.Random,
) -> dict[str, float]:
    """Draw every parameter, then compute the derived values in the order they are written."""
    values = {name: draw_param(param, rng) for name, param in (params or {}).items()}
    for name, expression in (derived or {}).items():
        values[name] = evaluate(expression, values)
    return values


def _group(number: float, decimals: int) -> str:
    # Adding 0.0 turns a negative zero into zero, so -0.3 shows as "0 kr", not "-0 kr".
    rounded = round_half_away(number, decimals) + 0.0
    return f"{rounded:,.{decimals}f}"


def _trimmed(number: float, max_decimals: int) -> str:
    text = _group(number, max_decimals)
    return text.rstrip("0").rstrip(".") if "." in text else text


def format_value(value: float, style: str | None) -> str:
    """Show a number the way a placeholder asks for; see the table in docs/content-format.md."""
    match style:
        case None:
            return _trimmed(value, 2)
        case "kr":
            return f"{_group(value, 0)} kr"
        case "int":
            return _group(value, 0)
        case "pct":
            return f"{_trimmed(value * 100, 2)}%"
        case "pct1" | "pct2":
            return f"{_group(value * 100, int(style[-1]))}%"
        case "d1" | "d2" | "d3" | "d4":
            return _group(value, int(style[-1]))
    raise ExpressionError(f"unknown placeholder format {style!r}")


def render_text(template: str, values: Mapping[str, float]) -> str:
    """Replace every `{name}` or `{name:format}` placeholder.

    Raises:
        ExpressionError: On an unknown name or format, or a stray brace left after replacing.
    """

    def replace(match: re.Match[str]) -> str:
        name, style = match.group(1), match.group(2)
        if name not in values:
            raise ExpressionError(f"unknown placeholder {{{name}}}")
        return format_value(values[name], style)

    rendered = PLACEHOLDER.sub(replace, template)
    if "{" in rendered or "}" in rendered:
        raise ExpressionError(f"stray brace in {template!r}")
    return rendered
