"""Tests for scripts/local/outreach.py at the CLI seam."""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
OUTREACH_SCRIPT = REPO_ROOT / "scripts" / "local" / "outreach.py"


def make_workspace(tmp_path: Path, *, with_evidence: bool = False) -> Path:
    (tmp_path / "data" / "entries").mkdir(parents=True)
    (tmp_path / ".local").mkdir(parents=True)

    (tmp_path / "data" / "contacts.yaml").write_text(
        yaml.safe_dump(
            {
                "contacts": [
                    {
                        "contact_id": "alex-researcher",
                        "name": "Alex Researcher",
                        "contact_consent": "pending",
                        "research_group_ids": ["demo-lab"],
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    private_rec: dict[str, object] = {
        "contact_id": "alex-researcher",
        "email": "fixture-researcher@example.org",
        "outreach_status": "not_sent",
    }
    if with_evidence:
        private_rec["outreach_status"] = "replied"
        private_rec["consent_evidence"] = "Email reply received 2026-12-01 choosing option 1"
    (tmp_path / ".local" / "contacts.private.yaml").write_text(
        yaml.safe_dump({"contacts": [private_rec]}),
        encoding="utf-8",
    )

    for slug, title in (("demo-seq-a", "Demo Seq A"), ("demo-seq-b", "Demo Seq B")):
        (tmp_path / "data" / "entries" / f"{slug}.yaml").write_text(
            yaml.safe_dump(
                {
                    "id": slug,
                    "title": title,
                    "research_group_ids": ["demo-lab"],
                    "contact_ids": ["alex-researcher"],
                }
            ),
            encoding="utf-8",
        )
    return tmp_path


def run_outreach(cwd: Path, *args: str, ci: str | None = None) -> subprocess.CompletedProcess[str]:
    env = dict(os.environ)
    if ci is None:
        env.pop("CI", None)
    else:
        env["CI"] = ci
    return subprocess.run(
        [sys.executable, str(OUTREACH_SCRIPT), "--repo-root", str(cwd), *args],
        cwd=cwd,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )


def test_outreach_aborts_when_ci_is_true(tmp_path: Path) -> None:
    ws = make_workspace(tmp_path)
    result = run_outreach(ws, "generate-drafts", ci="true")
    assert result.returncode == 1
    assert "CI" in result.stderr


def test_generate_drafts_writes_one_consolidated_draft_per_contact(tmp_path: Path) -> None:
    ws = make_workspace(tmp_path)
    result = run_outreach(ws, "generate-drafts")
    assert result.returncode == 0, result.stdout + result.stderr

    draft_path = ws / ".local" / "outreach-drafts" / "alex-researcher.txt"
    assert draft_path.is_file()
    draft = draft_path.read_text(encoding="utf-8")
    assert "fixture-researcher@example.org" in draft
    assert "https://cobralab.github.io/bruker-catalogue/entries/demo-seq-a/" in draft
    assert "https://cobralab.github.io/bruker-catalogue/entries/demo-seq-b/" in draft
    assert "1" in draft and "2" in draft and "3" in draft


def test_promote_requires_consent_evidence_and_updates_public_contacts(tmp_path: Path) -> None:
    ws_no_ev = make_workspace(tmp_path / "no-ev", with_evidence=False)
    denied = run_outreach(
        ws_no_ev,
        "promote",
        "--contact-id",
        "alex-researcher",
        "--consent-date",
        "2026-12-01",
    )
    assert denied.returncode != 0
    assert "consent_evidence" in denied.stderr

    ws_ev = make_workspace(tmp_path / "with-ev", with_evidence=True)
    ok = run_outreach(
        ws_ev,
        "promote",
        "--contact-id",
        "alex-researcher",
        "--consent-date",
        "2026-12-01",
    )
    assert ok.returncode == 0, ok.stdout + ok.stderr
    public_data = yaml.safe_load((ws_ev / "data" / "contacts.yaml").read_text(encoding="utf-8"))
    contact = public_data["contacts"][0]
    assert contact["contact_consent"] == "approved"
    assert contact["consent_date"] == "2026-12-01"
    assert contact["email"] == "fixture-researcher@example.org"


def test_takedown_removes_entry_cleans_inbound_relations_and_logs_exclusion(tmp_path: Path) -> None:
    ws = make_workspace(tmp_path)
    seq_b = ws / "data" / "entries" / "demo-seq-b.yaml"
    data_b = yaml.safe_load(seq_b.read_text(encoding="utf-8"))
    data_b["relations"] = [{"target_id": "demo-seq-a", "type": "variant_of"}]
    seq_b.write_text(yaml.safe_dump(data_b), encoding="utf-8")

    res = run_outreach(
        ws,
        "takedown",
        "--entry-id",
        "demo-seq-a",
        "--reason",
        "Author requested full removal",
    )
    assert res.returncode == 0, res.stdout + res.stderr
    assert not (ws / "data" / "entries" / "demo-seq-a.yaml").exists()

    updated_b = yaml.safe_load(seq_b.read_text(encoding="utf-8"))
    assert "relations" not in updated_b

    exclusions = yaml.safe_load((ws / ".local" / "exclusions.yaml").read_text(encoding="utf-8"))
    assert exclusions["exclusions"][0]["entry_id"] == "demo-seq-a"
