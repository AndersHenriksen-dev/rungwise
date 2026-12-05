"""Publish every area's pack and the manifest to the public content bucket in Supabase Storage.

Run it with `uv run content-publish`. It needs `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (a secret or service role key,
since only that role may write to the bucket). An area is uploaded only when its pack changed since the published one,
and then with the version raised by one, because the app replaces a pack only when the version goes up. The manifest
is uploaded last, so the app never sees an entry for a pack that is not there yet.
"""

from __future__ import annotations

import hashlib
import os
import re
import sys
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import date

from app.lib.content.check import CONFIG as CHECK_CONFIG
from app.lib.content.check import check_content
from app.lib.content.load import Content, load_content
from app.lib.content.pack import build_pack, pack_json
from app.lib.shared.settings import REPO_ROOT, Strict, config_for


class PublishConfig(Strict):
    """The bucket packs go to, and how long a CDN may cache them."""

    bucket: str
    cache_seconds: int
    timeout_seconds: int


CONFIG = config_for(__name__, PublishConfig)


class ManifestEntry(Strict):
    """One published pack, as the manifest lists it."""

    area: str
    version: int
    url: str
    sha256: str


class Manifest(Strict):
    """The list of published packs the app reads to decide what to download."""

    packs: list[ManifestEntry]


@dataclass(frozen=True, slots=True)
class PackFile:
    """A pack ready for the bucket: its manifest fields, its text, and whether it differs from the published one."""

    area: str
    version: int
    text: str
    sha256: str
    changed: bool

    @property
    def name(self) -> str:
        """The file name in the bucket."""
        return f"{self.area}-v{self.version}.json"


def sha256_hex(text: str) -> str:
    """The hex SHA-256 of the UTF-8 text, as the app checks it after download."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def plan_packs(content: Content, published: Manifest) -> list[PackFile]:
    """Each area's pack: the published version when nothing changed, otherwise the next version."""
    by_area = {entry.area: entry for entry in published.packs}
    files = []
    for area in content.areas:
        current = by_area.get(area.id)
        if current is not None:
            text = pack_json(build_pack(content, area.id, current.version))
            if sha256_hex(text) == current.sha256:
                files.append(PackFile(area.id, current.version, text, current.sha256, changed=False))
                continue
        version = current.version + 1 if current is not None else 1
        text = pack_json(build_pack(content, area.id, version))
        files.append(PackFile(area.id, version, text, sha256_hex(text), changed=True))
    return files


def build_manifest(files: list[PackFile], public_base: str) -> Manifest:
    """The manifest that lists every pack by its public URL."""
    return Manifest(
        packs=[ManifestEntry(area=f.area, version=f.version, url=public_base + f.name, sha256=f.sha256) for f in files]
    )


def auth_headers(key: str) -> dict[str, str]:
    """The headers that authenticate a Storage request with the key.

    A `sb_secret_` key is not a JWT, and Storage rejects it on `Authorization: Bearer` ("Invalid Compact JWS"), so it
    goes on `apikey` alone and the API gateway swaps it for a service role token. A legacy service role JWT goes on
    both.
    """
    return {"apikey": key} if key.startswith("sb_") else {"Authorization": f"Bearer {key}", "apikey": key}


def _fetch_manifest(supabase_url: str, key: str) -> Manifest:
    # The authenticated endpoint, not the public URL: the CDN may serve a public copy up to a minute old, and planning
    # against it would reuse a version number with new bytes.
    request = urllib.request.Request(
        f"{supabase_url}/storage/v1/object/{CONFIG.bucket}/manifest.json",
        headers=auth_headers(key),
    )
    try:
        with urllib.request.urlopen(request, timeout=CONFIG.timeout_seconds) as response:
            return Manifest.model_validate_json(response.read())
    except urllib.error.HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        # Storage answers a missing object with 404, or with 400 and "not_found" in the body. Any other error must
        # stop the run, or every area would be planned again at version 1.
        if error.code == 404 or (error.code == 400 and "not_found" in body):
            return Manifest(packs=[])
        raise RuntimeError(f"reading manifest.json failed: {error.code} {body}") from error


def _upload(supabase_url: str, key: str, name: str, text: str, cache_control: str) -> None:
    request = urllib.request.Request(
        f"{supabase_url}/storage/v1/object/{CONFIG.bucket}/{name}",
        data=text.encode("utf-8"),
        method="POST",
        headers={
            **auth_headers(key),
            "Content-Type": "application/json",
            "Cache-Control": cache_control,
            "x-upsert": "true",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=CONFIG.timeout_seconds):
            pass
    except urllib.error.HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"uploading {name} failed: {error.code} {body}") from error


def secret_key(raw: str) -> str:
    """The one secret key in the `SUPABASE_SECRET_KEY` value, which may hold every key the CLI lists.

    Args:
        raw: The environment value as set, possibly piped from a Windows shell with a byte order mark and CRLF.

    Returns:
        The single `sb_secret_` key inside the value, or the value itself when it is one line with none (a legacy
        service role key).

    Raises:
        ValueError: When the value holds several secret keys, or several lines and none. The message never contains
            the value.
    """
    key = raw.strip().lstrip("\ufeff").strip()
    found: set[str] = set(re.findall(r"sb_secret_[A-Za-z0-9_-]+", key))
    if len(found) == 1:
        return found.pop()
    if found or "\n" in key or "\r" in key:
        raise ValueError(f"SUPABASE_SECRET_KEY holds {len(found)} sb_secret_ keys; set it to the one secret key")
    return key


def main() -> int:
    """Check the content, then upload the changed packs and, when any changed, the manifest."""
    supabase_url = os.environ["SUPABASE_URL"].rstrip("/")
    key = secret_key(os.environ["SUPABASE_SECRET_KEY"])
    content = load_content(REPO_ROOT / CHECK_CONFIG.content_dir)
    problems = check_content(content, date.today())
    if problems:
        print(f"not publishing: {len(problems)} problems; run uv run content-check")
        return 1
    public_base = f"{supabase_url}/storage/v1/object/public/{CONFIG.bucket}/"
    files = plan_packs(content, _fetch_manifest(supabase_url, key))
    changed = [f for f in files if f.changed]
    for f in changed:
        _upload(supabase_url, key, f.name, f.text, f"max-age={CONFIG.cache_seconds}")
        print(f"uploaded {f.name}")
    if changed:
        manifest = build_manifest(files, public_base).model_dump_json(indent=2) + "\n"
        _upload(supabase_url, key, "manifest.json", manifest, "no-cache")
    print(f"{len(changed)} of {len(files)} packs changed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
