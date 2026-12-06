"""Tests for the web demo's packs: every pack listed, stale files removed, and the live manifest read safely."""

from __future__ import annotations

import io
import sys
import urllib.error
import urllib.request
from pathlib import Path

import pytest

from app.lib.content import web
from app.lib.content.load import load_content
from app.lib.content.publish import Manifest, PackFile, plan_packs, sha256_hex
from app.lib.content.web import fetch_live_manifest, write_web_content
from app.lib.shared.settings import REPO_ROOT


def test_writes_every_pack_and_a_manifest_that_lists_it(tmp_path: Path) -> None:
    (tmp_path / "old-area-v1.json").write_text("{}", encoding="utf-8")
    files = plan_packs(load_content(REPO_ROOT / "content"), Manifest(packs=[]))
    write_web_content(files, tmp_path, "https://demo.test/content/")
    manifest = Manifest.model_validate_json((tmp_path / "manifest.json").read_text(encoding="utf-8"))
    assert [entry.url for entry in manifest.packs] == [f"https://demo.test/content/{f.name}" for f in files]
    for f in files:
        assert sha256_hex((tmp_path / f.name).read_text(encoding="utf-8")) == f.sha256
    assert not (tmp_path / "old-area-v1.json").exists()


def _raise(code: int) -> None:
    raise urllib.error.HTTPError("https://demo.test/content/manifest.json", code, "error", {}, io.BytesIO())  # type: ignore[arg-type]


def test_a_missing_live_manifest_means_the_first_deploy(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(urllib.request, "urlopen", lambda *_args, **_kwargs: _raise(404))
    assert fetch_live_manifest("https://demo.test/content/manifest.json", 5) == Manifest(packs=[])


def test_any_other_error_stops_the_export(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(urllib.request, "urlopen", lambda *_args, **_kwargs: _raise(500))
    with pytest.raises(RuntimeError, match="500"):
        fetch_live_manifest("https://demo.test/content/manifest.json", 5)


def test_a_body_that_is_not_a_manifest_stops_the_export(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(urllib.request, "urlopen", lambda *_args, **_kwargs: io.BytesIO(b"<html>not found</html>"))
    with pytest.raises(RuntimeError, match="reading"):
        fetch_live_manifest("https://demo.test/content/manifest.json", 5)


def test_fresh_numbers_every_pack_one_without_reading_the_live_manifest(monkeypatch: pytest.MonkeyPatch) -> None:
    def no_network(url: str, timeout_seconds: int) -> Manifest:
        raise AssertionError("read the live manifest")

    written: list[PackFile] = []
    monkeypatch.setattr(web, "fetch_live_manifest", no_network)
    monkeypatch.setattr(web, "write_web_content", lambda files, out_dir, base: written.extend(files))
    monkeypatch.setattr(sys, "argv", ["content-web", "--fresh"])
    assert web.main() == 0
    assert written and all(f.version == 1 for f in written)


def test_the_request_names_itself_and_skips_caches(monkeypatch: pytest.MonkeyPatch) -> None:
    seen: list[urllib.request.Request] = []

    def fake_urlopen(request: urllib.request.Request, **_kwargs: object) -> io.BytesIO:
        seen.append(request)
        return io.BytesIO(b'{"packs": []}')

    monkeypatch.setattr(urllib.request, "urlopen", fake_urlopen)
    fetch_live_manifest("https://demo.test/content/manifest.json", 5)
    assert not seen[0].get_header("User-agent", "").startswith("Python-urllib")
    assert seen[0].get_header("Cache-control") == "no-cache"
