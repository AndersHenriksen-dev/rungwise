"""Tests for publishing: only changed packs get a new version, and the manifest lists every pack."""

from __future__ import annotations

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
