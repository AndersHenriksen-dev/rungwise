"""Check everything in `content/` before it can reach the app, and say exactly what is wrong.

Run it with `uv run content-check`. Each check returns a list of problems, one line each, naming
the file or question; an empty list means the content passes. The rules are in docs/content/format.md.
"""

from __future__ import annotations

import random
import re
from collections import Counter
from collections.abc import Iterable, Mapping
from datetime import date, timedelta

from app.lib.content.cues import check_cues
from app.lib.content.expressions import ExpressionError, evaluate, names_in, parse
from app.lib.content.load import AreaFile, Content, Node, Question, load_content
from app.lib.content.templates import PLACEHOLDER, draw_values, format_value, render_text
from app.lib.content.visuals import check_visuals, without_visuals
from app.lib.schema.question_schema import (
    Choice,
    MultipleChoiceQuestion,
    NumericQuestion,
    OrderingQuestion,
    ScenarioQuestion,
    SpotTheErrorQuestion,
)
from app.lib.shared.settings import REPO_ROOT, Strict, config_for


class CheckConfig(Strict):
    """The limits the content is checked against."""

    content_dir: str
    max_lesson_words: int
    max_use_when_words: int
    max_reference_words: int
    max_prerequisites: int
    questions_per_depth: dict[str, int]
    template_draws: int
    seed: int
    max_age_days: int
    tex_commands: list[str]


CONFIG = config_for(__name__, CheckConfig)


def check_sections(area: AreaFile) -> list[str]:
    """Sections start on the route, in route order, and the first starts at the route's first node."""
    if not area.sections:
        return []
    position = {node_id: index for index, node_id in enumerate(area.route)}
    starts = [position.get(section.start, -1) for section in area.sections]
    problems = [
        f"areas.yaml: {area.id} section {s.title} starts at {s.start}, not on its route"
        for s, at in zip(area.sections, starts, strict=True)
        if at < 0
    ]
    if not problems and (starts[0] != 0 or starts != sorted(set(starts))):
        problems.append(f"areas.yaml: {area.id} sections must start at the route's first node, in route order")
    return problems


def check_references(content: Content) -> list[str]:
    """Every id that is pointed at exists: areas, route entries, prerequisites and sources."""
    problems: list[str] = []
    node_ids = {node.id for node in content.nodes}
    area_ids = {area.id for area in content.areas}
    source_ids = {source.id for source in content.sources}
    on_a_route = {node_id for area in content.areas for node_id in area.route}
    for area in content.areas:
        problems += [f"areas.yaml: {area.id} routes through unknown node {n}" for n in area.route if n not in node_ids]
        problems += [f"areas.yaml: {area.id} lists {n} twice" for n, c in Counter(area.route).items() if c > 1]
        problems += check_sections(area)
    for node in content.nodes:
        where = f"nodes/{node.id}"
        if node.meta.area not in area_ids:
            problems.append(f"{where}: unknown area {node.meta.area}")
        if node.id not in on_a_route:
            problems.append(f"{where}: on no area's route")
        problems += [f"{where}: unknown prerequisite {p}" for p in node.meta.prerequisites if p not in node_ids]
        cited = list(node.meta.sources) + [s for q in node.questions for s in (q.sources or [])]
        cited += node.lesson.reference.sources if node.lesson.reference else []
        problems += [f"{where}: unknown source {s}" for s in cited if s not in source_ids]
    return problems


def _find_cycle(prerequisites: dict[str, list[str]]) -> list[str] | None:
    visiting: list[str] = []
    done: set[str] = set()

    def visit(node_id: str) -> list[str] | None:
        if node_id in visiting:
            return [*visiting[visiting.index(node_id) :], node_id]
        if node_id in done:
            return None
        visiting.append(node_id)
        for prerequisite in prerequisites.get(node_id, []):
            if cycle := visit(prerequisite):
                return cycle
        visiting.pop()
        done.add(node_id)
        return None

    for node_id in sorted(prerequisites):
        if cycle := visit(node_id):
            return cycle
    return None


