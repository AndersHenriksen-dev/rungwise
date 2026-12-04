"""Stop hook: run the checks, and send a failing run back to the agent once before it stops.

The checks are pytest for the Python factory, then `tsc` and Jest across the TypeScript packages through pnpm. The
TypeScript checks are skipped when pnpm is not installed or the workspace has no `node_modules` yet, since there is
nothing they could run against.

Wired up in .claude/settings.json. A `Stop` hook that exits 1 shows its output to the human only, so the agent can
finish its turn saying the work is done while the suite is red. Exit code 2 blocks the stop and hands stderr to the
agent instead, which is what this hook does on a failing run.

It blocks at most once per stop: when Claude Code reports `stop_hook_active`, the agent is already continuing because of
this hook, and a second block could loop. On that second pass the hook lets the stop through, so a failure the agent
cannot or should not fix (a test written first, on purpose red) ends with the agent saying so rather than retrying.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

TAIL_LINES = 40


@dataclass(frozen=True, slots=True)
class Check:
    """One command the stop waits on, and the exit codes that count as passing."""

    name: str
    command: list[str]
    passing_exit_codes: tuple[int, ...] = (0,)


def already_continuing(raw_payload: bytes) -> bool:
    """Say whether this stop comes after the hook has already blocked once.

    Args:
        raw_payload: The hook's JSON payload as read from stdin.

    Returns:
        True when the payload sets `stop_hook_active`; False for a first stop or a payload that does not parse.
    """
    try:
        payload = json.loads(raw_payload.decode("utf-8-sig"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return False
    return bool(payload.get("stop_hook_active", False))


def tail(text: str, lines: int) -> str:
    """Keep the last lines of a test run, where pytest puts the summary of what failed."""
    return "\n".join(text.strip().splitlines()[-lines:])


def checks_to_run(project_dir: Path) -> list[Check]:
    """List the checks for the parts of the repo that exist on this machine.

    Args:
        project_dir: The repository root.

    Returns:
        pytest always (exit code 5, no tests collected, is the state of a fresh package, not a failure), then the
        TypeScript type check and tests when pnpm and the installed workspace are both there.
    """
    checks = [Check("pytest", ["uv", "run", "--quiet", "pytest", "-q"], passing_exit_codes=(0, 5))]
    pnpm = shutil.which("pnpm")  # resolves pnpm.cmd on Windows
    if pnpm is not None and (project_dir / "node_modules").is_dir():
        checks.append(Check("tsc", [pnpm, "-r", "--silent", "typecheck"]))
        checks.append(Check("jest", [pnpm, "-r", "--silent", "test"]))
    return checks


def main() -> None:
    """Run every check and block the stop once if any fails."""
    if already_continuing(sys.stdin.buffer.read()):
        sys.exit(0)

    project_dir = Path(os.environ.get("CLAUDE_PROJECT_DIR", "."))
    for check in checks_to_run(project_dir):
        result = subprocess.run(check.command, cwd=project_dir, capture_output=True, text=True, check=False)
        if result.returncode in check.passing_exit_codes:
            continue
        summary = tail(result.stdout + result.stderr, TAIL_LINES)
        print(
            f"The {check.name} check fails (exit code {result.returncode}). Fix it before finishing, or, if it is "
            f"meant to fail for now, say which and why in your reply.\n\n{summary}",
            file=sys.stderr,
        )
        sys.exit(2)


if __name__ == "__main__":
    main()
