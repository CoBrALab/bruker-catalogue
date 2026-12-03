"""Tests for scripts/validate.py and data/schema/*.schema.json at the CLI seam."""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
VALIDATE_SCRIPT = REPO_ROOT / "scripts" / "validate.py"
SCHEMA_DIR = REPO_ROOT / "data" / "schema"


def make_valid_dataset(tmp_path: Path) -> Path:
    """Create a minimal valid data/ directory referencing the real schemas."""
    data_dir = tmp_path / "data"
    shutil.copytree(SCHEMA_DIR, data_dir / "schema")
    (data_dir / "entries").mkdir(parents=True)

    (data_dir / "vocabularies.yaml").write_text(
        yaml.safe_dump(
            {
                "modalities": [
                    {
                        "slug": "cest",
                        "label": "CEST / Saturation Transfer",
                        "short_label": "CEST",
                        "aliases": ["Z-spectrum"],
                    }
                ],
                "readouts": [{"slug": "rare", "label": "RARE"}],
                "species_anatomy": [{"slug": "mouse_brain", "label": "Mouse brain"}],
                "tags": [{"slug": "reconstruction", "label": "Reconstruction"}],
            }
        ),
        encoding="utf-8",
    )
    (data_dir / "groups.yaml").write_text(
        yaml.safe_dump(
            {
                "groups": [
                    {
                        "id": "example-lab",
                        "name": "Example MRI Lab",
                        "institution": "Example University",
                        "country": "CA",
                        "background_bibkeys": ["bg2020paper"],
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
                        "contact_id": "jane-doe",
                        "name": "Jane Doe",
                        "contact_consent": "pending",
                        "research_group_ids": ["example-lab"],
                    },
                    {
                        "contact_id": "approved-lead",
                        "name": "Approved Lead",
                        "contact_consent": "approved",
                        "consent_date": "2026-12-01",
                        "email": "fixture-approved@example.org",
                        "research_group_ids": ["example-lab"],
                    },
                ]
            }
        ),
        encoding="utf-8",
    )
    (data_dir / "references.bib").write_text(
        "@article{doe2025seq,\n"
        "  author = {Doe, Jane},\n"
        "  title = {Example sequence},\n"
        "  journal = {MRM},\n"
        "  year = {2025},\n"
        "  doi = {10.1000/example}\n"
        "}\n"
        "@article{bg2020paper,\n"
        "  author = {Smith, Alex},\n"
        "  title = {Background paper},\n"
        "  journal = {MRM},\n"
        "  year = {2020}\n"
        "}\n",
        encoding="utf-8",
    )
    (data_dir / "entries" / "demo-cest.yaml").write_text(
        yaml.safe_dump(
            {
                "id": "demo-cest",
                "title": "Demo CEST Sequence",
                "categories": ["pulse_sequence"],
                "summary": "Demo continuous-wave CEST user method for ParaVision 6 and PV360.",
                "research_group_ids": ["example-lab"],
                "modalities": ["cest"],
                "platforms": ["bruker_paravision"],
                "paravision_support": [
                    {
                        "generation": "pv360",
                        "status": "tested",
                        "subversions": ["pv360.3.6"],
                    }
                ],
                "field_strength": {"status": "verified", "values_tesla": [7.0]},
                "access": {
                    "mode": "open_download",
                    "instructions": "Download from the public repository.",
                    "delivery_method": "public_repo",
                },
                "licensing": {"code_license": "MIT", "sequence_terms": "open_source"},
                "last_verified": "2026-12-01",
                "readouts": ["rare"],
                "species_anatomy": ["mouse_brain"],
                "tags": ["reconstruction"],
                "contact_ids": ["jane-doe", "approved-lead"],
                "contact_visibility_overrides": {"approved-lead": {"hide_email": True}},
                "citations": [{"bibkey": "doe2025seq", "role": "primary_method"}],
            }
        ),
        encoding="utf-8",
    )
    return data_dir


def run_validate(data_dir: Path, *extra: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(VALIDATE_SCRIPT), "--data-dir", str(data_dir), *extra],
        capture_output=True,
        text=True,
        check=False,
    )


