#!/usr/bin/env python3
"""Zero-dependency leak prevention gate for repository and published outputs.

Enforces docs/SPEC.md Section 7.3 across two scopes:
- --scope repo: checks git-tracked and staged paths, forbidden extensions, size limits,
  and unapproved email addresses (honoring scripts/email-allowlist.txt).
- --scope published: checks data/ and built site output for forbidden extensions, size
  limits, unapproved email addresses (without email-allowlist.txt), and private path leaks.
"""

from __future__ import annotations

import argparse
import html
import re
import subprocess
import sys
from pathlib import Path

MAX_FILE_BYTES = 1024 * 1024

FORBIDDEN_EXTENSIONS = (
    ".pvuserbinmethod",
    ".pvusersrcmethod",
    ".pvprotocols",
    ".parx",
    ".ppg",
    ".nii.gz",
    ".tar",
    ".tgz",
    ".gz",
    ".zip",
    ".7z",
    ".rar",
    ".bz2",
    ".xz",
    ".so",
    ".dll",
    ".exe",
    ".a",
    ".o",
    ".fid",
    ".2dseq",
    ".nii",
)

FORBIDDEN_REPO_PREFIXES = ("binaries/", ".local/")

EMAIL_PATTERN = re.compile(
    r"(?<![A-Za-z0-9._%+-])([A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})(?![A-Za-z0-9._%+-])"
)

ASSET_OR_CODE_TLDS = frozenset(
    {
        "png",
        "jpg",
        "jpeg",
        "gif",
        "svg",
        "webp",
        "ico",
        "css",
        "js",
        "mjs",
        "cjs",
        "ts",
        "tsx",
        "json",
        "map",
        "yaml",
        "yml",
        "md",
        "html",
    }
)

PRIVATE_STRING_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("binaries/", re.compile(r"binaries/")),
    (".local/", re.compile(r"(?<![A-Za-z0-9_])\.local/")),
    ("*.private.*", re.compile(r"(?<![A-Za-z0-9_])[A-Za-z0-9_.-]+\.private\.[A-Za-z0-9_.-]+")),
    ("/home/", re.compile(r"/home/")),
    ("/Users/", re.compile(r"/Users/")),
    ("file://", re.compile(r"file://", re.IGNORECASE)),
)


def load_allowlist(path: Path) -> set[str]:
    """Read newline-delimited allowlist entries, ignoring blanks and # comments."""
    if not path.is_file():
        return set()
    entries: set[str] = set()
    for raw_line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        entries.add(line)
    return entries


def has_forbidden_extension(rel_path: str) -> str | None:
    """Return the matched forbidden extension (lowercase) if rel_path is forbidden."""
    lower = rel_path.lower()
    for ext in FORBIDDEN_EXTENSIONS:
        if lower.endswith(ext):
            return ext
    return None


def load_approved_emails(contacts_path: Path) -> set[str]:
    """Parse approved contact emails from data/contacts.yaml using stdlib only."""
    if not contacts_path.is_file():
        return set()
    approved: set[str] = set()
    consent: str | None = None
    email: str | None = None

    def flush() -> None:
        if consent == "approved" and email:
            approved.add(email.lower())

    for raw_line in contacts_path.read_text(encoding="utf-8", errors="replace").splitlines():
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        if stripped.startswith("- "):
            flush()
            consent = None
            email = None
            stripped = stripped[2:].strip()
        if ":" not in stripped:
            continue
        key, value = stripped.split(":", 1)
        key = key.strip()
        value = value.strip()
        if " #" in value:
            value = value.split(" #", 1)[0].strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        if key == "contact_consent":
            consent = value.lower()
        elif key == "email":
            email = value.strip()
    flush()
    return approved


def extract_emails(text: str, *, unescape_html: bool = False) -> set[str]:
    """Extract likely email addresses from text."""
    candidate_text = html.unescape(text) if unescape_html else text
    found: set[str] = set()
    for match in EMAIL_PATTERN.findall(candidate_text):
        tld = match.rsplit(".", 1)[-1].lower()
        if tld in ASSET_OR_CODE_TLDS:
            continue
        found.add(match.lower())
    return found


def list_repo_index_files(repo_root: Path) -> list[str]:
    """Return tracked and staged file paths from the git index."""
    proc = subprocess.run(
        ["git", "ls-files", "-z"],
        cwd=repo_root,
        capture_output=True,
        check=True,
    )
    raw = proc.stdout.decode("utf-8", errors="replace")
    return [item for item in raw.split("\0") if item]


def read_repo_blob(repo_root: Path, rel_path: str) -> bytes:
    """Read file bytes from git index when staged, falling back to working tree."""
    proc = subprocess.run(
        ["git", "show", f":{rel_path}"],
        cwd=repo_root,
        capture_output=True,
        check=False,
    )
    if proc.returncode == 0:
        return proc.stdout
    full_path = repo_root / rel_path
    if full_path.is_file():
        return full_path.read_bytes()
    return b""


