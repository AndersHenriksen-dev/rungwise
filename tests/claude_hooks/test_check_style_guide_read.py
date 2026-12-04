"""Tests for the PreToolUse hook that blocks code edits until the matching style guide has been read."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import ModuleType

HOOK_PATH = Path(__file__).resolve().parents[2] / ".claude" / "hooks" / "check_style_guide_read.py"


def load_hook() -> ModuleType:
    """Import the hook from its file, since .claude/hooks/ is not a package."""
    spec = importlib.util.spec_from_file_location("check_style_guide_read", HOOK_PATH)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


hook = load_hook()


def test_python_needs_the_python_guide() -> None:
    assert hook.style_guide_for("src/app/lib/x.py").name == "python-style.md"


def test_tsx_needs_the_typescript_guide() -> None:
    assert hook.style_guide_for("app/src/app/index.tsx").name == "typescript-style.md"


def test_markdown_needs_no_guide() -> None:
    assert hook.style_guide_for("docs/spec.md") is None


def test_both_guides_exist() -> None:
    assert all(guide.is_file() for guide in hook.STYLE_GUIDES.values())


def test_a_read_in_the_transcript_counts(tmp_path: Path) -> None:
    guide = hook.STYLE_GUIDES[(".ts", ".tsx")]
    entry = {"message": {"content": [{"type": "tool_use", "name": "Read", "input": {"file_path": str(guide)}}]}}
    transcript = tmp_path / "transcript.jsonl"
    transcript.write_text(json.dumps(entry) + "\n", encoding="utf-8")
    assert hook.style_guide_was_read(guide.resolve(), str(transcript), str(tmp_path))


def test_a_missing_transcript_counts_as_unread(tmp_path: Path) -> None:
    guide = hook.STYLE_GUIDES[(".py", ".pyi", ".ipynb")]
    assert not hook.style_guide_was_read(guide.resolve(), str(tmp_path / "none.jsonl"), str(tmp_path))
