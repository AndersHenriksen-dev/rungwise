"""Find the ```visual blocks in a lesson and check each one against the Visual schema.

The app parses the same blocks with Zod at render time and quietly leaves out one it cannot read, so a broken block
has to be caught here, before it ships.
"""

from __future__ import annotations

from dataclasses import dataclass

import yaml
from pydantic import ValidationError

from app.lib.schema.visual_schema import BarsVisual, DiscountVisual, FlowVisual, GrowthVisual, LossRecoveryVisual

MODELS: dict[str, type[LossRecoveryVisual | GrowthVisual | DiscountVisual | BarsVisual | FlowVisual]] = {
    "lossRecovery": LossRecoveryVisual,
    "growth": GrowthVisual,
    "discount": DiscountVisual,
    "bars": BarsVisual,
    "flow": FlowVisual,
}

FENCE_OPEN = "```visual"
FENCE_CLOSE = "```"


@dataclass(frozen=True, slots=True)
class VisualBlock:
    """The YAML source of one visual block, and the line its opening fence is on (counted from 1)."""

    line: int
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
            blocks.append(VisualBlock(open_line, "\n".join(body)))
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
        length = block.source.count("\n") + 1 if block.source else 0
        for index in range(block.line - 1, block.line + length + 1):
            lines[index] = ""
    return "\n".join(lines)


def _flow_errors(flow: FlowVisual) -> list[str]:
    ids = [node.id for node in flow.nodes]
    errors = [f"node id {node_id!r} is used twice" for node_id in sorted({i for i in ids if ids.count(i) > 1})]
    known = set(ids)
    for edge in flow.edges:
        errors += [f"edge refers to unknown node {end!r}" for end in (edge.from_, edge.to) if end not in known]
    return errors


def check_visual(block: VisualBlock) -> list[str]:
    """Every problem with one block: YAML that does not parse, a shape the schema refuses, or a broken flow edge."""
    try:
        data = yaml.safe_load(block.source)
    except yaml.YAMLError as error:
        return [f"line {block.line}: visual block is not valid YAML: {error}"]
    kind = data.get("type") if isinstance(data, dict) else None
    model = MODELS.get(kind) if isinstance(kind, str) else None
    if model is None:
        return [f"line {block.line}: visual block needs a type, one of {', '.join(MODELS)}"]
    try:
        visual = model.model_validate(data)
    except ValidationError as error:
        problems = "; ".join(f"{'.'.join(map(str, e['loc'])) or 'block'}: {e['msg']}" for e in error.errors())
        return [f"line {block.line}: {kind} visual does not match the schema: {problems}"]
    if isinstance(visual, FlowVisual):
        return [f"line {block.line}: {problem}" for problem in _flow_errors(visual)]
    return []


def check_visuals(markdown: str) -> list[str]:
    """Every problem with the visual blocks in one lesson. An empty list means they all render."""
    blocks, errors = find_visual_blocks(markdown)
    for block in blocks:
        errors += check_visual(block)
    return errors
