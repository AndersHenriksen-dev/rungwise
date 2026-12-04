# Claude Code hooks

## What problem it solves

Rules in a document are easy for an agent (or me) to forget. A hook is a command Claude Code runs at a fixed point in
its loop, so a rule that a script can check is checked every time, not when someone remembers.

## Mental model

Claude Code fires events: `PreToolUse` before a tool runs, `PostToolUse` after, `Stop` when Claude is about to finish.
[.claude/settings.json](../../.claude/settings.json) maps each event (and a tool-name matcher) to commands. Each command
gets a JSON payload on stdin (the tool, its input, the transcript path) and answers through its exit code and output:

- exit 0: carry on.
- exit 2: block, and hand stderr to Claude so it can react.
- a JSON `permissionDecision: "deny"` on stdout from a `PreToolUse` hook: refuse the tool call with a reason.

## How this repo uses it

| Event | Hook | What it enforces |
|---|---|---|
| PreToolUse on Edit/Write | [check_style_guide_read.py](../../.claude/hooks/check_style_guide_read.py) | The Python or TypeScript style guide was read before code in that language is edited |
| PreToolUse on Bash/PowerShell | [guard_raw_data.py](../../.claude/hooks/guard_raw_data.py) | No shell command changes `data/raw/` |
| PostToolUse on Edit/Write | ruff, and [format_typescript.py](../../.claude/hooks/format_typescript.py) | Python and TypeScript are formatted and lint-fixed after every edit |
| Stop | [run_tests_before_stop.py](../../.claude/hooks/run_tests_before_stop.py) | pytest, `tsc` and Jest pass, or Claude says why not |

The hooks are Python run with `uv run --no-project`, so they work the same on Windows and Linux with no extra setup.
Each has tests under [tests/claude_hooks/](../../tests/claude_hooks/).

## Commands I will use most

```bash
uv run pytest tests/claude_hooks          # the hooks' own tests
echo '{"tool_name":"Write","tool_input":{"file_path":"engine/src/x.ts"}}' | uv run --no-project python .claude/hooks/check_style_guide_read.py
```

In Claude Code, `/hooks` lists what is active.

## Common mistakes

- A `Stop` hook that exits 1: the output only reaches me, and Claude finishes anyway. Use exit 2.
- A `Stop` hook that blocks forever. Ours checks `stop_hook_active` and blocks at most once.
- Assuming a hook protects against everything. It checks the obvious spellings; review still matters.

## Read more

- [Hooks guide](https://code.claude.com/docs/en/hooks-guide)
- [Hooks reference](https://code.claude.com/docs/en/hooks)
