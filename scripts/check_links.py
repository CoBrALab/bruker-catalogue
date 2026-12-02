#!/usr/bin/env python3
"""Protocol-aware link, GitHub repository, and DOI health checker.

Implements docs/SPEC.md Section 8.3:
- Checks Distributions, Research Group URLs, public Contact URLs, and references.bib DOIs.
- Honors distributions[].reachability (public, network_restricted_403, login_gated).
- Reports GitHub 404s, archived repos, renames/redirects, and updates since last_verified.
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import sys
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Protocol
from urllib.parse import quote, urlparse

import httpx
import yaml

if __package__ in (None, ""):
    _repo_root = str(Path(__file__).resolve().parent.parent)
    if _repo_root not in sys.path:
        sys.path.insert(0, _repo_root)

from scripts.refresh_publications import parse_bibtex_entries  # noqa: E402

GITHUB_REPO_RE = re.compile(r"^https?://github\.com/([^/]+)/([^/?#]+?)(?:\.git)?/?$", re.I)
GITHUB_USER_RE = re.compile(r"^https?://github\.com/([^/?#]+)/?$", re.I)


@dataclass(frozen=True)
class GitHubRepoResult:
    status_code: int
    full_name: str | None = None
    archived: bool = False
    pushed_at: str | None = None
    error: str | None = None


@dataclass(frozen=True)
class DoiCheckResult:
    ok: bool
    status_code: int | None = None
    error: str | None = None


@dataclass(frozen=True)
class HttpCheckResult:
    status_code: int | None = None
    final_url: str | None = None
    error: str | None = None


@dataclass(frozen=True)
class LinkFinding:
    severity: str  # "failure" | "warning" | "info"
    kind: str
    source: str
    url: str
    message: str


@dataclass(frozen=True)
class LinkCheckReport:
    checked_at: str
    total_checked: int
    skipped_login_gated: int
    findings: list[LinkFinding]

    @property
    def failures(self) -> list[LinkFinding]:
        return [f for f in self.findings if f.severity == "failure"]

    @property
    def warnings(self) -> list[LinkFinding]:
        return [f for f in self.findings if f.severity == "warning"]

    @property
    def should_alert(self) -> bool:
        return bool(self.failures or self.warnings)

    def to_markdown(self) -> str:
        lines = [
            f"## Monthly Link Health Report ({self.checked_at})",
            "",
            f"- Checked targets: **{self.total_checked}**",
            f"- Skipped (`login_gated`): **{self.skipped_login_gated}**",
            f"- Confirmed failures: **{len(self.failures)}**",
            f"- Warnings (renames, archived repos, unexpected 403/429): **{len(self.warnings)}**",
            "",
        ]
        for title, sev in (
            ("### Confirmed Failures", "failure"),
            ("### Warnings & Upstream Lifecycle Changes", "warning"),
            ("### Informational Upstream Updates", "info"),
        ):
            items = [f for f in self.findings if f.severity == sev]
            if not items:
                continue
            lines.append(title)
            lines.append("")
            for item in items:
                lines.append(f"- `{item.source}` ({item.kind}): {item.url} — {item.message}")
            lines.append("")
        return "\n".join(lines).strip() + "\n"


class LinkCheckClient(Protocol):
    def check_github_repo(self, owner: str, repo: str) -> GitHubRepoResult: ...
    def check_doi(self, doi: str) -> DoiCheckResult: ...
    def check_http(self, url: str) -> HttpCheckResult: ...


class HttpLinkCheckClient:
    """Live protocol-aware client using httpx + GitHub REST API + Crossref/DOI handle API."""

    def __init__(self, timeout: float = 15.0, github_token: str | None = None) -> None:
        self._github_token = github_token or os.environ.get("GITHUB_TOKEN")
        self._http_cache: dict[str, HttpCheckResult] = {}
        self._github_cache: dict[tuple[str, str], GitHubRepoResult] = {}
        self._client = httpx.Client(
            timeout=timeout,
            follow_redirects=True,
            headers={
                "User-Agent": (
                    "BrukerCatalogueLinkChecker/1.0 (https://github.com/CoBrALab/bruker-catalogue)"
                )
            },
        )

    def close(self) -> None:
        self._client.close()

    def check_github_repo(self, owner: str, repo: str) -> GitHubRepoResult:
        cache_key = (owner.lower(), repo.lower())
        if cache_key in self._github_cache:
            return self._github_cache[cache_key]
        headers: dict[str, str] = {"Accept": "application/vnd.github+json"}
        if self._github_token:
            headers["Authorization"] = f"Bearer {self._github_token}"
        url = f"https://api.github.com/repos/{quote(owner)}/{quote(repo)}"
        try:
            resp = self._client.get(url, headers=headers)
            if resp.status_code == 200:
                payload = resp.json()
                result = GitHubRepoResult(
                    status_code=200,
                    full_name=payload.get("full_name"),
                    archived=bool(payload.get("archived", False)),
                    pushed_at=payload.get("pushed_at"),
                )
                self._github_cache[cache_key] = result
                return result
            result = GitHubRepoResult(status_code=resp.status_code)
            self._github_cache[cache_key] = result
            return result
        except httpx.HTTPError as exc:
            return GitHubRepoResult(status_code=0, error=str(exc))

    def check_doi(self, doi: str) -> DoiCheckResult:
        encoded = quote(doi, safe="")
        try:
            cr = self._client.get(f"https://api.crossref.org/works/{encoded}")
            if cr.status_code == 200:
                return DoiCheckResult(ok=True, status_code=200)
            handle = self._client.get(f"https://doi.org/api/handles/{encoded}")
            if handle.status_code == 200:
                data = handle.json()
                if data.get("responseCode") == 1:
                    return DoiCheckResult(ok=True, status_code=200)
            return DoiCheckResult(ok=False, status_code=cr.status_code)
        except (httpx.HTTPError, json.JSONDecodeError) as exc:
            return DoiCheckResult(ok=False, error=str(exc))

    def check_http(self, url: str) -> HttpCheckResult:
        if url in self._http_cache:
            return self._http_cache[url]
        gh_user = GITHUB_USER_RE.match(url.strip())
        if gh_user:
            owner = gh_user.group(1)
            headers: dict[str, str] = {"Accept": "application/vnd.github+json"}
            if self._github_token:
                headers["Authorization"] = f"Bearer {self._github_token}"
            try:
                resp = self._client.get(
                    f"https://api.github.com/users/{quote(owner)}", headers=headers
                )
                result = HttpCheckResult(status_code=resp.status_code, final_url=url)
                self._http_cache[url] = result
                return result
            except httpx.HTTPError as exc:
                return HttpCheckResult(status_code=None, error=str(exc))

        last_exc: Exception | None = None
        for attempt in range(2):
            try:
                resp = self._client.head(url)
                if resp.status_code in (403, 405, 501):
                    resp = self._client.get(url)
                if resp.status_code < 500 or attempt == 1:
                    result = HttpCheckResult(status_code=resp.status_code, final_url=str(resp.url))
                    self._http_cache[url] = result
                    return result
            except httpx.HTTPError as exc:
                last_exc = exc
            time.sleep(0.5)
        return HttpCheckResult(status_code=None, error=str(last_exc) if last_exc else "HTTP error")


def _extract_iso_date(value: Any) -> str | None:
    if isinstance(value, datetime.datetime):
        return value.date().isoformat()
    if isinstance(value, datetime.date):
        return value.isoformat()
    if isinstance(value, str) and len(value) >= 10:
        return value[:10]
    return None


def _check_single_url(
    *,
    source: str,
    url: str,
    reachability: str,
    dist_status: str,
    last_verified: str | None,
    client: LinkCheckClient,
    findings: list[LinkFinding],
) -> tuple[bool, bool]:
    """Return (checked, skipped_login_gated)."""
    if reachability == "login_gated":
        return (False, True)

    gh_match = GITHUB_REPO_RE.match(url.strip())
    if gh_match and reachability == "public":
        owner, repo = gh_match.group(1), gh_match.group(2)
        res = client.check_github_repo(owner, repo)
        if res.error:
            findings.append(LinkFinding("failure", "github_error", source, url, res.error))
        elif res.status_code in (404, 410):
            if dist_status != "unavailable":
                findings.append(
                    LinkFinding(
                        "failure",
                        "github_not_found",
                        source,
                        url,
                        f"GitHub API returned HTTP {res.status_code}",
                    )
                )
        elif res.status_code in (403, 429):
            findings.append(
                LinkFinding(
                    "warning",
                    "github_rate_limit",
                    source,
                    url,
                    f"GitHub API returned HTTP {res.status_code}",
                )
            )
        elif res.status_code != 200:
            findings.append(
                LinkFinding(
                    "warning",
                    "github_status",
                    source,
                    url,
                    f"GitHub API returned HTTP {res.status_code}",
                )
            )
        else:
            expected = f"{owner}/{repo}".lower()
            if res.full_name and res.full_name.lower() != expected:
                findings.append(
                    LinkFinding(
                        "warning",
                        "github_renamed",
                        source,
                        url,
                        f"Repository renamed/redirected to https://github.com/{res.full_name}",
                    )
                )
            if res.archived and dist_status != "archived":
                findings.append(
                    LinkFinding(
                        "warning",
                        "github_archived",
                        source,
                        url,
                        "Repository is archived upstream; update distributions[].status",
                    )
                )
            pushed_date = _extract_iso_date(res.pushed_at)
            if last_verified and pushed_date and pushed_date > last_verified:
                findings.append(
                    LinkFinding(
                        "info",
                        "github_updated",
                        source,
                        url,
                        f"Upstream pushed {pushed_date} (after last_verified {last_verified})",
                    )
                )
        return (True, False)

    http_res = client.check_http(url)
    if http_res.error or http_res.status_code is None:
        findings.append(
            LinkFinding(
                "failure",
                "http_error",
                source,
                url,
                http_res.error or "DNS/connection failure",
            )
        )
    elif http_res.status_code in (404, 410):
        if dist_status != "unavailable":
            findings.append(
                LinkFinding(
                    "failure",
                    "http_error",
                    source,
                    url,
                    f"HTTP {http_res.status_code}",
                )
            )
    elif reachability == "network_restricted_403" and http_res.status_code == 403:
        pass
    elif http_res.status_code in (403, 429):
        findings.append(
            LinkFinding(
                "warning",
                "http_warning",
                source,
                url,
                f"Unexpected HTTP {http_res.status_code}",
            )
        )
    elif http_res.status_code >= 500:
        findings.append(
            LinkFinding(
                "warning",
                "http_transient_5xx",
                source,
                url,
                f"HTTP {http_res.status_code} (transient/server response)",
            )
        )
    elif http_res.status_code >= 400:
        findings.append(
            LinkFinding(
                "failure",
                "http_error",
                source,
                url,
                f"HTTP {http_res.status_code}",
            )
        )
    elif http_res.final_url:
        orig_host = urlparse(url).netloc.lower()
        final_host = urlparse(http_res.final_url).netloc.lower()
        if orig_host != final_host and not final_host.endswith(f".{orig_host}"):
            findings.append(
                LinkFinding(
                    "info",
                    "http_redirect",
                    source,
                    url,
                    f"Redirected to {http_res.final_url}",
                )
            )
    return (True, False)


def run_link_checks(data_dir: Path, *, client: LinkCheckClient) -> LinkCheckReport:
    """Execute link checks across entries, groups, contacts, and references.bib."""
    findings: list[LinkFinding] = []
    total_checked = 0
    skipped_login = 0

    entries_dir = data_dir / "entries"
    for entry_path in sorted(entries_dir.glob("*.yaml")) if entries_dir.is_dir() else []:
        entry = yaml.safe_load(entry_path.read_text(encoding="utf-8"))
        if not isinstance(entry, dict):
            continue
        eid = str(entry.get("id", entry_path.stem))
        last_verified = _extract_iso_date(entry.get("last_verified"))
        for dist in entry.get("distributions") or []:
            if not isinstance(dist, dict) or not dist.get("url"):
                continue
            checked, skipped = _check_single_url(
                source=f"entry:{eid}",
                url=str(dist["url"]),
                reachability=str(dist.get("reachability", "public")),
                dist_status=str(dist.get("status", "active")),
                last_verified=last_verified,
                client=client,
                findings=findings,
            )
            total_checked += int(checked)
            skipped_login += int(skipped)

    groups_path = data_dir / "groups.yaml"
    if groups_path.is_file():
        groups_data = yaml.safe_load(groups_path.read_text(encoding="utf-8")) or {}
        for group in groups_data.get("groups") or []:
            if not isinstance(group, dict):
                continue
            gid = str(group.get("id", "unknown"))
            for field in ("homepage_url", "portal_url"):
                url = group.get(field)
                if url:
                    checked, skipped = _check_single_url(
                        source=f"group:{gid}:{field}",
                        url=str(url),
                        reachability="public",
                        dist_status="active",
                        last_verified=None,
                        client=client,
                        findings=findings,
                    )
                    total_checked += int(checked)
                    skipped_login += int(skipped)

    contacts_path = data_dir / "contacts.yaml"
    if contacts_path.is_file():
        contacts_data = yaml.safe_load(contacts_path.read_text(encoding="utf-8")) or {}
        for contact in contacts_data.get("contacts") or []:
            if not isinstance(contact, dict):
                continue
            cid = str(contact.get("contact_id", "unknown"))
            for url in contact.get("public_urls") or []:
                checked, skipped = _check_single_url(
                    source=f"contact:{cid}",
                    url=str(url),
                    reachability="public",
                    dist_status="active",
                    last_verified=None,
                    client=client,
                    findings=findings,
                )
                total_checked += int(checked)
                skipped_login += int(skipped)

    bib_path = data_dir / "references.bib"
    if bib_path.is_file():
        seen_dois: set[str] = set()
        for rec in parse_bibtex_entries(bib_path):
            if not rec.doi or rec.doi.lower() in seen_dois:
                continue
            seen_dois.add(rec.doi.lower())
            doi_res = client.check_doi(rec.doi)
            total_checked += 1
            if not doi_res.ok:
                findings.append(
                    LinkFinding(
                        "failure",
                        "doi_error",
                        f"bib:{rec.bibkey}",
                        f"https://doi.org/{rec.doi}",
                        doi_res.error or f"DOI lookup failed (HTTP {doi_res.status_code})",
                    )
                )

    return LinkCheckReport(
        checked_at=datetime.date.today().isoformat(),
        total_checked=total_checked,
        skipped_login_gated=skipped_login,
        findings=findings,
    )


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run monthly link and repository health checks.")
    parser.add_argument("--data-dir", type=Path, default=Path("data"))
    parser.add_argument("--json-out", type=Path, default=None)
    parser.add_argument("--markdown-out", type=Path, default=None)
    parser.add_argument(
        "--fail-on-error",
        action="store_true",
        help="Exit with status 1 when confirmed failures exist.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    client = HttpLinkCheckClient()
    try:
        report = run_link_checks(args.data_dir.resolve(), client=client)
    finally:
        client.close()

    if args.json_out:
        payload = {
            "checked_at": report.checked_at,
            "total_checked": report.total_checked,
            "skipped_login_gated": report.skipped_login_gated,
            "should_alert": report.should_alert,
            "failures": len(report.failures),
            "warnings": len(report.warnings),
            "findings": [asdict(f) for f in report.findings],
        }
        args.json_out.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")

    markdown = report.to_markdown()
    if args.markdown_out:
        args.markdown_out.write_text(markdown, encoding="utf-8")
    else:
        print(markdown)

    if args.fail_on_error and report.failures:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
