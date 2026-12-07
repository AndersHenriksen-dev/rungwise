"""Find the ```visual blocks in a lesson and check each one against the Visual schema.

The app parses the same blocks with Zod at render time and quietly leaves out one it cannot read, so a broken block
has to be caught here, before it ships.
"""

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass

import yaml
from pydantic import ValidationError

from app.lib.schema.visual_schema import (
    BarsVisual,
    DiscountVisual,
    FlowVisual,
    GrowthVisual,
    LinesVisual,
    LossRecoveryVisual,
    MatrixVisual,
)
from app.lib.shared.settings import Strict, config_for


class VisualsConfig(Strict):
    """Limits on a visual block."""

    max_block_chars: int


CONFIG = config_for(__name__, VisualsConfig)

VisualModel = LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual | MatrixVisual | LinesVisual

MODELS: dict[str, type[VisualModel]] = {
    "lossRecovery": LossRecoveryVisual,
    "growth": GrowthVisual,
    "discount": DiscountVisual,
    "bars": BarsVisual,
    "flow": FlowVisual,
    "matrix": MatrixVisual,
    "lines": LinesVisual,
}

FENCE_OPEN = "```visual"
FENCE_CLOSE = "```"


class Yaml12Loader(yaml.SafeLoader):
    """PyYAML's safe loader with the YAML 1.2 core rules for booleans and numbers, which the app's parser follows.

    PyYAML reads YAML 1.1, where `yes`, `1_000` and `1:30` are a boolean and two numbers; under 1.2 they are strings,
    so the app would refuse a block this check had passed.
    """


Yaml12Loader.yaml_implicit_resolvers = {
    first: [(tag, regex) for tag, regex in resolvers if tag.rsplit(":", 1)[-1] not in ("bool", "int", "float")]
    for first, resolvers in yaml.SafeLoader.yaml_implicit_resolvers.items()
}
for _tag, _pattern, _first in [
    ("tag:yaml.org,2002:bool", r"^(?:true|True|TRUE|false|False|FALSE)$", "tTfF"),
    ("tag:yaml.org,2002:int", r"^(?:[-+]?[0-9]+|0o[0-7]+|0x[0-9a-fA-F]+)$", "-+0123456789"),
    ("tag:yaml.org,2002:float", r"^(?:[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?)$", "-+.0123456789"),
]:
    Yaml12Loader.add_implicit_resolver(_tag, re.compile(_pattern), list(_first))


@dataclass(frozen=True, slots=True)
class VisualBlock:
    """The YAML source of one visual block, and the lines of its opening and closing fences (counted from 1)."""

    line: int
    end_line: int
    source: str


def find_visual_blocks(markdown: str) -> tuple[list[VisualBlock], list[str]]:
    """Collect every ```visual block, reading fences the way the app's Markdown parser does.

    Returns:
        The blocks in order, and one error for a fence that is never closed.
    """
    blocks: list[VisualBlock] = []
    open_line: int | None = None
    body: list[str] = []
    for number, raw in enumerate(markdown.split("\n"), start=1):
        line = raw.strip()
        if open_line is None and line == FENCE_OPEN:
            open_line, body = number, []
        elif open_line is not None and line == FENCE_CLOSE:
            blocks.append(VisualBlock(open_line, number, "\n".join(body)))
            open_line = None
        elif open_line is not None:
            body.append(raw)
    errors = [f"line {open_line}: visual block is never closed"] if open_line is not None else []
    return blocks, errors


def without_visuals(markdown: str) -> str:
    """The lesson with every line of every visual block blanked, fences included, so line numbers stay the same.

    The prose checks run on this, since a block's YAML is neither Markdown nor maths.
    """
    lines = markdown.split("\n")
    blocks, _ = find_visual_blocks(markdown)
    for block in blocks:
        for index in range(block.line - 1, block.end_line):
            lines[index] = ""
    return "\n".join(lines)


def _flow_errors(flow: FlowVisual) -> list[str]:
    ids = [node.id for node in flow.nodes]
    errors = [f"node id {node_id!r} is used twice" for node_id in sorted({i for i in ids if ids.count(i) > 1})]
    known = set(ids)
    for edge in flow.edges:
        errors += [f"edge refers to unknown node {end!r}" for end in (edge.from_, edge.to) if end not in known]
    return errors


def _repeated(what: str, names: list[str]) -> list[str]:
    return [f"{what} {name!r} is used twice" for name in sorted({n for n in names if names.count(n) > 1})]


def _lines_errors(lines: LinesVisual) -> list[str]:
    points = len(lines.xLabels)
    errors = [
        f"series {series.label!r} has {len(series.values)} values but there are only {points} x labels"
        for series in lines.series
        if len(series.values) > points
    ]
    if sum(1 for series in lines.series if series.highlight) > 1:
        errors.append("more than one series is highlighted")
    return errors + _repeated("series label", [series.label for series in lines.series])


def _matrix_errors(matrix: MatrixVisual) -> list[str]:
    items = _repeated("item label", [item.label for item in matrix.items])
    return items + _repeated("quadrant name", [str(quadrant.root) for quadrant in matrix.quadrants or []])


def _non_finite(data: object) -> bool:
    if isinstance(data, float):
        return not math.isfinite(data)
    if isinstance(data, dict):
        return any(_non_finite(value) for value in data.values())
    if isinstance(data, list):
        return any(_non_finite(value) for value in data)
    return False


def check_visual(block: VisualBlock) -> list[str]:
    """Every problem with one block: too long, bad YAML, a shape the schema refuses, or a broken reference inside it.

    The block is read the way the app reads it, as YAML 1.2.
    """
    if len(block.source) > CONFIG.max_block_chars:
        return [f"line {block.line}: visual block is over {CONFIG.max_block_chars} characters"]
    try:
        # A SafeLoader subclass, so the YAML can build only plain values, never Python objects.
        data = yaml.load(block.source, Loader=Yaml12Loader)
    except yaml.YAMLError as error:
        return [f"line {block.line}: visual block is not valid YAML: {error}"]
    if _non_finite(data):
        return [f"line {block.line}: visual block holds an infinite or not-a-number value"]
    kind = data.get("type") if isinstance(data, dict) else None
    model = MODELS.get(kind) if isinstance(kind, str) else None
    if model is None:
        return [f"line {block.line}: visual block needs a type, one of {', '.join(MODELS)}"]
    try:
        # Strict JSON validation, as Zod does it: the string "10_000" is not a number, whatever Python's float() says.
        visual = model.model_validate_json(json.dumps(data), strict=True)
    except ValidationError as error:
        problems = "; ".join(f"{'.'.join(map(str, e['loc'])) or 'block'}: {e['msg']}" for e in error.errors())
        return [f"line {block.line}: {kind} visual does not match the schema: {problems}"]
    if isinstance(visual, FlowVisual):
        return [f"line {block.line}: {problem}" for problem in _flow_errors(visual)]
    if isinstance(visual, LinesVisual):
        return [f"line {block.line}: {problem}" for problem in _lines_errors(visual)]
    if isinstance(visual, MatrixVisual):
        return [f"line {block.line}: {problem}" for problem in _matrix_errors(visual)]
    return []


def check_visuals(markdown: str) -> list[str]:
    """Every problem with the visual blocks in one lesson. An empty list means they all render."""
    blocks, errors = find_visual_blocks(markdown)
    for block in blocks:
        errors += check_visual(block)
    return errors
