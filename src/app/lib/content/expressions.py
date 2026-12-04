"""Evaluate the arithmetic in question templates, the same way the app's evaluator in `engine/` does.

An expression is a string such as `pv * (1 + r) ** n`. Only the subset of syntax that Python and JavaScript read
identically is allowed, so one string means one number on both sides; see docs/content-format.md. Parsing goes
through Python's own `ast` with a whitelist, never through `eval`.
"""

from __future__ import annotations

import ast
import io
import math
import tokenize
from collections.abc import Callable, Mapping


class ExpressionError(ValueError):
    """An expression that is not in the shared grammar, or that has no finite value for the given inputs."""


def round_half_away(value: float, digits: float = 0) -> float:
    """Round half away from zero, unlike Python's round (half to even) and JavaScript's Math.round (half up)."""
    if digits != int(digits):
        raise ExpressionError(f"round() needs a whole number of digits, got {digits}")
    scale = 10.0 ** int(digits)
    # The tiny nudge absorbs binary noise such as 1.005 * 100 = 100.49999999999999.
    shifted = abs(value) * scale * (1 + 1e-12)
    return math.copysign(math.floor(shifted + 0.5) / scale, value)


FUNCTIONS: dict[str, Callable[..., float]] = {
    "ln": math.log,
    "log10": math.log10,
    "exp": math.exp,
    "sqrt": math.sqrt,
    "abs": abs,
    "min": min,
    "max": max,
    "floor": math.floor,
    "ceil": math.ceil,
    "round": round_half_away,
}

_BINARY: dict[type[ast.operator], Callable[[float, float], float]] = {
    ast.Add: lambda a, b: a + b,
    ast.Sub: lambda a, b: a - b,
    ast.Mult: lambda a, b: a * b,
    ast.Div: lambda a, b: a / b,
    ast.Pow: lambda a, b: a**b,
}


def _primary_end(tokens: list[tokenize.TokenInfo], start: int) -> int:
    """Index just past the primary that starts at `start`: a number, a name, a call, or a parenthesised group."""
    index = start
    if tokens[index].type in (tokenize.NAME, tokenize.NUMBER):
        index += 1
    if index < len(tokens) and tokens[index].string == "(":
        depth = 0
        while index < len(tokens):
            depth += {"(": 1, ")": -1}.get(tokens[index].string, 0)
            index += 1
            if depth == 0:
                break
    return index


def _check_unary_minus_before_power(expression: str) -> None:
    """Reject `-x ** y`: Python reads it as -(x ** y), JavaScript refuses it, and the ast cannot tell it apart."""
    try:
        tokens = [t for t in tokenize.generate_tokens(io.StringIO(expression).readline) if t.string.strip()]
    except (tokenize.TokenError, IndentationError) as error:
        raise ExpressionError(f"cannot parse {expression!r}") from error
    for index, token in enumerate(tokens):
        if token.type == tokenize.NUMBER and "_" in token.string:
            raise ExpressionError(f"write numbers without underscores, which JavaScript refuses, in {expression!r}")
        before = tokens[index - 1].string if index else "("
        unary = token.string == "-" and (before in "(,+-*/" or before == "**")
        if unary and index + 1 < len(tokens):
            end = _primary_end(tokens, index + 1)
            if end < len(tokens) and tokens[end].string == "**":
                raise ExpressionError(f"write (-x) ** y or -(x ** y), not -x ** y, in {expression!r}")


def parse(expression: str) -> ast.expr:
    """Parse an expression and reject anything outside the shared grammar.

    Raises:
        ExpressionError: On a syntax error, a disallowed construct, an unknown function, or a unary minus used
            directly as the base of `**`, which JavaScript refuses and Python reads as `-(x ** y)`.
    """
    try:
        tree = ast.parse(expression, mode="eval").body
    except SyntaxError as error:
        raise ExpressionError(f"cannot parse {expression!r}: {error.msg}") from error
    for node in ast.walk(tree):
        _check_node(node, expression)
    _check_unary_minus_before_power(expression)
    return tree


def _check_node(node: ast.AST, expression: str) -> None:
    if isinstance(node, ast.BinOp):
        if type(node.op) not in _BINARY:
            raise ExpressionError(f"operator {type(node.op).__name__} is not allowed in {expression!r}")
    elif isinstance(node, ast.UnaryOp):
        if not isinstance(node.op, ast.USub):
            raise ExpressionError(f"only unary minus is allowed in {expression!r}")
    elif isinstance(node, ast.Call):
        if not isinstance(node.func, ast.Name) or node.func.id not in FUNCTIONS or node.keywords:
            raise ExpressionError(f"unknown function call in {expression!r}")
    elif isinstance(node, ast.Constant):
        if isinstance(node.value, bool) or not isinstance(node.value, int | float):
            raise ExpressionError(f"only numbers are allowed as constants in {expression!r}")
    elif not isinstance(node, ast.Name | ast.Load | ast.operator | ast.unaryop):
        raise ExpressionError(f"{type(node).__name__} is not allowed in {expression!r}")


def names_in(expression: str) -> set[str]:
    """The variable names an expression reads, not counting function names."""
    tree = parse(expression)
    called = {id(node.func) for node in ast.walk(tree) if isinstance(node, ast.Call)}
    return {node.id for node in ast.walk(tree) if isinstance(node, ast.Name) and id(node) not in called}


def _evaluate_node(node: ast.expr, variables: Mapping[str, float]) -> float:
    if isinstance(node, ast.Constant) and isinstance(node.value, int | float):
        return float(node.value)
    if isinstance(node, ast.Name):
        if node.id not in variables:
            raise ExpressionError(f"unknown name {node.id!r}")
        return variables[node.id]
    if isinstance(node, ast.UnaryOp):
        return -_evaluate_node(node.operand, variables)
    if isinstance(node, ast.BinOp):
        left = _evaluate_node(node.left, variables)
        right = _evaluate_node(node.right, variables)
        return _BINARY[type(node.op)](left, right)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        arguments = [_evaluate_node(argument, variables) for argument in node.args]
        return float(FUNCTIONS[node.func.id](*arguments))
    raise ExpressionError(f"cannot evaluate {type(node).__name__}")


def evaluate(expression: str, variables: Mapping[str, float]) -> float:
    """Evaluate an expression over named numbers.

    Raises:
        ExpressionError: When the expression is outside the grammar, reads an unknown name, divides by zero, or has
            no finite real value (a log of a negative number, a negative base to a fractional power, an overflow).
    """
    tree = parse(expression)
    try:
        value = _evaluate_node(tree, variables)
    except (ZeroDivisionError, OverflowError, ValueError, TypeError) as error:
        if isinstance(error, ExpressionError):
            raise
        raise ExpressionError(f"{expression!r} has no value here: {error}") from error
    if isinstance(value, complex) or not math.isfinite(value):
        raise ExpressionError(f"{expression!r} is not a finite real number here")
    return value
