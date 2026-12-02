"""Tests for scripts/leak_check.py at the CLI seam."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
LEAK_CHECK = REPO_ROOT / "scripts" / "leak_check.py"


def init_git_repo(tmp_path: Path) -> Path:
    """Create a minimal git repository with data/contacts.yaml and allowlists."""
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    subprocess.run(["git", "config", "user.email", "test@invalid"], cwd=tmp_path, check=True)
    subprocess.run(["git", "config", "user.name", "Test"], cwd=tmp_path, check=True)
    (tmp_path / "data").mkdir(parents=True, exist_ok=True)
    (tmp_path / "data" / "contacts.yaml").write_text("contacts: []\n", encoding="utf-8")
    (tmp_path / "scripts").mkdir(parents=True, exist_ok=True)
    (tmp_path / "scripts" / "asset-allowlist.txt").write_text("", encoding="utf-8")
    (tmp_path / "scripts" / "email-allowlist.txt").write_text("", encoding="utf-8")
    return tmp_path


def run_leak_check(cwd: Path, *args: str) -> subprocess.CompletedProcess[str]:
    """Run scripts/leak_check.py as a standalone stdlib CLI."""
    return subprocess.run(
        [sys.executable, str(LEAK_CHECK), *args],
        cwd=cwd,
        capture_output=True,
        text=True,
        check=False,
    )


def test_repo_scope_passes_on_clean_tracked_files(tmp_path: Path) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "README.md").write_text("# Clean Catalogue\n", encoding="utf-8")
    subprocess.run(["git", "add", "."], cwd=repo, check=True)

    result = run_leak_check(repo, "--scope", "repo")
    assert result.returncode == 0, result.stdout + result.stderr


def test_repo_scope_rejects_binaries_local_and_private_paths(tmp_path: Path) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "binaries").mkdir()
    (repo / "binaries" / "secret.txt").write_text("do not publish\n", encoding="utf-8")
    (repo / ".local").mkdir()
    (repo / ".local" / "notes.txt").write_text("private\n", encoding="utf-8")
    (repo / "contacts.private.yaml").write_text("contacts: []\n", encoding="utf-8")
    subprocess.run(["git", "add", "-f", "."], cwd=repo, check=True)

    result = run_leak_check(repo, "--scope", "repo")
    assert result.returncode != 0
    output = result.stdout + result.stderr
    assert "binaries/secret.txt" in output
    assert ".local/notes.txt" in output
    assert "contacts.private.yaml" in output


def test_repo_scope_rejects_forbidden_extensions_and_oversized_files(tmp_path: Path) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "seq.PvUserBinMethod").write_bytes(b"binary")
    (repo / "scan.nii.gz").write_bytes(b"nifti")
    (repo / "large.bin").write_bytes(b"a" * (1024 * 1024 + 10))
    (repo / "site" / "public").mkdir(parents=True)
    (repo / "site" / "public" / "allowed-large.png").write_bytes(b"p" * (1024 * 1024 + 10))
    (repo / "scripts" / "asset-allowlist.txt").write_text(
        "site/public/allowed-large.png\n", encoding="utf-8"
    )
    subprocess.run(["git", "add", "-f", "."], cwd=repo, check=True)

    result = run_leak_check(repo, "--scope", "repo")
    assert result.returncode != 0
    output = result.stdout + result.stderr
    assert "seq.PvUserBinMethod" in output
    assert "scan.nii.gz" in output
    assert "large.bin" in output
    assert "site/public/allowed-large.png" not in output


def test_repo_scope_enforces_approved_contacts_and_email_allowlist(tmp_path: Path) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "data" / "contacts.yaml").write_text(
        "\n".join(
            [
                "contacts:",
                "  - contact_id: ok-author",
                "    name: Approved Author",
                "    contact_consent: approved",
                "    consent_date: '2026-12-01'",
                "    email: fixture-approved@example.org",
                "  - contact_id: pending-author",
                "    name: Pending Author",
                "    contact_consent: pending",
                "    email: fixture-pending@example.org",
            ]
        )
        + "\n",
        encoding="utf-8",
    )
    (repo / "scripts" / "email-allowlist.txt").write_text(
        "fixture-tool@example.org\n", encoding="utf-8"
    )
    (repo / "docs").mkdir()
    (repo / "docs" / "notes.md").write_text(
        "Approved: fixture-approved@example.org\n"
        "Tooling: fixture-tool@example.org\n"
        "Leaked: fixture-leaked@example.org\n",
        encoding="utf-8",
    )
    subprocess.run(["git", "add", "."], cwd=repo, check=True)

    result = run_leak_check(repo, "--scope", "repo")
    assert result.returncode != 0
    output = result.stdout + result.stderr
    assert "fixture-approved@example.org" not in output
    assert "fixture-tool@example.org" not in output
    assert "fixture-pending@example.org" in output
    assert "fixture-leaked@example.org" in output


def test_published_scope_ignores_email_allowlist_and_blocks_private_paths(tmp_path: Path) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "data" / "contacts.yaml").write_text(
        "\n".join(
            [
                "contacts:",
                "  - contact_id: ok-author",
                "    name: Approved Author",
                "    contact_consent: approved",
                "    consent_date: '2026-12-01'",
                "    email: fixture-approved@example.org",
            ]
        )
        + "\n",
        encoding="utf-8",
    )
    (repo / "scripts" / "email-allowlist.txt").write_text(
        "fixture-tool@example.org\n", encoding="utf-8"
    )
    dist = repo / "site" / "dist"
    dist.mkdir(parents=True)
    (dist / "clean.html").write_text(
        "<p>Contact fixture-approved@example.org</p>\n", encoding="utf-8"
    )

    clean_result = run_leak_check(repo, "--scope", "published")
    assert clean_result.returncode == 0, clean_result.stdout + clean_result.stderr

    (dist / "leak.html").write_text(
        "<p>fixture-tool@example.org</p>\n"
        "<p>fixture-leaked&#64;example.org</p>\n"
        "<p>binaries/foo</p>\n"
        "<p>.local/contacts.private.yaml</p>\n"
        "<p>/home/alice/repo</p>\n"
        "<p>/Users/bob/repo</p>\n"
        "<p>file:///etc/hosts</p>\n",
        encoding="utf-8",
    )

    dirty_result = run_leak_check(repo, "--scope", "published", "site/dist")
    assert dirty_result.returncode != 0
    output = dirty_result.stdout + dirty_result.stderr
    assert "fixture-tool@example.org" in output
    assert "fixture-leaked@example.org" in output
    assert "binaries/" in output
    assert ".local/" in output
    assert "*.private.*" in output
    assert "/home/" in output
    assert "/Users/" in output
    assert "file://" in output


def test_approved_email_survives_nested_lists_and_built_public_assets_honor_allowlist(
    tmp_path: Path,
) -> None:
    repo = init_git_repo(tmp_path)
    (repo / "data" / "contacts.yaml").write_text(
        "\n".join(
            [
                "contacts:",
                "  - contact_id: nested-ok",
                "    name: Nested Author",
                "    contact_consent: approved",
                "    public_urls:",
                "      - https://example.org/profile",
                "    email: fixture-approved@example.org",
            ]
        )
        + "\n",
        encoding="utf-8",
    )
    (repo / "scripts" / "asset-allowlist.txt").write_text(
        "site/public/large-hero.png\n", encoding="utf-8"
    )
    dist = repo / "site" / "dist"
    dist.mkdir(parents=True)
    (dist / "large-hero.png").write_bytes(b"\x00" * (1024 * 1024 + 10))
    (dist / "index.html").write_text("<p>fixture-approved@example.org</p>\n", encoding="utf-8")

    result = run_leak_check(repo, "--scope", "published", "site/dist")
    assert result.returncode == 0, result.stdout + result.stderr
