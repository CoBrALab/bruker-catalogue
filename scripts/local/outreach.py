#!/usr/bin/env python3
"""Local-only maintainer helpers for author outreach, Contact Consent, and takedowns.

Implements docs/SPEC.md Sections 5.1, 5.3, and 5.4:
- Aborts with exit code 1 whenever CI=true.
- Never modifies the read-only Local Mirror (binaries/).
- Generates one consolidated Outreach Draft per contact_id into .local/outreach-drafts/.
- Promotes an approved email into data/contacts.yaml only when consent_evidence is logged.
- Handles contact email decline and full Catalogue Entry takedown with .local/exclusions.yaml.
"""

from __future__ import annotations

import argparse
import datetime
import os
import sys
from pathlib import Path
from typing import Any

import yaml

SITE_BASE_URL = "https://cobralab.github.io/bruker-catalogue"


def abort_if_ci() -> None:
    """Refuse to run in CI environments."""
    if os.environ.get("CI", "").strip().lower() in ("1", "true", "yes"):
        print("scripts/local/outreach.py cannot run when CI=true.", file=sys.stderr)
        raise SystemExit(1)


def _load_yaml_dict(path: Path) -> dict[str, Any]:
    if not path.is_file():
        return {}
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    return raw if isinstance(raw, dict) else {}


def _dump_yaml(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        yaml.safe_dump(data, sort_keys=False, allow_unicode=True),
        encoding="utf-8",
    )


def _entries_for_contact(
    entries_dir: Path, contact_id: str, group_ids: set[str]
) -> list[tuple[str, str]]:
    direct: list[tuple[str, str]] = []
    by_group: list[tuple[str, str]] = []
    if not entries_dir.is_dir():
        return []
    for entry_path in sorted(entries_dir.glob("*.yaml")):
        entry = _load_yaml_dict(entry_path)
        eid = str(entry.get("id", entry_path.stem))
        title = str(entry.get("title", eid))
        cids = set(entry.get("contact_ids") or [])
        gids = set(entry.get("research_group_ids") or [])
        if contact_id in cids:
            direct.append((eid, title))
        elif group_ids and (group_ids & gids):
            by_group.append((eid, title))
    return direct if direct else by_group


def cmd_generate_drafts(repo_root: Path) -> int:
    public_contacts = _load_yaml_dict(repo_root / "data" / "contacts.yaml").get("contacts") or []
    private_contacts = (
        _load_yaml_dict(repo_root / ".local" / "contacts.private.yaml").get("contacts") or []
    )
    private_by_id = {
        str(c["contact_id"]): c
        for c in private_contacts
        if isinstance(c, dict) and c.get("contact_id")
    }

    drafts_dir = repo_root / ".local" / "outreach-drafts"
    drafts_dir.mkdir(parents=True, exist_ok=True)
    entries_dir = repo_root / "data" / "entries"

    written = 0
    for pub in public_contacts:
        if not isinstance(pub, dict):
            continue
        cid = str(pub.get("contact_id", ""))
        if not cid or pub.get("contact_consent") != "pending":
            continue
        priv = private_by_id.get(cid)
        if not priv or not priv.get("email"):
            continue

        email = str(priv["email"]).strip()
        name = str(pub.get("name", cid))
        group_ids = {str(g) for g in (pub.get("research_group_ids") or [])}
        linked_entries = _entries_for_contact(entries_dir, cid, group_ids)

        entry_lines = (
            [f"  - {title}: {SITE_BASE_URL}/entries/{eid}/" for eid, title in linked_entries]
            if linked_entries
            else [f"  - Catalogue index: {SITE_BASE_URL}/"]
        )

        body = "\n".join(
            [
                f"To: {name} <{email}>",
                "Subject: Bruker ParaVision MRI Sequence Catalogue — contact email consent",
                "",
                f"Hello {name},",
                "",
                "We maintain the public Bruker ParaVision MRI Sequence Catalogue",
                f"({SITE_BASE_URL}/), a searchable metadata index of publicly described",
                "Bruker ParaVision MRI sequences, protocols, software, frameworks,",
                "reference datasets, and hardware designs. The Catalogue does not host",
                "or redistribute Bruker sequence binaries or private source code.",
                "",
                "Your work is listed under the following entry page(s):",
                *entry_lines,
                "",
                "Your email address is NOT published on the website without your explicit",
                "approval. Please reply with one of the following numbers:",
                "",
                "  1 — Approve publishing your email address on the linked entry page(s)",
                "  2 — Keep the entry page(s) listed without publishing your email address",
                "  3 — Remove one or more of your entry page(s) from the Catalogue",
                "",
                "If you do not reply, we will keep your email address unpublished.",
                "You can also request updates or removal at any time via GitHub Issues:",
                "https://github.com/CoBrALab/bruker-catalogue/issues/new/choose",
                "",
                "Best regards,",
                "CoBrALab / Bruker ParaVision MRI Sequence Catalogue Maintainers",
                "",
            ]
        )
        (drafts_dir / f"{cid}.txt").write_text(body, encoding="utf-8")
        written += 1

    print(f"generate-drafts: wrote {written} draft(s) to {drafts_dir}")
    return 0


