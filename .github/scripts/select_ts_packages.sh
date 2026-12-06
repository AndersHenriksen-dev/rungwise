#!/usr/bin/env bash
# Decide which TypeScript checks a commit needs, and print the decision as GitHub step outputs.
#
# Usage: bash .github/scripts/select_ts_packages.sh <base-sha> <head-sha>
#
# Prints three outputs:
#   ts=true|false       any TypeScript package or the workspace config changed
#   schema=true|false   schema/, the generated Pydantic models or uv.lock changed, so the generated files must be checked for drift
#   app=true|false      app/, content/ or the content code changed, so the web demo needs a new deploy once on main
#
# Every case this cannot settle (a new branch, a force push) counts as "everything changed", the same
# fallback as select_tests.sh.

set -euo pipefail

BASE=${1:-}
HEAD=${2:-HEAD}
EMPTY_SHA=0000000000000000000000000000000000000000

emit() {
  echo "$1=$2"
  if [[ -n ${GITHUB_OUTPUT:-} ]]; then
    echo "$1=$2" >>"$GITHUB_OUTPUT"
  fi
}

if [[ -z $BASE || $BASE == "$EMPTY_SHA" ]] || ! git cat-file -e "$BASE^{commit}" 2>/dev/null; then
  emit ts true
  emit schema true
  emit app true
  emit base ""
  exit 0
fi

changed=$(git diff --name-only "$BASE" "$HEAD")
WORKSPACE='^(app/|engine/|schema/|qa/|package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|tsconfig\.base\.json|biome\.json|\.nvmrc|\.github/)'

if grep -qE "$WORKSPACE" <<<"$changed"; then emit ts true; else emit ts false; fi
if grep -qE '^(schema/|src/app/lib/schema/|uv\.lock)' <<<"$changed"; then emit schema true; else emit schema false; fi
if grep -qE '^(app/|content/|src/app/lib/content/|src/app/config/content/)' <<<"$changed"; then emit app true; else emit app false; fi
# Workspace-wide files change how every package builds, so they turn off package filtering.
if grep -qE '^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|tsconfig\.base\.json|biome\.json|\.nvmrc|\.github/)' <<<"$changed"; then
  emit base ""
else
  emit base "$BASE"
fi