def check_graph(content: Content) -> list[str]:
    """At most a few prerequisites per node, no cycles, and every route teaches prerequisites first."""
    problems: list[str] = []
    prerequisites = {node.id: node.meta.prerequisites for node in content.nodes}
    for node_id, required in prerequisites.items():
        if len(required) > CONFIG.max_prerequisites:
            problems.append(f"nodes/{node_id}: {len(required)} prerequisites, at most {CONFIG.max_prerequisites}")
    if cycle := _find_cycle(prerequisites):
        problems.append(f"graph: cycle {' -> '.join(cycle)}")
    for area in content.areas:
        position = {node_id: index for index, node_id in enumerate(area.route)}
        for node_id in area.route:
            for prerequisite in prerequisites.get(node_id, []):
                if position.get(prerequisite, len(area.route)) > position[node_id]:
                    problems.append(f"areas.yaml: {area.id} needs {prerequisite} on its route before {node_id}")
    return problems


def check_freshness(content: Content, today: date) -> list[str]:
    """Sources and lessons checked within the last year, and none dated in the future."""
    oldest = today - timedelta(days=CONFIG.max_age_days)
    dated = [(f"sources.yaml: {s.id}", s.accessedOn) for s in content.sources]
    dated += [(f"nodes/{n.id}: validAsOf", n.meta.validAsOf) for n in content.nodes]
    problems = [f"{where} is {day}, older than {oldest}" for where, day in dated if day < oldest]
    return problems + [f"{where} is {day}, in the future" for where, day in dated if day > today]


def _word_count(text: str) -> int:
    return len(re.findall(r"\S+", text))


def check_lesson(node: Node) -> list[str]:
    """The lesson is within the word limit and holds no placeholder braces, which the app would show raw.

    Every visual block in it must render too. A visual block's YAML counts neither as words nor as placeholders.
    """
    prose = without_visuals(node.lesson.body)
    words = _word_count(prose)
    problems = []
    if words > CONFIG.max_lesson_words:
        problems.append(f"nodes/{node.id}/lesson.md: {words} words, at most {CONFIG.max_lesson_words}")
    if PLACEHOLDER.search(MATH.sub("", prose)):
        problems.append(f"nodes/{node.id}/lesson.md: lessons are static text, so no {{placeholders}}")
    problems += [f"nodes/{node.id}/lesson.md: {problem}" for problem in check_visuals(node.lesson.body)]
    return problems + check_lesson_markdown(node) + check_lesson_math(node)


# Markdown the app's lesson reader does not handle, with what to call it in the problem line.
UNSUPPORTED_MARKDOWN = {
    re.compile(r"^\s+\S"): "an indented line (wrapped or nested list item, or code)",
    re.compile(r"^#\s"): "a # heading (the lesson screen shows the title already)",
    re.compile(r"^#{4,}\s"): "a heading below ###",
    re.compile(r"^>"): "a block quote",
    re.compile(r"`"): "code",
    re.compile(r"\[[^\]]*\]\("): "a link or an image",
}


def _markdown_problems(markdown: str, where: str) -> list[str]:
    return [
        f"{where}:{number}: {name}, which the app cannot show"
        for number, line in enumerate(without_visuals(markdown).splitlines(), start=1)
        for pattern, name in UNSUPPORTED_MARKDOWN.items()
        if pattern.search(line)
    ]


def check_lesson_markdown(node: Node) -> list[str]:
    """The lesson uses only the Markdown subset the app reads, listed in docs/content/format.md."""
    return _markdown_problems(node.lesson.body, f"nodes/{node.id}/lesson.md")


# Math in a lesson: $$...$$ as a whole paragraph, or $...$ inside a line. An escaped \$ is a literal dollar sign.
ESCAPED_DOLLAR = re.compile(r"\\\$")
MATH = re.compile(r"\$\$[^$]+\$\$|\$[^$]+\$")
DISPLAY_LINE = re.compile(r"^\$\$[^$]+\$\$$")
TEX_COMMAND = re.compile(r"\\([A-Za-z]+)")


