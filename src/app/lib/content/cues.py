"""Catch choice lists whose right answer can be found without knowing the subject.

A writer tends to make the right option the longest, the most careful or the only one without an "always" in it. A
learner soon notices and stops reading the question. Two checks guard against that: one list may not make its right
option much longer than every wrong one, and across an area no naive strategy (pick the longest, the shortest, the
only hedged option, the only option without an absolute word) may beat blind guessing by much. Texts are measured as
written, placeholders and all.
"""

from __future__ import annotations

import re
from collections.abc import Callable, Iterable
from dataclasses import dataclass

from pydantic import Field

from app.lib.content.load import Content, Question
from app.lib.schema.question_schema import Choice, MultipleChoiceQuestion, ScenarioQuestion
from app.lib.shared.settings import Strict, config_for


class CuesConfig(Strict):
    """How far a choice list may lean towards its right answer."""

    max_length_ratio: float
    length_slack: int
    max_cue_advantage: float
    min_lists: int
    hedge_words: list[str] = Field(min_length=1)
    absolute_words: list[str] = Field(min_length=1)


CONFIG = config_for(__name__, CuesConfig)


def _word_pattern(words: list[str]) -> re.Pattern[str]:
    # Not \b: it would read "can't" as "can" and "no-op" as "no".
    return re.compile(r"(?<![\w'-])(" + "|".join(map(re.escape, words)) + r")(?![\w'-])", re.IGNORECASE)


HEDGE = _word_pattern(CONFIG.hedge_words)
ABSOLUTE = _word_pattern(CONFIG.absolute_words)


@dataclass(frozen=True, slots=True)
class ChoiceList:
    """One list a learner picks from, with the index of its right entry."""

    where: str
    texts: tuple[str, ...]
    correct: int | None


def choice_lists(question: Question) -> list[ChoiceList]:
    """The lists a learner picks one entry from: a multiple choice's options, or both of a scenario's."""

    def one(group: str, choices: list[Choice]) -> ChoiceList:
        correct = next((i for i, choice in enumerate(choices) if choice.correct), None)
        return ChoiceList(f"{question.id} {group}", tuple(choice.text for choice in choices), correct)

    match question:
        case MultipleChoiceQuestion():
            return [one("options", question.options)]
        case ScenarioQuestion():
            return [one("options", question.options), one("reasons", question.reasons)]
    return []


def check_length(choices: ChoiceList) -> list[str]:
    """The right option is not much longer than the longest wrong one."""
    wrong = [len(text) for i, text in enumerate(choices.texts) if i != choices.correct]
    if not wrong or choices.correct is None:
        return []
    right, longest = len(choices.texts[choices.correct]), max(wrong)
    if right <= max(longest * CONFIG.max_length_ratio, longest + CONFIG.length_slack):
        return []
    return [
        f"{choices.where}: the right option has {right} characters, the longest wrong one {longest}; "
        "make them about as long"
    ]


def _only(indexes: list[int]) -> int | None:
    return indexes[0] if len(indexes) == 1 else None


def pick_longest(texts: tuple[str, ...]) -> int | None:
    """The one longest option, or None on a tie."""
    lengths = [len(text) for text in texts]
    return _only([i for i, length in enumerate(lengths) if length == max(lengths)])


def pick_shortest(texts: tuple[str, ...]) -> int | None:
    """The one shortest option, or None on a tie."""
    lengths = [len(text) for text in texts]
    return _only([i for i, length in enumerate(lengths) if length == min(lengths)])


def pick_hedged(texts: tuple[str, ...]) -> int | None:
    """The only option holding a hedge word such as "usually", or None."""
    return _only([i for i, text in enumerate(texts) if HEDGE.search(text)])


def pick_unqualified(texts: tuple[str, ...]) -> int | None:
    """The only option without an absolute word such as "always", or None."""
    return _only([i for i, text in enumerate(texts) if not ABSOLUTE.search(text)])


STRATEGIES: dict[str, Callable[[tuple[str, ...]], int | None]] = {
    "the longest option": pick_longest,
    "the shortest option": pick_shortest,
    "the only hedged option": pick_hedged,
    "the only option without always, never, only or the like": pick_unqualified,
}


@dataclass(frozen=True, slots=True)
class CueScore:
    """How a strategy does over the lists where it singles out one option, against guessing blind on the same lists."""

    lists: int
    hit_rate: float
    chance: float


def score(strategy: Callable[[tuple[str, ...]], int | None], lists: Iterable[ChoiceList]) -> CueScore:
    """Play a strategy over every list it has an answer for."""
    picked = [(choices, strategy(choices.texts)) for choices in lists]
    judged = [(choices, pick) for choices, pick in picked if pick is not None]
    if not judged:
        return CueScore(0, 0.0, 0.0)
    hits = sum(pick == choices.correct for choices, pick in judged)
    chance = sum(1 / len(choices.texts) for choices, _ in judged)
    return CueScore(len(judged), hits / len(judged), chance / len(judged))


def check_area_cues(area: str, lists: list[ChoiceList]) -> list[str]:
    """No naive strategy beats blind guessing by more than the configured margin across one area's lists."""
    problems = []
    for name, strategy in STRATEGIES.items():
        result = score(strategy, lists)
        limit = result.chance + CONFIG.max_cue_advantage
        if result.lists >= CONFIG.min_lists and result.hit_rate > limit:
            problems.append(
                f"area {area}: picking {name} is right in {result.hit_rate:.0%} of {result.lists} lists "
                f"(blind guessing {result.chance:.0%}, limit {limit:.0%})"
            )
    return problems


def check_cues(content: Content) -> list[str]:
    """Every list keeps its right option about as long as the wrong ones, and every area resists naive guessing."""
    by_area: dict[str, list[ChoiceList]] = {area.id: [] for area in content.areas}
    problems: list[str] = []
    for node in content.nodes:
        for question in node.questions:
            for choices in choice_lists(question):
                problems += check_length(choices)
                by_area.setdefault(node.meta.area, []).append(choices)
    for area, lists in by_area.items():
        problems += check_area_cues(area, lists)
    return problems
