"""Tests for scripts/check_links.py at the link-checker seam."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import yaml
from scripts.check_links import (
    DoiCheckResult,
    GitHubRepoResult,
    HttpCheckResult,
    run_link_checks,
)


@dataclass
class FakeLinkClient:
    github: dict[str, GitHubRepoResult]
    dois: dict[str, DoiCheckResult]
    http: dict[str, HttpCheckResult]
    http_called: list[str]

    def check_github_repo(self, owner: str, repo: str) -> GitHubRepoResult:
        return self.github[f"{owner}/{repo}".lower()]

    def check_doi(self, doi: str) -> DoiCheckResult:
        return self.dois[doi.lower()]

    def check_http(self, url: str) -> HttpCheckResult:
        self.http_called.append(url)
        return self.http[url]


def make_data_dir(tmp_path: Path) -> Path:
    data_dir = tmp_path / "data"
    (data_dir / "entries").mkdir(parents=True)
    (data_dir / "groups.yaml").write_text(
        yaml.safe_dump(
            {
                "groups": [
                    {
                        "id": "demo-lab",
                        "name": "Demo Lab",
                        "institution": "Demo U",
                        "country": "CA",
                        "homepage_url": "https://demo-lab.example.org/",
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    (data_dir / "contacts.yaml").write_text(
        yaml.safe_dump(
            {
                "contacts": [
                    {
                        "contact_id": "demo-pi",
                        "name": "Demo PI",
                        "contact_consent": "pending",
                        "public_urls": ["https://demo-lab.example.org/pi"],
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    (data_dir / "references.bib").write_text(
        "@article{ok2024,\n  doi = {10.1000/ok}\n}\n"
        "@article{bad2024,\n  doi = {10.1000/missing}\n}\n",
        encoding="utf-8",
    )
    (data_dir / "entries" / "demo-entry.yaml").write_text(
        yaml.safe_dump(
            {
                "id": "demo-entry",
                "title": "Demo Entry",
                "last_verified": "2026-06-01",
                "distributions": [
                    {
                        "role": "forum_topic",
                        "url": "https://pci-community.com/t/999",
                        "reachability": "login_gated",
                    },
                    {
                        "role": "binary_download",
                        "url": "https://pages.jh.edu/jxu37/resource.html",
                        "reachability": "network_restricted_403",
                    },
                    {
                        "role": "source_repo",
                        "url": "https://github.com/OldOrg/OldRepo",
                        "reachability": "public",
                    },
                    {
                        "role": "companion_repo",
                        "url": "https://github.com/ArchOrg/ArchRepo",
                        "reachability": "public",
                    },
                    {
                        "role": "documentation",
                        "url": "https://public.example.org/rate-limited",
                        "reachability": "public",
                    },
                    {
                        "role": "archive",
                        "url": "https://public.example.org/gone",
                        "reachability": "public",
                    },
                ],
            }
        ),
        encoding="utf-8",
    )
    return data_dir


def test_link_checker_honors_reachability_and_github_states(tmp_path: Path) -> None:
    data_dir = make_data_dir(tmp_path)
    client = FakeLinkClient(
        github={
            "oldorg/oldrepo": GitHubRepoResult(
                status_code=200,
                full_name="NewOrg/NewRepo",
                archived=False,
                pushed_at="2026-10-15T12:00:00Z",
            ),
            "archorg/archrepo": GitHubRepoResult(
                status_code=200,
                full_name="ArchOrg/ArchRepo",
                archived=True,
                pushed_at="2025-01-01T00:00:00Z",
            ),
        },
        dois={
            "10.1000/ok": DoiCheckResult(ok=True, status_code=200),
            "10.1000/missing": DoiCheckResult(ok=False, status_code=404),
        },
        http={
            "https://demo-lab.example.org/": HttpCheckResult(status_code=200),
            "https://demo-lab.example.org/pi": HttpCheckResult(status_code=200),
            "https://pages.jh.edu/jxu37/resource.html": HttpCheckResult(status_code=403),
            "https://public.example.org/rate-limited": HttpCheckResult(status_code=429),
            "https://public.example.org/gone": HttpCheckResult(status_code=410),
        },
        http_called=[],
    )

    report = run_link_checks(data_dir, client=client)

    # login_gated URL must never trigger an HTTP request
    assert "https://pci-community.com/t/999" not in client.http_called

    # network_restricted_403 returning 403 must produce no failure or warning
    urls_in_findings = {f.url for f in report.findings}
    assert "https://pages.jh.edu/jxu37/resource.html" not in urls_in_findings

    severities = {(f.kind, f.url): f.severity for f in report.findings}
    assert severities[("github_renamed", "https://github.com/OldOrg/OldRepo")] == "warning"
    assert severities[("github_updated", "https://github.com/OldOrg/OldRepo")] == "info"
    assert severities[("github_archived", "https://github.com/ArchOrg/ArchRepo")] == "warning"
    assert severities[("http_warning", "https://public.example.org/rate-limited")] == "warning"
    assert severities[("http_error", "https://public.example.org/gone")] == "failure"
    assert severities[("doi_error", "https://doi.org/10.1000/missing")] == "failure"
    assert report.should_alert is True
