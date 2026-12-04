"""PreToolUse hook: block editing code before the style guide for its language has been read.

Wired up in .claude/settings.json for the Edit/Write/NotebookEdit tools. Before an agent may write or edit a Python
file (.py, .pyi, or .ipynb, since notebook cells are Python too) in this session, it must have used the Read tool on
.claude/reference/python-style.md at least once. TypeScript files (.ts, .tsx) need
.claude/reference/typescript-style.md in the same way. This keeps each language's rules in front of every agent that
writes it, instead of relying on them to remember to check.

Claude Code invokes this script with the hook's JSON payload on stdin and reads its decision from stdout; see
https://code.claude.com/docs/en/hooks-guide.md for the general contract.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

REFERENCE_DIR = (Path(__file__).resolve().parent.parent / "reference").resolve()

# Which style guide covers which file extensions.
STYLE_GUIDES: dict[tuple[str, ...], Path] = {
    (".py", ".pyi", ".ipynb"): REFERENCE_DIR / "python-style.md",
    (".ts", ".tsx"): REFERENCE_DIR / "typescript-style.md",
}

# Tools this hook cares about, and where each keeps the path of the file being written.
FILE_PATH_KEYS: dict[str, str] = {
    "Edit": "file_path",
    "Write": "file_path",
    "NotebookEdit": "notebook_path",
}


def allow() -> None:
    """Let the tool call through with no comment: the default, unblocked outcome."""
    sys.exit(0)


def deny(reason: str) -> None:
    """Block the tool call and hand the agent an actionable reason to act on."""
    print(
        json.dumps(
            {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": reason,
                },
            },
        ),
    )
    sys.exit(0)


def style_guide_for(target_path: str) -> Path | None:
    """Find the style guide that covers a file, or None when no guide does (Markdown, YAML and so on)."""
    lowered = target_path.lower()
    for extensions, guide in STYLE_GUIDES.items():
        if lowered.endswith(extensions):
            return guide
    return None


def resolve_against(raw_path: str, cwd: str) -> Path:
    """Resolve a possibly-relative path from the hook payload to an absolute path.

    Args:
        raw_path: The path as it appears in tool_input or a transcript entry.
        cwd: The working directory reported alongside that path, used to resolve relative paths.

    Returns:
        An absolute, OS-normalized path suitable for equality comparison.
    """
    candidate = Path(raw_path)
    if not candidate.is_absolute():
        candidate = Path(cwd) / candidate
    return candidate.resolve()


def style_guide_was_read(guide: Path, transcript_path: str, cwd: str) -> bool:
    """Scan the session transcript for a prior Read of a style guide.

    Args:
        guide: The absolute path of the style guide to look for.
        transcript_path: Path to the session's JSONL transcript, as given by the hook payload.
        cwd: The session's working directory, for resolving relative paths found in the transcript.

    Returns:
        True if a completed Read tool call against the guide appears anywhere in the transcript so far; False if the
        transcript is missing, unreadable, or contains no such call.
    """
    path = Path(transcript_path)
    if not path.is_file():
        return False

    with path.open("r", encoding="utf-8-sig", errors="ignore") as transcript:
        for line in transcript:
            line = line.strip()
            if not line or '"Read"' not in line:
                continue  # cheap pre-filter before paying for json.loads on every line
            try:
                entry = json.loads(line)
            except json.JSONDecodeError:
                continue  # transcript is written asynchronously; a trailing line may be partial

            for item in entry.get("message", {}).get("content", []) or []:
                if not isinstance(item, dict) or item.get("type") != "tool_use" or item.get("name") != "Read":
                    continue
                raw_path = item.get("input", {}).get("file_path")
                if not raw_path:
                    continue
                if resolve_against(raw_path, cwd) == guide:
                    return True

    return False


def main() -> None:
    """Read the hook payload from stdin and allow or deny the pending tool call."""
    try:
        # utf-8-sig strips a leading BOM if present - PowerShell pipes stdin with one by default.
        payload = json.loads(sys.stdin.buffer.read().decode("utf-8-sig"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        allow()  # malformed payload is a hook-plumbing problem, not something to block work over
        return

    file_path_key = FILE_PATH_KEYS.get(payload.get("tool_name", ""))
    if file_path_key is None:
        allow()
        return

    target_path = payload.get("tool_input", {}).get(file_path_key, "")
    guide = style_guide_for(target_path)
    if guide is None:
        allow()
        return

    cwd = payload.get("cwd", ".")
    transcript_path = payload.get("transcript_path", "")
    try:
        already_read = style_guide_was_read(guide.resolve(), transcript_path, cwd)
    except OSError:
        allow()  # fail open on unexpected I/O errors rather than blocking all work
        return

    if already_read:
        allow()
    else:
        relative_guide = f".claude/reference/{guide.name}"
        deny(
            f"Read {relative_guide} before editing this kind of file in this repo. It holds the typing, structure and "
            f"testing rules that apply to every change. Read it once, then retry editing {target_path}.",
        )


if __name__ == "__main__":
    main()
