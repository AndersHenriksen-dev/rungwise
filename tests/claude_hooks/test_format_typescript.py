"""Tests for the PostToolUse hook that runs Biome on an edited TypeScript package file."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

HOOK_PATH = Path(__file__).resolve().parents[2] / ".claude" / "hooks" / "format_typescript.py"


def load_hook() -> ModuleType:
    """Import the hook from its file, since .claude/hooks/ is not a package."""
    spec = importlib.util.spec_from_file_location("format_typescript", HOOK_PATH)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


hook = load_hook()


def test_typescript_file_is_picked_up() -> None:
    assert hook.edited_file(b'{"tool_input": {"file_path": "engine/src/mastery.ts"}}') == "engine/src/mastery.ts"


def test_python_file_is_left_to_ruff() -> None:
    assert hook.edited_file(b'{"tool_input": {"file_path": "src/app/lib/shared/paths.py"}}') is None


def test_unreadable_payload_formats_nothing() -> None:
    assert hook.edited_file(b"not json") is None


def test_file_inside_a_package_counts(tmp_path: Path) -> None:
    assert hook.in_ts_package(str(tmp_path / "app" / "src" / "index.tsx"), tmp_path)


def test_root_json_is_outside_the_packages(tmp_path: Path) -> None:
    assert not hook.in_ts_package(str(tmp_path / "package.json"), tmp_path)


def test_file_outside_the_repo_is_ignored(tmp_path: Path) -> None:
    assert not hook.in_ts_package("/elsewhere/app/x.ts", tmp_path)
