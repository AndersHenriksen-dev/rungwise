"""PostToolUse hook: format and lint-fix a TypeScript package file with Biome right after it is edited.

Wired up in .claude/settings.json for the Edit/Write tools. It is the TypeScript counterpart of the ruff hook: Biome
formats the file and applies its safe fixes, so the agent never leaves a file in a shape CI would reject. Only the file
that was edited is touched, which keeps the hook fast (about 50 ms) however large the workspace grows.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

BIOME_EXTENSIONS = (".ts", ".tsx", ".js", ".mjs", ".cjs", ".json")
TS_PACKAGES = ("app", "engine", "schema")


def edited_file(raw_payload: bytes) -> str | None:
    """Pull the path of the edited file out of the hook payload, or None if there is none to format.

    Args:
        raw_payload: The hook's JSON payload as read from stdin.

    Returns:
        The file path when the payload names one with an extension Biome handles; otherwise None.
    """
    try:
        payload = json.loads(raw_payload.decode("utf-8-sig"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None
    file_path = payload.get("tool_input", {}).get("file_path", "")
    if not isinstance(file_path, str) or not file_path.lower().endswith(BIOME_EXTENSIONS):
        return None
    return file_path


def in_ts_package(file_path: str, project_dir: Path) -> bool:
    """Say whether a file sits inside one of the TypeScript packages, where Biome is the formatter."""
    try:
        relative = Path(file_path).resolve().relative_to(project_dir.resolve())
    except ValueError:
        return False
    return len(relative.parts) > 1 and relative.parts[0] in TS_PACKAGES


def main() -> None:
    """Format the edited file with Biome when it belongs to a TypeScript package."""
    project_dir = Path(os.environ.get("CLAUDE_PROJECT_DIR", "."))
    file_path = edited_file(sys.stdin.buffer.read())
    pnpm = shutil.which("pnpm")  # resolves pnpm.cmd on Windows
    if file_path is None or pnpm is None or not in_ts_package(file_path, project_dir):
        sys.exit(0)

    result = subprocess.run(
        [pnpm, "exec", "biome", "check", "--write", "--no-errors-on-unmatched", file_path],
        cwd=project_dir,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        # Exit 2 hands stderr to the agent, so it sees the lint errors Biome could not fix on its own.
        print(result.stdout + result.stderr, file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
