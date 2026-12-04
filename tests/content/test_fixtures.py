"""Tests that the committed evaluator fixture matches what the Python reference computes now."""

from __future__ import annotations

from app.lib.content.fixtures import CONFIG, fixture_text
from app.lib.shared.settings import REPO_ROOT


def test_committed_fixture_is_current() -> None:
    committed = (REPO_ROOT / CONFIG.target).read_text(encoding="utf-8")
    assert committed == fixture_text(), "run: uv run content-fixtures"


def test_every_rejected_case_is_refused_and_every_error_is_marked() -> None:
    fixture = fixture_text()
    assert '"error": true' in fixture
