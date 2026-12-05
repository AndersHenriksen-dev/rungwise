"""Tests for publishing: only changed packs get a new version, and the manifest lists every pack."""

from __future__ import annotations

import io
import urllib.error
import urllib.request

import pytest

from app.lib.content import publish
from app.lib.content.load import Content, load_content
from app.lib.content.publish import Manifest, ManifestEntry, build_manifest, plan_packs
from app.lib.shared.settings import REPO_ROOT

BASE = "https://example.supabase.co/storage/v1/object/public/content-packs/"


def _content() -> Content:
    return load_content(REPO_ROOT / "content")


def test_an_empty_bucket_gets_version_one_of_every_area() -> None:
    content = _content()
    files = plan_packs(content, Manifest(packs=[]))
    assert [f.area for f in files] == [area.id for area in content.areas]
    assert all(f.version == 1 and f.changed for f in files)


def test_unchanged_packs_keep_their_version_and_a_changed_one_moves_up() -> None:
    content = _content()
    first = plan_packs(content, Manifest(packs=[]))
    published = build_manifest(first, BASE)
    stale = published.packs[0].model_copy(update={"sha256": "0" * 64})
    files = plan_packs(content, Manifest(packs=[stale, *published.packs[1:]]))
    assert files[0].changed and files[0].version == 2
    assert not any(f.changed for f in files[1:])
    assert [f.version for f in files[1:]] == [1] * (len(files) - 1)


def test_the_manifest_points_at_each_pack_file() -> None:
    files = plan_packs(_content(), Manifest(packs=[]))
    entry = build_manifest(files, BASE).packs[0]
    assert entry == ManifestEntry(area=files[0].area, version=1, url=BASE + files[0].name, sha256=files[0].sha256)


def _answer(code: int, body: str) -> object:
    def urlopen(request: urllib.request.Request, timeout: int) -> None:
        raise urllib.error.HTTPError(request.full_url, code, "error", {}, io.BytesIO(body.encode()))  # type: ignore[arg-type]

    return urlopen


@pytest.mark.parametrize(("code", "body"), [(404, ""), (400, '{"statusCode":"404","error":"not_found"}')])
def test_a_missing_manifest_means_nothing_is_published(monkeypatch: pytest.MonkeyPatch, code: int, body: str) -> None:
    monkeypatch.setattr(urllib.request, "urlopen", _answer(code, body))
    assert publish._fetch_manifest("https://example.supabase.co", "key").packs == []


def test_any_other_manifest_error_stops_the_run(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(urllib.request, "urlopen", _answer(400, '{"error":"Bucket not found"}'))
    with pytest.raises(RuntimeError, match="Bucket not found"):
        publish._fetch_manifest("https://example.supabase.co", "key")


def test_a_one_line_key_loses_its_bom_and_crlf() -> None:
    assert publish.secret_key("﻿sb_secret_abc\r\n") == "sb_secret_abc"


def test_the_secret_key_is_picked_from_every_key_the_cli_lists() -> None:
    raw = '[\n  {"api_key": "sb_publishable_x"},\n  {"api_key": "sb_secret_y-1"}\n]'
    assert publish.secret_key(raw) == "sb_secret_y-1"


def test_several_lines_without_one_secret_key_stop_without_showing_the_value() -> None:
    with pytest.raises(ValueError, match="holds 0 sb_secret_ keys") as error:
        publish.secret_key("eyJanon\neyJservice")
    assert "eyJ" not in str(error.value)


def test_a_one_line_list_of_keys_still_yields_the_secret_key() -> None:
    assert publish.secret_key('[{"api_key":"sb_publishable_x"},{"api_key":"sb_secret_z"}]') == "sb_secret_z"


def test_a_legacy_service_role_key_is_used_as_it_is() -> None:
    assert publish.secret_key("eyJhbGciOi.payload.sig\n") == "eyJhbGciOi.payload.sig"


def test_a_secret_key_goes_on_the_apikey_header_only() -> None:
    assert publish.auth_headers("sb_secret_x") == {"apikey": "sb_secret_x"}


def test_a_legacy_service_role_key_also_goes_on_authorization() -> None:
    assert publish.auth_headers("eyJ.a.b") == {"Authorization": "Bearer eyJ.a.b", "apikey": "eyJ.a.b"}