def _math_problems(line: str, alone: bool) -> list[str]:
    text = ESCAPED_DOLLAR.sub("", line)
    if "$$" in text and not (DISPLAY_LINE.match(text.strip()) and alone):
        return ["$$ math that is not a paragraph of its own"]
    if text.count("$") % 2:
        return ["an unpaired $ (math cannot span lines; write \\$ for a dollar sign)"]
    commands = {name for math in MATH.findall(text) for name in TEX_COMMAND.findall(math)}
    return [f"\\{name}, a TeX command the app does not render" for name in sorted(commands - set(CONFIG.tex_commands))]


def _math_lines(markdown: str, where: str) -> list[str]:
    lines = without_visuals(markdown).splitlines()
    padded = ["", *lines, ""]
    return [
        f"{where}:{number}: {problem}"
        for number, line in enumerate(lines, start=1)
        for problem in _math_problems(line, alone=padded[number - 1].strip() == "" and padded[number + 1].strip() == "")
    ]


def check_lesson_math(node: Node) -> list[str]:
    """Lesson math uses the delimiters and TeX commands listed in docs/content/format.md."""
    return _math_lines(node.lesson.body, f"nodes/{node.id}/lesson.md")


def check_reference(node: Node) -> list[str]:
    """The use-when line and the reference card are short, and the card is in the lesson's Markdown subset.

    The rules are in docs/content/style.md: one sentence on when to come back, and a card that is read cold.
    """
    problems: list[str] = []
    use_when = node.lesson.useWhen
    if use_when is not None and _word_count(use_when) > CONFIG.max_use_when_words:
        problems.append(
            f"nodes/{node.id}/node.yaml: useWhen has {_word_count(use_when)} words, at most {CONFIG.max_use_when_words}"
        )
    reference = node.lesson.reference
    if reference is None:
        return problems
    where = f"nodes/{node.id}/reference.md"
    words = _word_count(without_visuals(reference.body))
    if words > CONFIG.max_reference_words:
        problems.append(f"{where}: {words} words, at most {CONFIG.max_reference_words}")
    if PLACEHOLDER.search(MATH.sub("", reference.body)):
        problems.append(f"{where}: a reference card is static text, so no {{placeholders}}")
    problems += [f"{where}: {problem}" for problem in check_visuals(reference.body)]
    return problems + _markdown_problems(reference.body, where) + _math_lines(reference.body, where)


def check_question_counts(node: Node) -> list[str]:
    """The number of questions per depth level matches the spec, and question ids are unique."""
    where = f"nodes/{node.id}/questions.yaml"
    counts = Counter(question.depth.value for question in node.questions)
    problems = [
        f"{where}: {counts.get(depth, 0)} {depth} questions, expected {expected}"
        for depth, expected in CONFIG.questions_per_depth.items()
        if counts.get(depth, 0) != expected
    ]
    ids = Counter(question.id for question in node.questions)
    return problems + [f"{where}: id {question_id} used twice" for question_id, c in ids.items() if c > 1]


def _one_correct(choices: list[Choice], label: str) -> list[str]:
    correct = sum(choice.correct for choice in choices)
    return [] if correct == 1 else [f"{label}: {correct} correct, expected exactly 1"]


def check_structure(question: Question) -> list[str]:
    """The rules a schema cannot say: one correct choice, a valid error line, no empty or repeated text."""
    problems: list[str] = []
    match question:
        case MultipleChoiceQuestion():
            problems += _one_correct(question.options, "options")
        case ScenarioQuestion():
            problems += _one_correct(question.options, "options") + _one_correct(question.reasons, "reasons")
        case SpotTheErrorQuestion():
            if question.errorLine >= len(question.lines):
                problems.append(f"errorLine {question.errorLine} is past the last of {len(question.lines)} lines")
    return [f"{question.id}: {problem}" for problem in problems]


