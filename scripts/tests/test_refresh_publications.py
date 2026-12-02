"""Tests for scripts/refresh_publications.py at the cache-builder seam."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

from scripts.refresh_publications import (
    CrossrefRecord,
    OpenAlexRecord,
    PubMedRecord,
    build_publication_cache,
)


@dataclass
class FakeScholarlyClient:
    crossref: dict[str, CrossrefRecord]
    openalex: dict[str, OpenAlexRecord]
    pubmed: dict[str, PubMedRecord]

    def fetch_crossref(self, doi: str) -> CrossrefRecord | None:
        return self.crossref.get(doi.lower())

    def fetch_openalex(self, doi: str) -> OpenAlexRecord | None:
        return self.openalex.get(doi.lower())

    def fetch_pubmed(self, doi: str | None, pmid: str | None) -> PubMedRecord | None:
        if doi and doi.lower() in self.pubmed:
            return self.pubmed[doi.lower()]
        if pmid and pmid in self.pubmed:
            return self.pubmed[pmid]
        return None


SAMPLE_BIB = """
@article{ccby2023paper,
  author = {Montrazi, Elton T. and Frydman, Lucio},
  title = {Deuterium metabolic MRI},
  journal = {Scientific Reports},
  year = {2023},
  doi = {10.1038/s41598-023-47301-7}
}

@article{wiley2020closed,
  author = {Smith, Alex},
  title = {Proprietary abstract paper},
  journal = {MRM},
  year = {2020},
  doi = {10.1002/mrm.99999}
}

@article{nc2022paper,
  author = {Jones, Taylor},
  title = {Non-commercial paper},
  journal = {NMR Biomed},
  year = {2022},
  doi = {10.1002/nbm.88888}
}