PRIVATE_FILENAME_PATTERN = re.compile(r"(^|/)[A-Za-z0-9_.-]+\.private\.[A-Za-z0-9_.-]+$")


def check_repo_scope(repo_root: Path) -> list[str]:
    """Audit tracked and staged repository files."""
    violations: list[str] = []
    asset_allowlist = load_allowlist(repo_root / "scripts" / "asset-allowlist.txt")
    email_allowlist = {
        e.lower() for e in load_allowlist(repo_root / "scripts" / "email-allowlist.txt")
    }
    approved_emails = load_approved_emails(repo_root / "data" / "contacts.yaml")
    permitted_emails = approved_emails | email_allowlist

    for rel_path in list_repo_index_files(repo_root):
        normalized = rel_path.replace("\\", "/")
        for prefix in FORBIDDEN_REPO_PREFIXES:
            if normalized.startswith(prefix):
                violations.append(f"[forbidden-path] {normalized}: tracked under {prefix}")
        if PRIVATE_FILENAME_PATTERN.search(normalized):
            violations.append(f"[forbidden-path] {normalized}: matches *.private.*")
        ext = has_forbidden_extension(normalized)
        if ext is not None:
            violations.append(f"[forbidden-extension] {normalized}: forbidden extension {ext}")

        blob = read_repo_blob(repo_root, rel_path)
        if len(blob) > MAX_FILE_BYTES and normalized not in asset_allowlist:
            violations.append(
                f"[oversized-file] {normalized}: {len(blob)} bytes exceeds {MAX_FILE_BYTES} bytes"
            )

        if b"\x00" not in blob:
            text = blob.decode("utf-8", errors="replace")
            for found_email in sorted(extract_emails(text)):
                if found_email not in permitted_emails:
                    violations.append(
                        f"[unapproved-email] {normalized}: unapproved email address {found_email}"
                    )

    return violations


def check_published_scope(repo_root: Path, targets: list[Path]) -> list[str]:
    """Audit published directories (data/ and built site output)."""
    violations: list[str] = []
    asset_allowlist = load_allowlist(repo_root / "scripts" / "asset-allowlist.txt")
    approved_emails = load_approved_emails(repo_root / "data" / "contacts.yaml")

    for target in targets:
        if not target.exists():
            violations.append(f"[missing-target] {target}: target path does not exist")
            continue
        files = (
            [target] if target.is_file() else sorted(p for p in target.rglob("*") if p.is_file())
        )
        for file_path in files:
            try:
                rel_display = file_path.resolve().relative_to(repo_root.resolve()).as_posix()
            except ValueError:
                rel_display = file_path.as_posix()

            ext = has_forbidden_extension(rel_display)
            if ext is not None:
                violations.append(f"[forbidden-extension] {rel_display}: forbidden extension {ext}")

            blob = file_path.read_bytes()
            if len(blob) > MAX_FILE_BYTES and rel_display not in asset_allowlist:
                violations.append(
                    f"[oversized-file] {rel_display}: {len(blob)} bytes exceeds "
                    f"{MAX_FILE_BYTES} bytes"
                )

            if b"\x00" not in blob:
                text = blob.decode("utf-8", errors="replace")
                for found_email in sorted(extract_emails(text, unescape_html=True)):
                    if found_email not in approved_emails:
                        violations.append(
                            f"[unapproved-email] {rel_display}: unapproved email address "
                            f"{found_email}"
                        )
                for label, pattern in PRIVATE_STRING_PATTERNS:
                    if pattern.search(text):
                        violations.append(
                            f"[private-path-string] {rel_display}: contains forbidden pattern "
                            f"{label}"
                        )

    return violations


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Two-scope leak prevention check.")
    parser.add_argument(
        "--scope",
        required=True,
        choices=("repo", "published"),
        help="Check tracked git repository ('repo') or published outputs ('published').",
    )
    parser.add_argument(
        "--repo-root",
        type=Path,
        default=Path.cwd(),
        help="Repository root path (defaults to current working directory).",
    )
    parser.add_argument(
        "targets",
        nargs="*",
        type=Path,
        help="Optional paths for --scope published (defaults to data/ and site/dist/).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    repo_root = args.repo_root.resolve()
    if args.scope == "repo":
        violations = check_repo_scope(repo_root)
    else:
        targets = (
            [t if t.is_absolute() else (repo_root / t) for t in args.targets]
            if args.targets
            else [repo_root / "data", repo_root / "site" / "dist"]
        )
        violations = check_published_scope(repo_root, targets)

    if violations:
        for item in violations:
            print(item, file=sys.stderr)
        print(
            f"leak_check ({args.scope}): FAILED with {len(violations)} violation(s).",
            file=sys.stderr,
        )
        return 1

    print(f"leak_check ({args.scope}): OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