def cmd_promote(repo_root: Path, contact_id: str, consent_date: str) -> int:
    public_path = repo_root / "data" / "contacts.yaml"
    private_path = repo_root / ".local" / "contacts.private.yaml"
    public_data = _load_yaml_dict(public_path)
    private_data = _load_yaml_dict(private_path)

    priv_match = next(
        (
            c
            for c in (private_data.get("contacts") or [])
            if isinstance(c, dict) and c.get("contact_id") == contact_id
        ),
        None,
    )
    if not priv_match:
        print(
            f"promote: contact_id '{contact_id}' not found in .local/contacts.private.yaml",
            file=sys.stderr,
        )
        return 1
    evidence = str(priv_match.get("consent_evidence") or "").strip()
    if not evidence:
        print(
            f"promote: cannot promote '{contact_id}' without non-empty consent_evidence "
            "recorded in .local/contacts.private.yaml",
            file=sys.stderr,
        )
        return 1
    email = str(priv_match.get("email") or "").strip()
    if not email:
        print(f"promote: no email recorded for '{contact_id}'", file=sys.stderr)
        return 1

    pub_match = next(
        (
            c
            for c in (public_data.get("contacts") or [])
            if isinstance(c, dict) and c.get("contact_id") == contact_id
        ),
        None,
    )
    if not pub_match:
        print(
            f"promote: contact_id '{contact_id}' not found in data/contacts.yaml",
            file=sys.stderr,
        )
        return 1

    pub_match["contact_consent"] = "approved"
    pub_match["consent_date"] = consent_date
    pub_match["email"] = email
    _dump_yaml(public_path, public_data)
    print(f"promote: approved '{contact_id}' in {public_path}")
    return 0


def cmd_decline(repo_root: Path, contact_id: str, consent_date: str) -> int:
    public_path = repo_root / "data" / "contacts.yaml"
    public_data = _load_yaml_dict(public_path)
    pub_match = next(
        (
            c
            for c in (public_data.get("contacts") or [])
            if isinstance(c, dict) and c.get("contact_id") == contact_id
        ),
        None,
    )
    if not pub_match:
        print(
            f"decline: contact_id '{contact_id}' not found in data/contacts.yaml",
            file=sys.stderr,
        )
        return 1

    pub_match["contact_consent"] = "declined"
    pub_match["consent_date"] = consent_date
    pub_match.pop("email", None)
    _dump_yaml(public_path, public_data)
    print(f"decline: removed email and marked '{contact_id}' declined in {public_path}")
    return 0


def cmd_takedown(repo_root: Path, entry_id: str, reason: str) -> int:
    entries_dir = repo_root / "data" / "entries"
    target_file = entries_dir / f"{entry_id}.yaml"
    if not target_file.is_file():
        print(f"takedown: entry file {target_file} not found", file=sys.stderr)
        return 1

    removed = _load_yaml_dict(target_file)
    removed_urls = [
        str(d.get("url"))
        for d in (removed.get("distributions") or [])
        if isinstance(d, dict) and d.get("url")
    ]
    target_file.unlink()

    cleaned_count = 0
    for other_path in sorted(entries_dir.glob("*.yaml")):
        other = _load_yaml_dict(other_path)
        relations = other.get("relations")
        if not isinstance(relations, list):
            continue
        filtered = [
            rel
            for rel in relations
            if not (isinstance(rel, dict) and rel.get("target_id") == entry_id)
        ]
        if len(filtered) != len(relations):
            if filtered:
                other["relations"] = filtered
            else:
                other.pop("relations", None)
            _dump_yaml(other_path, other)
            cleaned_count += 1

    exclusions_path = repo_root / ".local" / "exclusions.yaml"
    exclusions_data = _load_yaml_dict(exclusions_path)
    exclusions_list = list(exclusions_data.get("exclusions") or [])
    exclusions_list.append(
        {
            "entry_id": entry_id,
            "title": str(removed.get("title", entry_id)),
            "removed_date": datetime.date.today().isoformat(),
            "reason": reason,
            "distribution_urls": removed_urls,
        }
    )
    _dump_yaml(exclusions_path, {"exclusions": exclusions_list})
    print(
        f"takedown: removed '{entry_id}', cleaned {cleaned_count} inbound relation(s), "
        f"and recorded Takedown Exclusion in {exclusions_path}"
    )
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Local maintainer outreach and consent CLI.")
    parser.add_argument("--repo-root", type=Path, default=Path.cwd())
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("generate-drafts", help="Generate consolidated plain-text Outreach Drafts.")

    promote = sub.add_parser("promote", help="Promote an approved email into data/contacts.yaml.")
    promote.add_argument("--contact-id", required=True)
    promote.add_argument("--consent-date", default=datetime.date.today().isoformat())

    decline = sub.add_parser("decline", help="Clear email and set contact_consent to declined.")
    decline.add_argument("--contact-id", required=True)
    decline.add_argument("--consent-date", default=datetime.date.today().isoformat())

    takedown = sub.add_parser("takedown", help="Remove an entry and log a Takedown Exclusion.")
    takedown.add_argument("--entry-id", required=True)
    takedown.add_argument("--reason", required=True)

    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    abort_if_ci()
    args = parse_args(argv)
    repo_root = args.repo_root.resolve()
    if args.command == "generate-drafts":
        return cmd_generate_drafts(repo_root)
    if args.command == "promote":
        return cmd_promote(repo_root, args.contact_id, args.consent_date)
    if args.command == "decline":
        return cmd_decline(repo_root, args.contact_id, args.consent_date)
    if args.command == "takedown":
        return cmd_takedown(repo_root, args.entry_id, args.reason)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
