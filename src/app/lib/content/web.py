"""Write every area's pack and the manifest into the web demo, so the demo serves the full content itself.

Run it with `uv run content-web` before `expo export --platform web`. `uv run content-web --fresh` numbers every pack 1
without reading the live manifest, for a build that only a fresh browser opens, such as the automated web walk
(`qa/`). The web demo never talks to Supabase, so the
packs ship as static files next to the app. Versions follow the same rule as `content-publish`, planned against the
manifest the live demo serves, so a browser that installed a pack before replaces it only when its content changed.
"""

from __future__ import annotations

import sys
import time
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

from pydantic import ValidationError

from app.lib.content.check import CONFIG as CHECK_CONFIG
from app.lib.content.check import check_content
from app.lib.content.load import load_content
from app.lib.content.publish import Manifest, PackFile, build_manifest, plan_packs
from app.lib.shared.settings import REPO_ROOT, Strict, config_for


class WebConfig(Strict):
    """Where the packs are written, and the public URL the live demo serves them from."""

    out_dir: str
    public_base: str
    user_agent: str
    timeout_seconds: int


CONFIG = config_for(__name__, WebConfig)


def fetch_live_manifest(url: str, timeout_seconds: int) -> Manifest:
    """The manifest the live demo serves, or an empty one before the first deploy.

    Raises:
        RuntimeError: On a network error, an answer other than 200 or 404, or a body that is not a manifest. Planning
            against an empty manifest then would restart every area at version 1, and browsers holding a higher
            version would never update.
    """
    # A cached copy could be one deploy old, and planning against it would reuse a version number with new bytes.
    # Expo's host refuses urllib's default "Python-urllib" user agent with 403, so the request names itself.
    headers = {"Cache-Control": "no-cache", "User-Agent": CONFIG.user_agent}
    request = urllib.request.Request(f"{url}?t={time.time_ns()}", headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=timeout_seconds) as response:
            return Manifest.model_validate_json(response.read())
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return Manifest(packs=[])
        raise RuntimeError(f"reading {url} failed: {error.code}") from error
    except (urllib.error.URLError, TimeoutError, ValidationError) as error:
        raise RuntimeError(f"reading {url} failed: {error}") from error


def write_web_content(files: list[PackFile], out_dir: Path, public_base: str) -> None:
    """Write each pack, and a manifest that lists each one under `public_base`, the folder's URL once deployed."""
    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("*.json"):
        old.unlink()
    for f in files:
        (out_dir / f.name).write_text(f.text, encoding="utf-8")
    manifest = build_manifest(files, public_base).model_dump_json(indent=2) + "\n"
    (out_dir / "manifest.json").write_text(manifest, encoding="utf-8")


def main() -> int:
    """Check the content, then write the packs and the manifest for the web demo."""
    content = load_content(REPO_ROOT / CHECK_CONFIG.content_dir)
    problems = check_content(content, date.today())
    if problems:
        print(f"not exporting: {len(problems)} problems; run uv run content-check")
        return 1
    fresh = sys.argv[1:] == ["--fresh"]
    if sys.argv[1:] and not fresh:
        print("usage: content-web [--fresh]")
        return 2
    live = (
        Manifest(packs=[])
        if fresh
        else fetch_live_manifest(CONFIG.public_base + "manifest.json", CONFIG.timeout_seconds)
    )
    files = plan_packs(content, live)
    write_web_content(files, REPO_ROOT / CONFIG.out_dir, CONFIG.public_base)
    changed = sum(f.changed for f in files)
    print(f"wrote {len(files)} packs for the web demo, {changed} with a new version")
    return 0


if __name__ == "__main__":
    sys.exit(main())
