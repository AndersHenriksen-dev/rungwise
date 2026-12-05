"""Tests for the web demo's packs: every pack listed, stale files removed, and the live manifest read safely."""

from __future__ import annotations

import io
import urllib.error
import urllib.request
from pathlib import Path

import pytest

from app.lib.content.load import load_content
from app.lib.content.publish import Manifest, plan_packs, sha256_hex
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