def test_validate_passes_on_valid_dataset(tmp_path: Path) -> None:
    data_dir = make_valid_dataset(tmp_path)
    result = run_validate(data_dir, "--strict-bibkeys")
    assert result.returncode == 0, result.stdout + result.stderr


def test_validate_rejects_unapproved_email_and_missing_consent_date(tmp_path: Path) -> None:
    data_dir = make_valid_dataset(tmp_path)
    (data_dir / "contacts.yaml").write_text(
        yaml.safe_dump(
            {
                "contacts": [
                    {
                        "contact_id": "jane-doe",
                        "name": "Jane Doe",
                        "contact_consent": "pending",
                        "email": "fixture-pending@example.org",
                    },
                    {
                        "contact_id": "approved-lead",
                        "name": "Approved Lead",
                        "contact_consent": "declined",
                    },
                ]
            }
        ),
        encoding="utf-8",
    )

    result = run_validate(data_dir)
    assert result.returncode != 0
    output = result.stdout + result.stderr
    assert "contacts.yaml" in output


def test_validate_rejects_broken_references_and_filename_mismatch(tmp_path: Path) -> None:
    data_dir = make_valid_dataset(tmp_path)
    entry_path = data_dir / "entries" / "wrong-name.yaml"
    entry_path.write_text(
        yaml.safe_dump(
            {
                "id": "mismatch-id",
                "title": "Broken Entry",
                "categories": ["pulse_sequence"],
                "summary": "Has broken foreign keys.",
                "research_group_ids": ["missing-group"],
                "modalities": ["unknown_modality"],
                "platforms": ["bruker_paravision"],
                "paravision_support": [{"generation": "pv6", "status": "tested"}],
                "field_strength": {"status": "unspecified"},
                "access": {"mode": "request_access", "instructions": "Request via form."},
                "licensing": {"code_license": "UNAUDITED", "sequence_terms": "bruker_pci"},
                "last_verified": "2026-12-01",
                "contact_ids": ["missing-contact"],
                "citations": [{"bibkey": "missing2025", "role": "primary_method"}],
                "relations": [{"target_id": "missing-target", "type": "variant_of"}],
            }
        ),
        encoding="utf-8",
    )

    result = run_validate(data_dir)
    assert result.returncode != 0
    output = result.stdout + result.stderr
    assert "filename stem" in output.lower()
    assert "missing-group" in output
    assert "unknown_modality" in output
    assert "missing-contact" in output
    assert "missing2025" in output
    assert "missing-target" in output


def test_validate_rejects_additional_properties_and_orphan_bibkeys_in_strict_mode(
    tmp_path: Path,
) -> None:
    data_dir = make_valid_dataset(tmp_path)
    with (data_dir / "references.bib").open("a", encoding="utf-8") as fh:
        fh.write("@article{orphan2024,\n  author={Nobody},\n  title={Orphan},\n  year={2024}\n}\n")

    strict_res = run_validate(data_dir, "--strict-bibkeys")
    assert strict_res.returncode != 0
    assert "orphan2024" in strict_res.stdout + strict_res.stderr

    entry_file = data_dir / "entries" / "demo-cest.yaml"
    entry_data = yaml.safe_load(entry_file.read_text(encoding="utf-8"))
    entry_data["unexpected_extra"] = "nope"
    entry_file.write_text(yaml.safe_dump(entry_data), encoding="utf-8")

    extra_res = run_validate(data_dir)
    assert extra_res.returncode != 0
    assert "unexpected_extra" in extra_res.stdout + extra_res.stderr


def test_validate_rejects_empty_vocab_short_label(tmp_path: Path) -> None:
    data_dir = make_valid_dataset(tmp_path)
    vocab_path = data_dir / "vocabularies.yaml"
    vocab_data = yaml.safe_load(vocab_path.read_text(encoding="utf-8"))
    vocab_data["modalities"][0]["short_label"] = ""
    vocab_path.write_text(yaml.safe_dump(vocab_data), encoding="utf-8")

    result = run_validate(data_dir)
    assert result.returncode != 0
    assert "vocabularies.yaml" in result.stdout + result.stderr
