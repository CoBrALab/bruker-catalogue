#!/usr/bin/env python3
"""Schema and referential integrity validator for data/ files.

Implements docs/SPEC.md Sections 3.4, 3.6, 4.1, and 5.1 using JSON Schema Draft 2020-12.
"""

from __future__ import annotations

import argparse
import datetime
import json
import re
import sys
from pathlib import Path
from typing import Any

import yaml
from jsonschema import Draft202012Validator, FormatChecker

BIBKEY_PATTERN = re.compile(r"@\w+\s*\{\s*([^,\s]+)\s*,")


def normalize_dates(obj: Any) -> Any:
    """Recursively convert YAML datetime.date values into ISO YYYY-MM-DD strings."""
    if isinstance(obj, datetime.datetime):
        return obj.date().isoformat()
    if isinstance(obj, datetime.date):
        return obj.isoformat()
    if isinstance(obj, dict):
        return {k: normalize_dates(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [normalize_dates(v) for v in obj]
    return obj


def load_yaml(path: Path) -> Any:
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    return normalize_dates(raw)


def load_schema_validator(schema_path: Path) -> Draft202012Validator:
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema, format_checker=FormatChecker())


def extract_bibkeys(bib_path: Path) -> tuple[set[str], list[str]]:
    """Return unique BibTeX keys and any duplicate-key errors from references.bib."""
    keys: set[str] = set()
    errors: list[str] = []
    if not bib_path.is_file():
        return keys, [f"{bib_path.name}: missing bibliography file"]
    text = bib_path.read_text(encoding="utf-8")
    for match in BIBKEY_PATTERN.finditer(text):
        key = match.group(1)
        if key in keys:
            errors.append(f"{bib_path.name}: duplicate bibkey '{key}'")
        keys.add(key)
    return keys, errors


def format_schema_errors(label: str, validator: Draft202012Validator, instance: Any) -> list[str]:
    errors: list[str] = []
    for err in sorted(validator.iter_errors(instance), key=lambda e: list(e.absolute_path)):
        path = ".".join(str(p) for p in err.absolute_path) or "<root>"
        errors.append(f"{label} [{path}]: {err.message}")
    return errors


def validate_data_dir(data_dir: Path, *, strict_bibkeys: bool = False) -> list[str]:
    """Validate all YAML, BibTeX, and override files under data_dir."""
    errors: list[str] = []
    schema_dir = data_dir / "schema"

    vocab_validator = load_schema_validator(schema_dir / "vocabularies.schema.json")
    groups_validator = load_schema_validator(schema_dir / "groups.schema.json")
    contacts_validator = load_schema_validator(schema_dir / "contacts.schema.json")
    entry_validator = load_schema_validator(schema_dir / "entry.schema.json")

    vocab_path = data_dir / "vocabularies.yaml"
    groups_path = data_dir / "groups.yaml"
    contacts_path = data_dir / "contacts.yaml"
    bib_path = data_dir / "references.bib"
    entries_dir = data_dir / "entries"

    vocab_slugs: dict[str, set[str]] = {
        "modalities": set(),
        "readouts": set(),
        "species_anatomy": set(),
        "tags": set(),
    }
    if vocab_path.is_file():
        vocab_data = load_yaml(vocab_path)
        errors.extend(format_schema_errors("vocabularies.yaml", vocab_validator, vocab_data))
        if isinstance(vocab_data, dict):
            for key in vocab_slugs:
                items = vocab_data.get(key)
                if isinstance(items, list):
                    for item in items:
                        if isinstance(item, dict) and isinstance(item.get("slug"), str):
                            slug = item["slug"]
                            if slug in vocab_slugs[key]:
                                errors.append(f"vocabularies.yaml: duplicate {key} slug '{slug}'")
                            vocab_slugs[key].add(slug)
    else:
        errors.append("vocabularies.yaml: file missing")

    bibkeys, bib_errors = extract_bibkeys(bib_path)
    errors.extend(bib_errors)
    referenced_bibkeys: set[str] = set()

    group_ids: set[str] = set()
    if groups_path.is_file():
        groups_data = load_yaml(groups_path)
        errors.extend(format_schema_errors("groups.yaml", groups_validator, groups_data))
        if isinstance(groups_data, dict) and isinstance(groups_data.get("groups"), list):
            for group in groups_data["groups"]:
                if not isinstance(group, dict):
                    continue
                gid = group.get("id")
                if isinstance(gid, str):
                    if gid in group_ids:
                        errors.append(f"groups.yaml: duplicate group id '{gid}'")
                    group_ids.add(gid)
                for bkey in group.get("background_bibkeys") or []:
                    if bkey not in bibkeys:
                        errors.append(
                            f"groups.yaml ({gid}): background_bibkey '{bkey}' missing from "
                            "references.bib"
                        )
                    else:
                        referenced_bibkeys.add(bkey)
    else:
        errors.append("groups.yaml: file missing")

    contact_ids: set[str] = set()
    if contacts_path.is_file():
        contacts_data = load_yaml(contacts_path)
        errors.extend(format_schema_errors("contacts.yaml", contacts_validator, contacts_data))
        if isinstance(contacts_data, dict) and isinstance(contacts_data.get("contacts"), list):
            for contact in contacts_data["contacts"]:
                if not isinstance(contact, dict):
                    continue
                cid = contact.get("contact_id")
                if isinstance(cid, str):
                    if cid in contact_ids:
                        errors.append(f"contacts.yaml: duplicate contact_id '{cid}'")
                    contact_ids.add(cid)
                for gid in contact.get("research_group_ids") or []:
                    if gid not in group_ids:
                        errors.append(f"contacts.yaml ({cid}): unknown research_group_id '{gid}'")
    else:
        errors.append("contacts.yaml: file missing")

    entry_files = sorted(entries_dir.glob("*.yaml")) if entries_dir.is_dir() else []
    loaded_entries: list[tuple[Path, dict[str, Any]]] = []
    entry_ids: set[str] = set()

    for entry_path in entry_files:
        rel_label = f"entries/{entry_path.name}"
        entry_data = load_yaml(entry_path)
        errors.extend(format_schema_errors(rel_label, entry_validator, entry_data))
        if not isinstance(entry_data, dict):
            continue
        eid = entry_data.get("id")
        if isinstance(eid, str):
            if eid != entry_path.stem:
                errors.append(
                    f"{rel_label}: id '{eid}' does not match filename stem '{entry_path.stem}'"
                )
            if eid in entry_ids:
                errors.append(f"{rel_label}: duplicate entry id '{eid}'")
            entry_ids.add(eid)
        loaded_entries.append((entry_path, entry_data))

    for entry_path, entry_data in loaded_entries:
        rel_label = f"entries/{entry_path.name}"
        eid = str(entry_data.get("id", entry_path.stem))

        for gid in entry_data.get("research_group_ids") or []:
            if gid not in group_ids:
                errors.append(f"{rel_label}: unknown research_group_id '{gid}'")

        for field in ("modalities", "readouts", "species_anatomy", "tags"):
            for slug in entry_data.get(field) or []:
                if slug not in vocab_slugs[field]:
                    errors.append(f"{rel_label}: unknown {field} slug '{slug}'")

        for cid in entry_data.get("contact_ids") or []:
            if cid not in contact_ids:
                errors.append(f"{rel_label}: unknown contact_id '{cid}'")

        overrides = entry_data.get("contact_visibility_overrides") or {}
        if isinstance(overrides, dict):
            for cid in overrides:
                if cid not in contact_ids:
                    errors.append(
                        f"{rel_label}: contact_visibility_overrides key '{cid}' not in "
                        "contacts.yaml"
                    )

        for citation in entry_data.get("citations") or []:
            if isinstance(citation, dict):
                bkey = citation.get("bibkey")
                if isinstance(bkey, str):
                    if bkey not in bibkeys:
                        errors.append(
                            f"{rel_label}: citation bibkey '{bkey}' missing from references.bib"
                        )
                    else:
                        referenced_bibkeys.add(bkey)

        for relation in entry_data.get("relations") or []:
            if isinstance(relation, dict):
                target_id = relation.get("target_id")
                if isinstance(target_id, str):
                    if target_id == eid:
                        errors.append(f"{rel_label}: self-referential relation to '{target_id}'")
                    elif target_id not in entry_ids:
                        errors.append(
                            f"{rel_label}: relation target_id '{target_id}' does not exist"
                        )

        field_strength = entry_data.get("field_strength")
        if isinstance(field_strength, dict):
            rt = field_strength.get("range_tesla")
            if isinstance(rt, dict) and rt.get("min", 0) > rt.get("max", 0):
                errors.append(f"{rel_label}: field_strength.range_tesla.min exceeds max")

    if strict_bibkeys:
        for orphan in sorted(bibkeys - referenced_bibkeys):
            errors.append(
                f"references.bib: unlinked bibkey '{orphan}' (link from an entry or group "
                "background_bibkeys)"
            )

    overrides_path = data_dir / "publications-overrides.yaml"
    if overrides_path.is_file():
        overrides_data = load_yaml(overrides_path)
        if not isinstance(overrides_data, dict) or not isinstance(
            overrides_data.get("overrides"), dict
        ):
            errors.append("publications-overrides.yaml: expected top-level 'overrides' mapping")
        else:
            for bkey, rec in overrides_data["overrides"].items():
                if bkey not in bibkeys:
                    errors.append(
                        f"publications-overrides.yaml: bibkey '{bkey}' missing from references.bib"
                    )
                if not isinstance(rec, dict):
                    errors.append(f"publications-overrides.yaml ({bkey}): record must be mapping")
                    continue
                decision = str(rec.get("decision", "")).strip().lower()
                if decision and decision != "ineligible":
                    errors.append(
                        f"publications-overrides.yaml ({bkey}): unsupported decision '{decision}'"
                    )
                if decision != "ineligible" and not rec.get("license_uri"):
                    errors.append(
                        f"publications-overrides.yaml ({bkey}): missing required 'license_uri' "
                        "(or set decision: ineligible)"
                    )
                for req in ("verified_date", "publisher_url"):
                    if not rec.get(req):
                        errors.append(
                            f"publications-overrides.yaml ({bkey}): missing required '{req}'"
                        )

    return errors


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Validate catalogue data/ files.")
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=Path("data"),
        help="Path to the data/ directory (defaults to ./data).",
    )
    parser.add_argument(
        "--strict-bibkeys",
        action="store_true",
        help="Fail if any bibkey in data/references.bib is unlinked.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    errors = validate_data_dir(args.data_dir.resolve(), strict_bibkeys=args.strict_bibkeys)
    if errors:
        for err in errors:
            print(err, file=sys.stderr)
        print(f"validate: FAILED with {len(errors)} error(s).", file=sys.stderr)
        return 1
    print("validate: OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
