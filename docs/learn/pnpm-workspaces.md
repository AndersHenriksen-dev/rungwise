# pnpm workspaces

## What problem it solves

The repo has three TypeScript packages (`app/`, `engine/`, `schema/`) that depend on each other. Without a workspace I
would publish `engine` to a registry, or copy files between folders, every time the app needed a change in it, and each
package would have its own `node_modules` and lockfile that drift apart.

## Mental model

A workspace is one install for many packages. [pnpm-workspace.yaml](../../pnpm-workspace.yaml) lists the package
folders. `pnpm install` at the root resolves every package's dependencies into one lockfile (`pnpm-lock.yaml`) and one
content-addressed store on disk, then links each package's `node_modules` to it. A dependency written as
`"@rungwise/engine": "workspace:*"` is a symlink to the local folder, so a change in `engine/` is visible to `app/`
immediately.

pnpm is strict: a package can only import what its own `package.json` declares. With npm, a package can accidentally
import something another package installed; with pnpm that fails, which is the bug you want to find early.

Install scripts are blocked by default. Only packages listed under `allowBuilds` in `pnpm-workspace.yaml` may run
code on install. That stops a compromised dependency from running code on my laptop.

## How this repo uses it

- [package.json](../../package.json) at the root pins Node (`engines`) and pnpm (`packageManager`) and holds the
  scripts that run across every package (`pnpm check`, `pnpm typecheck`, `pnpm test`).
- [app/package.json](../../app/package.json) depends on `@rungwise/engine` and `@rungwise/schema` through `workspace:*`.
- CI runs only the packages a pull request touched, plus the packages that depend on them, with
  `pnpm --filter "...[<base-sha>]"` (see [ci.yml](../../.github/workflows/ci.yml)).

## Commands I will use most

```bash
pnpm install                                  # install everything, at the root
pnpm --filter @rungwise/engine add ts-fsrs    # add a dependency to one package
pnpm --filter @rungwise/engine test           # run a script in one package
pnpm -r typecheck                             # run a script in every package that has it
pnpm --filter "...[origin/main]" test         # changed packages and their dependents
```

## Common mistakes

- Running `pnpm add` in the root without `--filter`, which adds the dependency to the root package instead of the
  package that needs it. Root dependencies are only for workspace-wide tools (Biome, TypeScript).
- Adding an Expo package with `pnpm add` instead of `pnpm exec expo install` from `app/`, which can pick a version that
  does not match the Expo SDK.
- A new dependency with an install script fails with `ERR_PNPM_IGNORED_BUILDS`. Check what the script does, then add the
  package to `allowBuilds` if it is needed.
- Forgetting to commit `pnpm-lock.yaml`. CI installs with `--frozen-lockfile` and fails if the lockfile is stale.

## Read more

- [pnpm workspaces](https://pnpm.io/workspaces)
- [Filtering](https://pnpm.io/filtering)
- [Using Expo in a monorepo](https://docs.expo.dev/guides/monorepos/)
