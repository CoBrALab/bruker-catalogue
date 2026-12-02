#!/usr/bin/env python3
"""Refresh data/publications-cache.json with license-gated verbatim abstracts.

Implements docs/SPEC.md Section 4.2 and docs/adr/0001-cc-by-only-verbatim-abstracts.md.
Queries Crossref, OpenAlex, and PubMed/PMC on explicit maintainer invocation only.
"""

from __future__ import annotations

import argparse
import datetime
import html
import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Literal, Protocol
from urllib.parse import quote

import httpx
import yaml

CC_BY_URI_RE = re.compile(r"^https?://creativecommons\.org/licenses/by/\d+\.\d+/?$", re.IGNORECASE)
CC0_URI_RE = re.compile(
    r"^https?://creativecommons\.org/publicdomain/zero/\d+\.\d+/?$", re.IGNORECASE
)
PMID_RE = re.compile(r"PMID:\s*(\d+)", re.IGNORECASE)
TAG_RE = re.compile(r"<[^>]+>")
PROPRIETARY_NOTICE_RE = re.compile(
    r"(all rights reserved|not licensed|copyright\s*(?:©|\(c\))?\s*\d{4}.*"
    r"(?:wiley|elsevier|springer|nature|ieee|rsna|ismrm))",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class BibRecord:
    bibkey: str
    entry_type: str
    title: str
    author: str
    journal: str
    year: str
    doi: str | None
    pmid: str | None


@dataclass(frozen=True)
class CrossrefRecord:
    license_uris: list[str]
    abstract: str | None


LicenseClassification = Literal["eligible", "ineligible", "conflict", "unknown"]


@dataclass(frozen=True)
class OpenAlexRecord:
    primary_license: str | None
    oa_url: str | None
    abstract: str | None
    pmid: str | None = None
    pmcid: str | None = None


@dataclass(frozen=True)
class PubMedRecord:
    pmid: str | None
    pmcid: str | None
    mesh_terms: list[str]
    abstract: str | None
    pmc_license_uris: list[str]
    pmc_proprietary_notice: bool


class ScholarlyClient(Protocol):
    def fetch_crossref(self, doi: str) -> CrossrefRecord | None: ...
    def fetch_openalex(self, doi: str) -> OpenAlexRecord | None: ...
    def fetch_pubmed(self, doi: str | None, pmid: str | None) -> PubMedRecord | None: ...


def normalize_license_uri(raw: str | None) -> str | None:
    """Normalize a verified CC-BY or CC0 URI; return None for any other license."""
    if not raw:
        return None
    cleaned = raw.strip()
    if CC_BY_URI_RE.match(cleaned):
        uri = re.sub(r"^http://", "https://", cleaned, flags=re.IGNORECASE)
        return uri if uri.endswith("/") else f"{uri}/"
    if CC0_URI_RE.match(cleaned):
        uri = re.sub(r"^http://", "https://", cleaned, flags=re.IGNORECASE)
        return uri if uri.endswith("/") else f"{uri}/"
    return None


def classify_openalex_primary_license(
    primary_license: str | None,
) -> tuple[LicenseClassification, str | None]:
    """Classify OpenAlex primary_location.license without consulting best_oa_location."""
    if not primary_license:
        return ("unknown", None)
    token = primary_license.strip().lower()
    if token == "cc-by":
        return ("eligible", "https://creativecommons.org/licenses/by/4.0/")
    if token == "cc0":
        return ("eligible", "https://creativecommons.org/publicdomain/zero/1.0/")
    uri = normalize_license_uri(primary_license)
    if uri:
        return ("eligible", uri)
    return ("ineligible", primary_license)


def classify_license_uris(
    uris: list[str],
) -> tuple[LicenseClassification, str | None, list[str]]:
    """Classify a list of published license URIs into eligible, ineligible, conflict, or unknown."""
    eligible: list[str] = []
    ineligible: list[str] = []
    for raw in uris:
        norm = normalize_license_uri(raw)
        if norm:
            if norm not in eligible:
                eligible.append(norm)
        elif raw.strip():
            ineligible.append(raw.strip())
    if eligible and ineligible:
        return ("conflict", None, ineligible)
    if eligible:
        return ("eligible", eligible[0], [])
    if ineligible:
        return ("ineligible", None, ineligible)
    return ("unknown", None, [])


def parse_bibtex_entries(bib_path: Path) -> list[BibRecord]:
    """Parse @type{key, field = {value}, ...} records from references.bib."""
    text = bib_path.read_text(encoding="utf-8")
    records: list[BibRecord] = []
    idx = 0
    length = len(text)
    header_re = re.compile(r"@(\w+)\s*\{\s*([^,\s]+)\s*,")

    while idx < length:
        match = header_re.search(text, idx)
        if not match:
            break
        entry_type = match.group(1).lower()
        bibkey = match.group(2)
        body_start = match.end()
        depth = 1
        pos = body_start
        while pos < length and depth > 0:
            ch = text[pos]
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
            pos += 1
        body = text[body_start : pos - 1]
        fields = _parse_bibtex_fields(body)
        doi = _clean_bib_value(fields.get("doi", "")) or None
        pmid = _clean_bib_value(fields.get("pmid", "")) or None
        if not pmid and "note" in fields:
            pmid_match = PMID_RE.search(fields["note"])
            if pmid_match:
                pmid = pmid_match.group(1)
        records.append(
            BibRecord(
                bibkey=bibkey,
                entry_type=entry_type,
                title=_clean_bib_value(fields.get("title", "")),
                author=_clean_bib_value(fields.get("author", "")),
                journal=_clean_bib_value(
                    fields.get("journal")
                    or fields.get("booktitle")
                    or fields.get("publisher")
                    or ""
                ),
                year=_clean_bib_value(fields.get("year", "")),
                doi=doi,
                pmid=pmid,
            )
        )
        idx = pos
    return records


def _parse_bibtex_fields(body: str) -> dict[str, str]:
    fields: dict[str, str] = {}
    pos = 0
    length = len(body)
    key_re = re.compile(r"\s*([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*")
    while pos < length:
        match = key_re.search(body, pos)
        if not match:
            break
        field_name = match.group(1).lower()
        val_start = match.end()
        if val_start >= length:
            break
        if body[val_start] == "{":
            depth = 1
            cur = val_start + 1
            while cur < length and depth > 0:
                if body[cur] == "{":
                    depth += 1
                elif body[cur] == "}":
                    depth -= 1
                cur += 1
            raw_val = body[val_start + 1 : cur - 1]
            pos = cur
        elif body[val_start] == '"':
            cur = val_start + 1
            while cur < length and body[cur] != '"':
                if body[cur] == "\\" and cur + 1 < length:
                    cur += 2
                    continue
                cur += 1
            raw_val = body[val_start + 1 : cur]
            pos = cur + 1
        else:
            comma = body.find(",", val_start)
            if comma == -1:
                raw_val = body[val_start:]
                pos = length
            else:
                raw_val = body[val_start:comma]
                pos = comma + 1
        fields[field_name] = raw_val.strip()
        while pos < length and body[pos] in " ,\t\r\n":
            pos += 1
    return fields


def _clean_bib_value(raw: str) -> str:
    collapsed = re.sub(r"\s+", " ", raw).strip()
    return collapsed.replace("{", "").replace("}", "")


def _strip_jats_or_html(raw: str | None) -> str | None:
    if not raw:
        return None
    unescaped = html.unescape(raw)
    cleaned = TAG_RE.sub(" ", unescaped)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned or None


def _reconstruct_openalex_abstract(inv_index: dict[str, list[int]] | None) -> str | None:
    if not inv_index:
        return None
    positions: list[tuple[int, str]] = []
    for word, idxs in inv_index.items():
        for idx in idxs:
            positions.append((idx, word))
    if not positions:
        return None
    positions.sort(key=lambda pair: pair[0])
    return " ".join(word for _, word in positions).strip() or None


class HttpScholarlyClient:
    """Live HTTP client for Crossref, OpenAlex, and PubMed/PMC E-utilities."""

    def __init__(self, timeout: float = 20.0, delay_seconds: float = 0.36) -> None:
        self._delay = delay_seconds
        self._client = httpx.Client(
            timeout=timeout,
            follow_redirects=True,
            headers={
                "User-Agent": (
                    "BrukerCatalogueMetadata/1.0 (https://github.com/CoBrALab/bruker-catalogue)"
                )
            },
        )

    def close(self) -> None:
        self._client.close()

    def _request_with_retry(self, url: str) -> httpx.Response | None:
        for attempt in range(2):
            time.sleep(self._delay)
            try:
                resp = self._client.get(url)
            except httpx.HTTPError:
                if attempt == 0:
                    time.sleep(1.0)
                    continue
                return None
            if resp.status_code == 200:
                return resp
            if resp.status_code in (429, 500, 502, 503, 504) and attempt == 0:
                time.sleep(1.2)
                continue
            return None
        return None

    def _get_json(self, url: str) -> dict[str, Any] | None:
        resp = self._request_with_retry(url)
        if resp is None:
            return None
        try:
            data = resp.json()
            return data if isinstance(data, dict) else None
        except json.JSONDecodeError:
            return None

    def _get_text(self, url: str) -> str | None:
        resp = self._request_with_retry(url)
        return resp.text if resp is not None else None

    def fetch_crossref(self, doi: str) -> CrossrefRecord | None:
        data = self._get_json(f"https://api.crossref.org/works/{quote(doi, safe='')}")
        if not data or not isinstance(data.get("message"), dict):
            return None
        msg = data["message"]
        uris: list[str] = []
        for lic in msg.get("license") or []:
            if not isinstance(lic, dict):
                continue
            content_ver = str(lic.get("content-version", "")).lower()
            if content_ver in ("", "vor", "unspecified"):
                url = lic.get("URL")
                if isinstance(url, str) and url.strip():
                    uris.append(url.strip())
        abstract = _strip_jats_or_html(msg.get("abstract"))
        return CrossrefRecord(license_uris=uris, abstract=abstract)

    def fetch_openalex(self, doi: str) -> OpenAlexRecord | None:
        encoded = quote(f"https://doi.org/{doi}", safe="")
        data = self._get_json(f"https://api.openalex.org/works/{encoded}")
        if not data:
            return None
        primary = data.get("primary_location") or {}
        oa_info = data.get("open_access") or {}
        ids = data.get("ids") or {}

        pmid_raw = str(ids.get("pmid") or "")
        pmid = pmid_raw.rstrip("/").rsplit("/", 1)[-1] if pmid_raw else None
        pmcid_raw = str(ids.get("pmcid") or "")
        pmcid = pmcid_raw.rstrip("/").rsplit("/", 1)[-1] if pmcid_raw else None

        oa_url = oa_info.get("oa_url") or primary.get("landing_page_url")
        return OpenAlexRecord(
            primary_license=primary.get("license"),
            oa_url=oa_url if isinstance(oa_url, str) else None,
            abstract=_reconstruct_openalex_abstract(data.get("abstract_inverted_index")),
            pmid=pmid if pmid and pmid.isdigit() else None,
            pmcid=pmcid if pmcid and pmcid.upper().startswith("PMC") else None,
        )

    def fetch_pubmed(self, doi: str | None, pmid: str | None) -> PubMedRecord | None:
        resolved_pmid = pmid
        if not resolved_pmid and doi:
            esearch = self._get_json(
                "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
                f"?db=pubmed&retmode=json&tool=bruker-catalogue&term={quote(doi, safe='')}[DOI]"
            )
            if esearch:
                idlist = (esearch.get("esearchresult") or {}).get("idlist") or []
                if idlist:
                    resolved_pmid = str(idlist[0])
        if not resolved_pmid:
            return None

        xml_text = self._get_text(
            "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
            f"?db=pubmed&retmode=xml&tool=bruker-catalogue&id={quote(resolved_pmid, safe='')}"
        )
        if not xml_text:
            return None

        try:
            root = ET.fromstring(xml_text)
        except ET.ParseError:
            return None

        pmcid: str | None = None
        for aid in root.findall(".//ArticleId"):
            if aid.attrib.get("IdType") == "pmc" and aid.text:
                pmcid = aid.text.strip()
                break

        mesh_terms: list[str] = []
        for desc in root.findall(".//MeshHeading/DescriptorName"):
            if desc.text and desc.text.strip():
                term = desc.text.strip()
                if term not in mesh_terms:
                    mesh_terms.append(term)

        abstract_parts: list[str] = []
        for node in root.findall(".//Abstract/AbstractText"):
            part = "".join(node.itertext()).strip()
            if part:
                label = node.attrib.get("Label")
                abstract_parts.append(f"{label}: {part}" if label else part)
        abstract = " ".join(abstract_parts).strip() or None

        pmc_license_uris: list[str] = []
        pmc_proprietary_notice = False
        if pmcid:
            pmc_xml = self._get_text(
                "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"
                f"?db=pmc&retmode=xml&tool=bruker-catalogue&id={quote(pmcid, safe='')}"
            )
            if pmc_xml:
                try:
                    pmc_root = ET.fromstring(pmc_xml)
                    for lic in pmc_root.findall(".//permissions//license"):
                        for attr_key, attr_val in lic.attrib.items():
                            if attr_key.endswith("href") and attr_val.strip():
                                pmc_license_uris.append(attr_val.strip())
                        for ext in lic.findall(".//ext-link"):
                            for attr_key, attr_val in ext.attrib.items():
                                if attr_key.endswith("href") and attr_val.strip():
                                    pmc_license_uris.append(attr_val.strip())
                    perm_text = " ".join(
                        "".join(p.itertext()) for p in pmc_root.findall(".//permissions")
                    )
                    if PROPRIETARY_NOTICE_RE.search(perm_text):
                        pmc_proprietary_notice = True
                except ET.ParseError:
                    pass

        return PubMedRecord(
            pmid=resolved_pmid,
            pmcid=pmcid,
            mesh_terms=mesh_terms,
            abstract=abstract,
            pmc_license_uris=pmc_license_uris,
            pmc_proprietary_notice=pmc_proprietary_notice,
        )


def _format_attribution(bib: BibRecord, license_uri: str) -> str:
    first_author = bib.author.split(" and ")[0].strip() if bib.author else "Authors"
    journal_part = f", {bib.journal}" if bib.journal else ""
    year_part = f" ({bib.year})" if bib.year else ""
    return f"Abstract from {first_author}{year_part}{journal_part}, licensed under {license_uri}."


def evaluate_publication(
    bib: BibRecord,
    *,
    override: dict[str, Any] | None,
    client: ScholarlyClient,
) -> dict[str, Any]:
    """Resolve metadata, MeSH terms, and license-gated verbatim abstract for one bibkey."""
    crossref = client.fetch_crossref(bib.doi) if bib.doi else None
    openalex = client.fetch_openalex(bib.doi) if bib.doi else None
    initial_pmid = bib.pmid or (openalex.pmid if openalex else None)
    pubmed = client.fetch_pubmed(bib.doi, initial_pmid)

    pmid = (pubmed.pmid if pubmed and pubmed.pmid else None) or initial_pmid
    pmcid = (pubmed.pmcid if pubmed and pubmed.pmcid else None) or (
        openalex.pmcid if openalex else None
    )
    oa_url = openalex.oa_url if openalex else None
    mesh_terms = pubmed.mesh_terms if pubmed else []

    cr_status, cr_uri, _ = classify_license_uris(crossref.license_uris if crossref else [])
    oa_status, oa_uri = classify_openalex_primary_license(
        openalex.primary_license if openalex else None
    )
    pmc_status, pmc_uri, _ = classify_license_uris(pubmed.pmc_license_uris if pubmed else [])
    pmc_prop = bool(pubmed and pubmed.pmc_proprietary_notice)

    license_sources = {
        "crossref": cr_status,
        "openalex_primary": oa_status,
        "pmc_permissions": "proprietary_notice" if pmc_prop else pmc_status,
    }

    override_decision = str(override.get("decision", "")).strip().lower() if override else ""
    override_uri = normalize_license_uri(str(override.get("license_uri", ""))) if override else None
    verified_uri: str | None = None
    license_status = "not_eligible"
    license_conflict = False

    if override_decision == "ineligible":
        license_status = "override_ineligible"
    elif override_uri:
        verified_uri = override_uri
        license_status = "override_cc_by"
    elif not bib.doi and not pmid:
        license_status = "no_doi"
    else:
        statuses = [cr_status, oa_status, pmc_status]
        has_eligible = "eligible" in statuses
        has_conflict_or_ineligible = "conflict" in statuses or "ineligible" in statuses or pmc_prop
        if has_eligible and has_conflict_or_ineligible:
            license_conflict = True
            license_status = "conflict_omitted"
        elif has_eligible:
            verified_uri = pmc_uri or cr_uri or oa_uri
            license_status = (
                "verified_cc0"
                if verified_uri and "publicdomain/zero" in verified_uri
                else "verified_cc_by"
            )

    verbatim_abstract: dict[str, Any] | None = None
    if verified_uri:
        abstract_text: str | None = None
        source_api: str | None = None
        if pubmed and pubmed.abstract:
            abstract_text = pubmed.abstract
            source_api = "pubmed"
        elif crossref and crossref.abstract:
            abstract_text = crossref.abstract
            source_api = "crossref"
        elif openalex and openalex.abstract:
            abstract_text = openalex.abstract
            source_api = "openalex"

        if abstract_text and source_api:
            verbatim_abstract = {
                "text": abstract_text,
                "license_uri": verified_uri,
                "source_api": source_api,
                "attribution_text": _format_attribution(bib, verified_uri),
                "nlm_courtesy_required": source_api in ("pubmed", "pmc"),
            }

    return {
        "bibkey": bib.bibkey,
        "doi": bib.doi,
        "pmid": pmid,
        "pmcid": pmcid,
        "doi_url": f"https://doi.org/{bib.doi}" if bib.doi else None,
        "pubmed_url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/" if pmid else None,
        "pmc_url": f"https://pmc.ncbi.nlm.nih.gov/articles/{pmcid}/" if pmcid else None,
        "oa_url": oa_url,
        "mesh_terms": mesh_terms,
        "license_status": license_status,
        "license_conflict": license_conflict,
        "license_sources": license_sources,
        "verbatim_abstract": verbatim_abstract,
    }


def build_publication_cache(
    bib_path: Path,
    *,
    overrides: dict[str, dict[str, Any]],
    client: ScholarlyClient,
    existing_cache: dict[str, Any] | None = None,
    only_missing: bool = False,
) -> dict[str, Any]:
    """Build the publications-cache.json dictionary from references.bib."""
    records = parse_bibtex_entries(bib_path)
    existing_pubs = (
        existing_cache.get("publications", {}) if isinstance(existing_cache, dict) else {}
    )
    publications: dict[str, Any] = {}
    for rec in records:
        if only_missing and rec.bibkey in existing_pubs and rec.bibkey not in overrides:
            publications[rec.bibkey] = existing_pubs[rec.bibkey]
            continue
        publications[rec.bibkey] = evaluate_publication(
            rec,
            override=overrides.get(rec.bibkey),
            client=client,
        )
    return {
        "schema_version": 1,
        "generated_at": datetime.date.today().isoformat(),
        "publications": publications,
    }


def load_overrides(path: Path) -> dict[str, dict[str, Any]]:
    if not path.is_file():
        return {}
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    if isinstance(raw, dict) and isinstance(raw.get("overrides"), dict):
        return {str(k): v for k, v in raw["overrides"].items() if isinstance(v, dict)}
    return {}


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Refresh data/publications-cache.json.")
    parser.add_argument("--data-dir", type=Path, default=Path("data"))
    parser.add_argument(
        "--only-missing",
        action="store_true",
        help="Skip bibkeys already cached unless present in publications-overrides.yaml.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    data_dir = args.data_dir.resolve()
    bib_path = data_dir / "references.bib"
    overrides_path = data_dir / "publications-overrides.yaml"
    cache_path = data_dir / "publications-cache.json"

    overrides = load_overrides(overrides_path)
    existing = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.is_file() else None
    client = HttpScholarlyClient()
    try:
        cache = build_publication_cache(
            bib_path,
            overrides=overrides,
            client=client,
            existing_cache=existing,
            only_missing=args.only_missing,
        )
    finally:
        client.close()

    cache_path.write_text(json.dumps(cache, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    pubs = cache["publications"]
    conflicts = [k for k, v in pubs.items() if v.get("license_conflict")]
    abstracts = [k for k, v in pubs.items() if v.get("verbatim_abstract")]
    print(
        f"refresh_publications: cached {len(pubs)} records, "
        f"{len(abstracts)} verified CC-BY/CC0 abstracts, {len(conflicts)} license conflict(s)."
    )
    if conflicts:
        print("Conflicts requiring manual audit:", ", ".join(sorted(conflicts)), file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
