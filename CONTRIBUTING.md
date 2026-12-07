# Contributing

Rungwise is my personal learning app. Its source is open to read and use for noncommercial purposes, and I
welcome fixes, new questions and corrections to lessons.

- **Found a bug or a wrong fact?** Open an issue with the bug or content correction form.
- **Want to work on something?** Look for issues labelled
  [good first issue](https://github.com/AndersHenriksen-dev/rungwise/labels/good%20first%20issue) or
  [help wanted](https://github.com/AndersHenriksen-dev/rungwise/labels/help%20wanted), and say in the issue that you
  are taking it.
- **Planning something large?** Open an issue first, so we agree on it before you spend the time.
- **A question, not a change?** See [SUPPORT.md](.github/SUPPORT.md).

## Set up

You need Node 24, pnpm (`corepack enable` picks the version in `package.json`), [uv](https://docs.astral.sh/uv/) and
git. Nothing else: the app runs fully offline without Supabase or any key.

1. Fork the repo on GitHub, then clone your fork and add mine as `upstream`:

   ```bash
   git clone https://github.com/<you>/rungwise.git && cd rungwise
   git remote add upstream https://github.com/AndersHenriksen-dev/rungwise.git
   ```

2. Install everything, and optionally the pre-commit hooks (lint, format and a secret scan on every commit):

   ```bash
   pnpm install && uv sync
   uv run pre-commit install
   ```

3. Run the app: `pnpm --filter @rungwise/app start`, then press `w` for the web build or `a` for Android.
4. Branch from an up-to-date `main`: `git fetch upstream && git switch -c fix/short-description upstream/main`.
5. Before you open a pull request, run what CI runs:

   ```bash
   pnpm check && pnpm typecheck && pnpm tq
   uv run ruff check . && uv run ruff format --check . && uv run mypy src && uv run pytest
   uv run content-check
   ```

CI runs the same checks on your pull request once I approve the workflow run (a GitHub rule for first-time
contributors).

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

The repo is under the [PolyForm Noncommercial licence 1.0.0](LICENSE). By opening a pull request you confirm that:

- the work is yours, or you have the right to submit it, and it contains no text copied from a source that does not
  allow reuse;
- you grant me, Anders Henriksen, a perpetual, worldwide, irrevocable, royalty-free licence to use, copy, change,
  distribute and sublicense your contribution under any terms, including licences other than PolyForm Noncommercial;
- your contribution is published here under the same licence as the rest of the repo.

You keep the copyright in your own work. Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).
