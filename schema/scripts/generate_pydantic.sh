#!/usr/bin/env bash
# Generate the Pydantic models in src/app/lib/schema/ from the same JSON Schema files as the Zod schemas.
# CI runs this with the Zod generation and fails when the committed output differs.
set -euo pipefail

repo_root=$(cd "$(dirname "$0")/../.." && pwd)
target="$repo_root/src/app/lib/schema"

rm -rf "$target"
uv run --project "$repo_root" datamodel-codegen \
  --input "$repo_root/schema/src/json" \
  --input-file-type jsonschema \
  --output "$target" \
  --output-model-type pydantic_v2.BaseModel \
  --target-python-version 3.12 \
  --use-annotated \
  --use-standard-collections \
  --use-union-operator \
  --field-constraints \
  --use-title-as-name \
  --collapse-root-models \
  --use-schema-description \
  --use-field-description \
  --disable-timestamp \
  --custom-file-header '"""Generated from schema/src/json by schema/scripts/generate_pydantic.sh. Do not edit by hand."""' \
  --formatters ruff-format
rm -rf "$target/.ruff_cache"
# Format with the repo's own ruff config, so the hooks and CI leave the files as they are.
uv run --project "$repo_root" ruff check --fix --quiet "$target" || true
uv run --project "$repo_root" ruff format --quiet "$target"
