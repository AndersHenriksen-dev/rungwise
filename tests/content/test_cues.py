"""Tests for the answer-cue checks: one list's lengths, each naive strategy, and the per-area verdict."""

from __future__ import annotations

from pydantic import TypeAdapter

from app.lib.content.cues import (
    ChoiceList,
    check_area_cues,
    check_length,
    choice_lists,
    pick_hedged,
    pick_longest,
    pick_shortest,
    pick_unqualified,
    score,
)
from app.lib.content.load import Question


def choices(*texts: str, correct: int = 0) -> ChoiceList:
    return ChoiceList("n/q options", texts, correct)


class TestLength:
    def test_passes_options_of_about_the_same_length(self) -> None:
        assert check_length(choices("Ranks from each list", "Raw scores added up", "The longest chunk first")) == []

    def test_fails_a_right_option_far_longer_than_every_wrong_one(self) -> None:
        problems = check_length(choices("A keyword ranking function that builds on TF-IDF", "An embedding model"))
        assert problems == [
            "n/q options: the right option has 48 characters, the longest wrong one 18; make them about as long"
        ]

    def test_allows_a_few_characters_on_short_options(self) -> None:
        assert check_length(choices("1,000 kr", "60", "0")) == []

    def test_does_not_mind_a_long_wrong_option(self) -> None:
        assert check_length(choices("Ranks", "A very long and detailed wrong answer about scores")) == []


class TestStrategies:
    def test_longest_and_shortest_need_a_single_winner(self) -> None:
        assert pick_longest(("ab", "abc", "a")) == 1
        assert pick_shortest(("ab", "abc", "a")) == 2
        assert pick_longest(("abc", "abc", "a")) is None

    def test_hedged_picks_the_only_careful_option(self) -> None:
        assert pick_hedged(("It usually helps", "It helps", "It hurts")) == 0
        assert pick_hedged(("It usually helps", "It may hurt")) is None

    def test_reads_whole_words_only(self) -> None:
        assert pick_hedged(("It can't help", "It helps", "It can help")) == 2
        assert pick_unqualified(("A no-op", "No effect", "None at all")) == 0

    def test_unqualified_picks_the_only_option_without_an_absolute(self) -> None:
        assert pick_unqualified(("It always helps", "It helps", "It never helps")) == 1
        assert pick_unqualified(("No tax is due", "Tax is due on all gains", "Tax is due")) == 2

    def test_score_compares_with_blind_guessing_on_the_same_lists(self) -> None:
        lists = [choices("long right", "short"), choices("x", "long wrong", correct=0)]
        result = score(pick_longest, lists)
        assert (result.lists, result.hit_rate, result.chance) == (2, 0.5, 0.5)


class TestArea:
    def test_fails_an_area_where_the_longest_option_is_usually_right(self) -> None:
        lists = [choices("the longer one", "short", "tiny", "wee") for _ in range(20)]
        problems = check_area_cues("x", lists)
        assert (
            problems[0]
            == "area x: picking the longest option is right in 100% of 20 lists (blind guessing 25%, limit 40%)"
        )

    def test_passes_an_area_where_length_says_nothing(self) -> None:
        lists = [choices("short", "the longer one", "tiny", "a mid one", correct=i % 4) for i in range(40)]
        assert check_area_cues("x", lists) == []

    def test_does_not_judge_too_few_lists(self) -> None:
        assert check_area_cues("x", [choices("the longer one", "short") for _ in range(19)]) == []


def test_a_scenario_gives_two_lists() -> None:
    question = TypeAdapter(Question).validate_python(
        {
            "id": "n/s",
            "nodeId": "n",
            "depth": "evaluate",
            "format": "scenario",
            "prompt": "p",
            "explanation": "e",
            "options": [{"text": "A", "correct": True}, {"text": "B", "correct": False}],
            "reasons": [
                {"text": "r1", "correct": False},
                {"text": "r2", "correct": True},
                {"text": "r3", "correct": False},
            ],
        }
    )
    assert [(c.where, c.correct) for c in choice_lists(question)] == [("n/s options", 0), ("n/s reasons", 1)]
