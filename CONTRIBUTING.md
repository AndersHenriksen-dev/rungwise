# Contributing

Rungwise is my personal learning app, but it is open source and I welcome fixes, new questions and corrections to
lessons. Please open an issue before a large change, so we agree on it before you spend the time.

## Set up

Follow "How to run" in the [README](README.md): Node 24, pnpm and uv. Before you open a pull request, run what CI runs:

```bash
pnpm check && pnpm typecheck && pnpm tq
uv run ruff check . && uv run ruff format --check . && uv run mypy src && uv run pytest
uv run content-check
```

## What a good change looks like

- **One change per pull request,** on a branch from an up-to-date `main`. I squash merge, so the pull request title
  becomes the commit: write it as `tag(scope): Header`, for example `fix(content): Correct the 2027 deposit limit`.
- **Code** follows the style guides in [.claude/reference/](.claude/reference/): `python-style.md` and
  `typescript-style.md`. TypeScript tests sit next to the code they cover; Python tests sit at the same path under
  `tests/`.
- **Content** follows [docs/content/format.md](docs/content/format.md) and
  [docs/content/style.md](docs/content/style.md). Every fact cites a source in
  [content/sources.yaml](content/sources.yaml) with its licence. Copy facts, never text from a source that does not
  allow reuse. Danish rules come only from current official sources.
- **No em dashes** in prose: use commas, colons, full stops or parentheses.
- **No secrets and no personal data,** ever. Report security problems privately, as [SECURITY.md](.github/SECURITY.md)
  says, not in an issue.

## Licence

By contributing you agree that your work is released under the [MIT licence](LICENSE). Everyone taking part follows
the [code of conduct](CODE_OF_CONDUCT.md).