@article{conflict2017pulseq,
  author = {Layton, Kelvin J. and Zaitsev, Maxim},
  title = {Pulseq framework},
  journal = {MRM},
  year = {2017},
  doi = {10.1002/mrm.26235}
}
"""


def make_fake_client() -> FakeScholarlyClient:
    return FakeScholarlyClient(
        crossref={
            "10.1038/s41598-023-47301-7": CrossrefRecord(
                license_uris=["https://creativecommons.org/licenses/by/4.0/"],
                abstract="CC-BY abstract from Crossref.",
            ),
            "10.1002/mrm.99999": CrossrefRecord(
                license_uris=["http://onlinelibrary.wiley.com/termsAndConditions#vor"],
                abstract="Proprietary Wiley abstract.",
            ),
            "10.1002/nbm.88888": CrossrefRecord(
                license_uris=["https://creativecommons.org/licenses/by-nc/4.0/"],
                abstract="CC-BY-NC abstract that must not be republished.",
            ),
            "10.1002/mrm.26235": CrossrefRecord(
                license_uris=[
                    "http://onlinelibrary.wiley.com/termsAndConditions#vor",
                    "https://creativecommons.org/licenses/by/4.0/",
                ],
                abstract="Conflicting license abstract.",
            ),
        },
        openalex={
            "10.1038/s41598-023-47301-7": OpenAlexRecord(
                primary_license="cc-by",
                oa_url="https://www.nature.com/articles/s41598-023-47301-7",
                abstract="CC-BY abstract from OpenAlex.",
            ),
            "10.1002/mrm.99999": OpenAlexRecord(
                primary_license=None,
                oa_url="https://repo.example.org/preprint",
                abstract="Repository copy abstract must be ignored.",
            ),
            "10.1002/nbm.88888": OpenAlexRecord(
                primary_license="cc-by-nc",
                oa_url="https://example.org/nc",
                abstract="NC abstract.",
            ),
            "10.1002/mrm.26235": OpenAlexRecord(
                primary_license="cc-by",
                oa_url="https://onlinelibrary.wiley.com/doi/10.1002/mrm.26235",
                abstract="Pulseq abstract from OpenAlex.",
            ),
        },
        pubmed={
            "10.1038/s41598-023-47301-7": PubMedRecord(
                pmid="37968574",
                pmcid="PMC10651870",
                mesh_terms=["Magnetic Resonance Imaging", "Deuterium"],
                abstract="CC-BY abstract from PubMed.",
                pmc_license_uris=["https://creativecommons.org/licenses/by/4.0/"],
                pmc_proprietary_notice=False,
            ),
            "10.1002/mrm.99999": PubMedRecord(
                pmid="32000001",
                pmcid=None,
                mesh_terms=["Animals", "Mice"],
                abstract="Copyrighted PubMed abstract.",
                pmc_license_uris=[],
                pmc_proprietary_notice=False,
            ),
            "10.1002/nbm.88888": PubMedRecord(
                pmid="35000002",
                pmcid="PMC9000002",
                mesh_terms=["Brain"],
                abstract="CC-BY-NC PubMed abstract.",
                pmc_license_uris=["https://creativecommons.org/licenses/by-nc/4.0/"],
                pmc_proprietary_notice=False,
            ),
            "10.1002/mrm.26235": PubMedRecord(
                pmid="27271292",
                pmcid="PMC5140748",
                mesh_terms=["Algorithms", "Magnetic Resonance Imaging"],
                abstract="Pulseq abstract from PubMed.",
                pmc_license_uris=[],
                pmc_proprietary_notice=True,
            ),
        },
    )


def test_refresh_caches_verified_cc_by_abstract_and_blocks_proprietary_and_nc(
    tmp_path: Path,
) -> None:
    bib_path = tmp_path / "references.bib"
    bib_path.write_text(SAMPLE_BIB, encoding="utf-8")

    cache = build_publication_cache(bib_path, overrides={}, client=make_fake_client())
    pubs: dict[str, Any] = cache["publications"]

    ccby = pubs["ccby2023paper"]
    assert ccby["pmid"] == "37968574"
    assert ccby["pmcid"] == "PMC10651870"
    assert ccby["mesh_terms"] == ["Magnetic Resonance Imaging", "Deuterium"]
    assert ccby["verbatim_abstract"] is not None
    assert (
        ccby["verbatim_abstract"]["license_uri"] == "https://creativecommons.org/licenses/by/4.0/"
    )
    assert ccby["verbatim_abstract"]["source_api"] == "pubmed"
    assert ccby["verbatim_abstract"]["nlm_courtesy_required"] is True
    assert "attribution_text" in ccby["verbatim_abstract"]

    closed = pubs["wiley2020closed"]
    assert closed["verbatim_abstract"] is None
    assert closed["mesh_terms"] == ["Animals", "Mice"]

    nc = pubs["nc2022paper"]
    assert nc["verbatim_abstract"] is None

    conflict = pubs["conflict2017pulseq"]
    assert conflict["verbatim_abstract"] is None
    assert conflict["license_conflict"] is True


def test_refresh_honors_audited_override_for_license_conflict(tmp_path: Path) -> None:
    bib_path = tmp_path / "references.bib"
    bib_path.write_text(SAMPLE_BIB, encoding="utf-8")
    overrides = {
        "conflict2017pulseq": {
            "license_uri": "https://creativecommons.org/licenses/by/4.0/",
            "verified_date": "2026-12-01",
            "publisher_url": "https://onlinelibrary.wiley.com/doi/10.1002/mrm.26235",
        }
    }

    cache = build_publication_cache(bib_path, overrides=overrides, client=make_fake_client())
    rec = cache["publications"]["conflict2017pulseq"]
    assert rec["license_conflict"] is False
    assert rec["verbatim_abstract"] is not None
    assert rec["verbatim_abstract"]["license_uri"] == "https://creativecommons.org/licenses/by/4.0/"


def test_refresh_honors_audited_ineligible_override_to_clear_conflict(tmp_path: Path) -> None:
    bib_path = tmp_path / "references.bib"
    bib_path.write_text(SAMPLE_BIB, encoding="utf-8")
    overrides = {
        "conflict2017pulseq": {
            "decision": "ineligible",
            "verified_date": "2026-12-02",
            "publisher_url": "https://onlinelibrary.wiley.com/doi/10.1002/mrm.26235",
        }
    }

    cache = build_publication_cache(bib_path, overrides=overrides, client=make_fake_client())
    rec = cache["publications"]["conflict2017pulseq"]
    assert rec["license_conflict"] is False
    assert rec["license_status"] == "override_ineligible"
    assert rec["verbatim_abstract"] is None