def _texts(question: Question) -> dict[str, list[str]]:
    """Every text field the app shows, grouped so that texts within a group must differ from each other."""
    groups = {"prompt": [question.prompt], "explanation": [question.explanation]}
    match question:
        case MultipleChoiceQuestion():
            groups["options"] = [choice.text for choice in question.options]
        case ScenarioQuestion():
            groups["options"] = [choice.text for choice in question.options]
            groups["reasons"] = [choice.text for choice in question.reasons]
        case OrderingQuestion():
            groups["steps"] = list(question.steps)
        case SpotTheErrorQuestion():
            groups["lines"] = list(question.lines)
    return groups


def _check_names(question: Question) -> list[str]:
    defined = set(question.params or {})
    problems = []
    for name, expression in (question.derived or {}).items():
        try:
            unknown = names_in(expression) - defined
        except ExpressionError as error:
            problems.append(f"derived {name}: {error}")
            continue
        problems += [f"derived {name} reads {u} before it is defined" for u in sorted(unknown)]
        defined.add(name)
    if isinstance(question, NumericQuestion):
        try:
            parse(question.answer.expression)
        except ExpressionError as error:
            problems.append(f"answer: {error}")
    return problems


def _shortest(value: float) -> str:
    """The value at the finest format the app has, without trailing zeros."""
    text = format_value(value, "d4")
    return text.rstrip("0").rstrip(".") if "." in text else text


def _hidden_decimals(question: Question, values: Mapping[str, float]) -> list[str]:
    """A bare `{name}` shows at most two decimals, so a value with more would read as a different number."""
    bare = {
        match.group(1)
        for texts in _texts(question).values()
        for text in texts
        for match in PLACEHOLDER.finditer(text)
        if match.group(2) is None
    }
    return [
        f"{{{name}}} hides decimals of its value; give it a format such as d3"
        for name in sorted(bare)
        if name in values and format_value(values[name], None) != _shortest(values[name])
    ]


def _check_one_draw(question: Question, rng: random.Random) -> list[str]:
    try:
        values = draw_values(question.params, question.derived, rng)
        rendered = {group: [render_text(text, values) for text in texts] for group, texts in _texts(question).items()}
        if isinstance(question, NumericQuestion):
            evaluate(question.answer.expression, values)
    except ExpressionError as error:
        return [str(error)]
    problems = _hidden_decimals(question, values)
    for group, texts in rendered.items():
        problems += [f"{group}: two entries both read {t!r}" for t, c in Counter(texts).items() if c > 1]
        problems += [f"{group}: empty after rendering" for t in texts if not t.strip()]
    return problems


def check_template(question: Question, rng: random.Random) -> list[str]:
    """Draw the template many times: every draw must evaluate, render, and keep its options distinct."""
    problems = _check_names(question)
    if problems:
        return [f"{question.id}: {problem}" for problem in problems]
    draws = CONFIG.template_draws if question.params else 1
    found: list[str] = []
    for _ in range(draws):
        found += [problem for problem in _check_one_draw(question, rng) if problem not in found]
    return [f"{question.id}: {problem}" for problem in found]


def check_content(content: Content, today: date) -> list[str]:
    """Run every check and return every problem found."""
    rng = random.Random(CONFIG.seed)
    problems = check_references(content) + check_graph(content) + check_freshness(content, today)
    problems += check_cues(content)
    for node in content.nodes:
        problems += check_lesson(node) + check_reference(node) + check_question_counts(node)
        for question in node.questions:
            problems += check_structure(question) + check_template(question, rng)
    return problems


def _report(problems: Iterable[str]) -> int:
    lines = list(problems)
    for line in lines:
        print(line)
    print(f"{len(lines)} problems" if lines else "content passes every check")
    return 1 if lines else 0


def main() -> int:
    """Check the repo's `content/` folder; return 1 when anything fails."""
    return _report(check_content(load_content(REPO_ROOT / CONFIG.content_dir), date.today()))
