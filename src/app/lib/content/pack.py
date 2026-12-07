"""Build the content pack for one area: the JSON file the app downloads and imports into SQLite.

Run it with `uv run content-pack <area> <version>`. It refuses to build while the checker finds any
problem, so a pack can never hold content that has not passed every check.
"""

from __future__ import annotations

import sys
from datetime import date

from app.lib.content.check import CONFIG as CHECK_CONFIG
from app.lib.content.check import check_content
from app.lib.content.load import Content, load_content
from app.lib.schema.concept_edge_schema import ConceptEdge
from app.lib.schema.concept_node_schema import ConceptNode
from app.lib.schema.content_pack_schema import ContentPack, Section
from app.lib.shared.paths import outputs_dir
from app.lib.shared.settings import REPO_ROOT, Strict, config_for


class PackConfig(Strict):
    """Where packs are written, under the outputs folder. Content is read from the checker's content_dir."""

    packs_subdir: str


CONFIG = config_for(__name__, PackConfig)


def build_pack(content: Content, area_id: str, version: int) -> ContentPack:
    """Collect the nodes on an area's route, with their edges, lessons, questions and cited sources."""
    area = next(area for area in content.areas if area.id == area_id)
    by_id = {node.id: node for node in content.nodes}
    nodes = [by_id[node_id] for node_id in area.route]
    cited = {source for node in nodes for source in node.meta.sources}
    cited |= {source for node in nodes for question in node.questions for source in question.sources or []}
    cited |= {source for node in nodes if node.lesson.reference for source in node.lesson.reference.sources}
    return ContentPack(
        area=area.id,
        title=area.title,
        topic=area.topic,
        sections=[Section(title=section.title, startNodeId=section.start) for section in area.sections] or None,
        version=version,
        validAsOf=min(node.meta.validAsOf for node in nodes),
        route=list(area.route),
        nodes=[ConceptNode(id=node.id, title=node.meta.title, area=node.meta.area) for node in nodes],
        edges=[ConceptEdge(**{"from": p, "to": node.id}) for node in nodes for p in node.meta.prerequisites],
        lessons=[node.lesson for node in nodes],
        questions=[question for node in nodes for question in node.questions],
        sources=[source for source in content.sources if source.id in cited],
    )


def pack_json(pack: ContentPack) -> str:
    """The pack as the JSON text that is written and published, so its SHA-256 is stable for the same content."""
    return pack.model_dump_json(by_alias=True, exclude_none=True, indent=2)


def main() -> int:
    """Check the content, then write `<area>-v<version>.json` under the outputs folder."""
    area_id, version = sys.argv[1], int(sys.argv[2])
    content = load_content(REPO_ROOT / CHECK_CONFIG.content_dir)
    problems = check_content(content, date.today())
    if problems:
        print(f"not building: {len(problems)} problems; run uv run content-check")
        return 1
    pack = build_pack(content, area_id, version)
    target = outputs_dir() / CONFIG.packs_subdir / f"{area_id}-v{version}.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(pack_json(pack), encoding="utf-8")
    print(f"wrote {target.relative_to(REPO_ROOT)}: {len(pack.nodes)} nodes, {len(pack.questions)} questions")
    return 0
