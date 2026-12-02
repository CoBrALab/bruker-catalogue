# Paper Abstract Availability and Licensing Across Scholarly APIs

- **Issue:** [CoBrALab/bruker-catalogue#2](https://github.com/CoBrALab/bruker-catalogue/issues/2)
- **Date audited:** 2026-12-02 (UTC)
- **Scope:** All 55 bibliographic records in `references.bib` (2003–2025) and major preclinical MRI journals across five open scholarly APIs: PubMed (NCBI E-utilities), Europe PMC, Crossref, OpenAlex, and Semantic Scholar.

## Executive Summary

1. **Technical abstract retrieval is nearly complete across open APIs, and 100% after fixing one DOI typo.**
   - Against `references.bib` as written (55 records: 53 with DOIs, 2 with PMIDs only), **PubMed** and **Europe PMC** each retrieve **52/55 (94.5%)** abstracts, **OpenAlex** retrieves **47/55 (85.5%)**, **Semantic Scholar** retrieves **46/55 (83.6%)** (plus **49/55** AI-generated TLDRs), and **Crossref** retrieves **42/55 (76.4%)** after PMID-to-DOI resolution (**40/55**, 72.7% using only DOIs written in `references.bib`).
   - Combining **PubMed (or Europe PMC) + Crossref** or **PubMed (or Europe PMC) + OpenAlex** retrieves **54/55 (98.2%)** abstracts as written.
   - The single record missed by all five APIs (`zhou2020glycogen`) has a typo in its `references.bib` DOI (`10.1073/pnas.1915973117` instead of the valid PNAS DOI `10.1073/pnas.1909921117`). Fixing that DOI raises union abstract coverage to **55/55 (100.0%)** (PubMed/Europe PMC: **53/55, 96.4%**; OpenAlex: **48/55, 87.3%**; Semantic Scholar: **47/55, 85.5%**; Crossref: **43/55, 78.2%**).
2. **Retrievability does not grant republication rights on a public GitHub Pages site.**
   - Every API provider—NCBI/PubMed, PMC, EMBL-EBI (Europe PMC), Crossref/I4OA, OpenAlex, and Semantic Scholar—explicitly states that underlying publisher or author copyright still governs abstract text.
   - OpenAlex releases its metadata under CC0, but distributes abstracts only as `abstract_inverted_index` *"for legal reasons."* Reconstructing that index into verbatim plaintext and publishing it on a static website reproduces the underlying copyrighted text.
   - Across our 55 records, only **13/55 (23.6%)** carry an explicit Creative Commons license on the published version (**9 CC-BY**, **1 CC-BY-NC**, **3 CC-BY-NC-ND**). The other **42/55 (76.4%)** are under proprietary publisher copyright, even though **33** of those 42 are free to read via Green institutional/NIH Author Manuscripts or Bronze publisher access.
3. **Recommended strategy for the Catalogue:**
   - Use **Crossref + OpenAlex + PubMed** at build time (free, no paid keys required) to fetch and cache **factual bibliographic metadata, identifiers (DOI, PMID, PMCID), open-access status, and published-version licenses** for 100% of **Catalogue Entries**. Factual bibliographic metadata is not copyrightable.
   - Write short, original **Catalogue**-authored technical summaries (1–3 sentences) for every **Catalogue Entry** and link directly to the canonical **DOI**, **PubMed**, and **PMC** abstract pages.
   - **Recommended Option A (License-Gated Verbatim Abstracts + Original Summaries):** Render verbatim abstracts *only* for papers whose published version carries a verified open Creative Commons license (with full attribution and license link; keep `CC-BY-NC-ND` strictly unmodified and exclude third-party abstracts from the repository code license). Show only the original **Catalogue** summary plus `"Read abstract on PubMed / DOI"` links for the remaining 76.4%.
   - **Simpler Alternative Option B (Original Summaries + Deep Links Only):** Never store or publish any verbatim publisher abstracts in the repository or on GitHub Pages. This avoids mixed-license tracking (`CC-BY-NC`, `CC-BY-NC-ND`, conflicting Crossref/OpenAlex tags) completely.

---

## 1. Corpus Profile (`references.bib`)

Parsing `references.bib` yielded **55 bibliographic records** (54 `@article`, 1 `@inproceedings`), spanning publication years **2003 to 2025**.

- **Identifiers present in `references.bib`:**
  - `53/55` entries include a `doi` field (`52` valid, `1` broken typo).
  - `5/55` entries include a `PMID` in the `note` field (`3` have both DOI and PMID; `2` have PMID only).
- **Data-quality findings discovered during the audit (for follow-up cleanup, not edited here):**
  - `zhou2020glycogen`: lists invalid DOI `10.1073/pnas.1915973117` (HTTP 404 / not found in all 5 APIs). The valid DOI is `10.1073/pnas.1909921117` (`PMID: 32001509`, `PMC7022182`).
  - `meyer2021pcasl`: lacks a `doi` field (`PMID: 33509036`). Resolved DOI: `10.1177/0271678X20982396`.
  - `lee2024pcasl`: lacks a `doi` field (`PMID: 38355219`). Resolved DOI: `10.1002/nbm.5115`.

### Publisher and Journal Distribution

Wiley and Elsevier together account for **76.4% (42/55)** of all references in the **Catalogue**:

| Publisher | Count | Share | Journals in `references.bib` |
|---|---:|---:|---|
| Wiley | 33 | 60.0% | *Magnetic Resonance in Medicine* (25), *NMR in Biomedicine* (7), *Journal of Magnetic Resonance Imaging* (1) |
| Elsevier BV | 9 | 16.4% | *NeuroImage* (6), *Journal of Magnetic Resonance* (2), *Journal of Computational Science* (1) |
| Springer Nature | 4 | 7.3% | *Scientific Reports* (2), *Nature Communications* (1), *Nature Biomedical Engineering* (1) |
| SAGE Publications | 2 | 3.6% | *Journal of Cerebral Blood Flow & Metabolism* (2) |
| AAAS | 1 | 1.8% | *Science Advances* (1) |
| ACS | 1 | 1.8% | *Journal of the American Chemical Society* (1) |
| National Academy of Sciences | 1 | 1.8% | *Proceedings of the National Academy of Sciences* (1) |
| Wolters Kluwer / Ovid | 1 | 1.8% | *Investigative Radiology* (1) |
| IOP Publishing | 1 | 1.8% | *Physics in Medicine & Biology* (1) |
| Frontiers Media SA | 1 | 1.8% | *Frontiers in Physics* (1) |
| ISMRM | 1 | 1.8% | *Proc. Intl. Soc. Mag. Reson. Med.* (1) |

---

## 2. Empirical API Benchmark Against All 55 Entries

All five APIs were queried programmatically on **2026-12-02 UTC** without API keys (anonymous/public tier) using `curl`.

### 2.1 Retrieval Rates, Metadata Completeness, and Operational Limits

| Metric | PubMed (NCBI E-utilities) | Europe PMC (Articles REST) | Crossref (REST API) | OpenAlex (Works API) | Semantic Scholar (Graph API) |
|---|---|---|---|---|---|
| **Records found (raw `references.bib`)** | 52 / 55 (94.5%) | 52 / 55 (94.5%) | 54 / 55 (98.2%)* | 54 / 55 (98.2%) | 54 / 55 (98.2%) |
| **Records found (corrected PNAS DOI)** | 53 / 55 (96.4%) | 53 / 55 (96.4%) | 55 / 55 (100.0%)* | 55 / 55 (100.0%) | 55 / 55 (100.0%) |
| **Abstracts retrieved (raw)** | **52 / 55 (94.5%)** | **52 / 55 (94.5%)** | 42 / 55 (76.4%)* | 47 / 55 (85.5%) | 46 / 55 (83.6%) |
| **Abstracts retrieved (corrected)** | **53 / 55 (96.4%)** | **53 / 55 (96.4%)** | 43 / 55 (78.2%)* | 48 / 55 (87.3%) | 47 / 55 (85.5%) |
| **Extra summary field** | — | — | — | — | `tldr`: 49/55 raw (50/55 corr.) |
| **Title / Authors / Journal (raw)** | 52 / 52 / 52 | 52 / 52 / 52 | 54 / 54 / 54 | 54 / 54 / 54 | 54 / 54 / 54 |
| **Year / Volume / Pages (raw)** | 52 / 52 / 50 | 52 / 52 / 50 | 53 / 53 / 42 | 54 / 53 / 53 | 53 / 52 / 37 |
| **Identifiers returned** | PMID (52), PMCID (34), DOI | PMID (52), PMCID (34), DOI | DOI (54), ORCID (22) | OA ID, DOI, PMID (52), PMCID (34) | S2 ID, DOI, PMID, PMCID |
| **License / OA metadata** | `<CopyrightInformation>` (42/52); no CC tag | `isOpenAccess` (8/52), `nihAuthMan` (22/52) | `license[]` URLs (52/54) | `oa_status`, `primary_location.license` (13), `best_oa_license` (16) | `openAccessPdf` status/license + disclaimer |
| **Extra enrichment** | MeSH (50/52) | Citation counts (52/52), MeSH, grants | Funders (36/54), citation counts | Citation counts, topics, ROR | Citation counts, AI TLDRs |
| **Auth requirement** | Optional `NCBI_API_KEY`; pass `tool` + `email` | None (no key, no email) | None (`mailto` unlocks polite pool) | Optional free `OPENALEX_API_KEY` | Optional free `S2_API_KEY` |
| **Observed/documented rate limits** | 3 req/s without key; 10 req/s with key | No hard limit stated; keep concurrency low | Public: 5 req/s single, 1 req/s list; Polite: 10 req/s single, 3 req/s list (eff. 2025-12-01) | 100 req/s; single-work `/works/{id}` costs **USD 0** (unlimited free); USD 0.10/day anon or USD 1/day free key for lists/searches | Shared unauthenticated pool (frequent HTTP 429); 1 req/s with key; batch POST supports 500 IDs/call |
| **Abstract format & cleanup needed** | Clean XML; 21/52 structured (`Label="..."`); copyright separated in `<CopyrightInformation>` | Plain text with HTML tags (`<h4>`, `<sub>`) in 28/52; copyright text embedded in 3/52 | JATS XML tags (`<jats:p>`, `<jats:italic>`) in 42/42 | Inverted index (`{word: [pos]}`); 0 reconstruction anomalies across 47 abstracts | Plain text string; no markup cleanup |

\*Crossref requires DOIs. Using only the 53 DOIs present in `references.bib`, Crossref found `52/55` records and `40/55` (72.7%) abstracts. After resolving the 2 PMID-only entries (`meyer2021pcasl`, `lee2024pcasl`) to DOIs via PubMed/Europe PMC, Crossref found `54/55` records and `42/55` (76.4%) abstracts (and `55/55` found / `43/55` abstracts after correcting `zhou2020glycogen`).

### 2.2 Pairwise API Coverage and Gap Analysis

- **PubMed + Crossref** = **54/55 (98.2%) raw**, **55/55 (100.0%) corrected**.
- **PubMed + OpenAlex** = **54/55 (98.2%) raw**, **55/55 (100.0%) corrected**.
- **Europe PMC + Crossref (or OpenAlex)** = **54/55 (98.2%) raw**, **55/55 (100.0%) corrected**.
- **Crossref + OpenAlex (without PubMed/Europe PMC)** = only **47/55 (85.5%) raw**, **48/55 (87.3%) corrected**.

Why each API missed specific entries:

| Journal | N | PubMed | Europe PMC | Crossref | OpenAlex | Semantic Scholar | Gap Cause |
|---|---:|---:|---:|---:|---:|---:|---|
| *Magnetic Resonance in Medicine* | 25 | 25 | 25 | 24 | 25 | 21 | Crossref missed 1 (`layton2017pulseq`); S2 missed 4 older 2003–2009 papers |
| *NMR in Biomedicine* | 7 | 7 | 7 | 7 | 7 | 7 | Complete across all 5 APIs |
| *NeuroImage* | 6 | 6 | 6 | **0** | 2 | 4 | Elsevier deposits 0% abstracts to Crossref; OpenAlex lacked 4/6 |
| *J. Cereb. Blood Flow Metab.* | 2 | 2 | 2 | 2 | 2 | 2 | Complete (after PMID-to-DOI for `meyer2021pcasl`) |
| *Journal of Magnetic Resonance* | 2 | 2 | 2 | **0** | 1 | 2 | Elsevier deposits 0% abstracts to Crossref |
| *Scientific Reports* | 2 | 2 | 2 | 2 | 2 | 2 | Complete |
| *Frontiers in Physics* | 1 | **0** | **0** | 1 | 1 | 1 | Not indexed in MEDLINE/PubMed |
| *Proc. Intl. Soc. Mag. Reson. Med.* | 1 | **0** | **0** | 1 | 1 | 1 | Conference abstract (`10.58530/2022/1713`); not in MEDLINE/PubMed |
| *Journal of Computational Science* | 1 | 1 | 1 | **0** | **0** | 1 | Elsevier (0% Crossref abstracts); absent in OpenAlex |
| *J. Magnetic Resonance Imaging* | 1 | 1 | 1 | **0** | 1 | **0** | `ribot2015sgbssfp` omitted in Crossref & S2 |
| *J. American Chemical Society* | 1 | 1 | 1 | 1 | 1 | **0** | `zeng2016n15cest` lacked abstract in S2 |
| *Nature Biomedical Engineering* | 1 | 1 | 1 | **0** | **0** | 1 | Subscription Springer Nature title; withheld from Crossref/OpenAlex |
| *PNAS* (`zhou2020glycogen`) | 1 | 0 (1*) | 0 (1*) | 0 (1*) | 0 (1*) | 0 (1*) | Broken DOI typo in `references.bib`; all 5 APIs succeed with `10.1073/pnas.1909921117` |
| *Science Advances*, *Nature Comm.*, *Investigative Radiology*, *Phys. Med. Biol.* | 4 | 4 | 4 | 4 | 4 | 4 | Complete across all 5 APIs |

### 2.3 Broader Journal-Level Crossref Coverage (First-Party API Check)

To verify how Crossref scales beyond our initial 55 entries as the **Catalogue** grows, we queried `https://api.crossref.org/journals/{issn}` and `https://api.crossref.org/members/{id}` directly on 2026-12-02, and cross-checked the official Initiative for Open Abstracts (I4OA) publisher roster (`https://i4oa.org/data/publ.txt`):

| Journal (Publisher) | ISSN | Publisher in I4OA? | Crossref Current Abstracts | Crossref Backfile Abstracts | Crossref Current Licenses |
|---|---|---|---:|---:|---:|
| *Magnetic Resonance in Medicine* (Wiley) | `0740-3194` | Yes | 90.9% | 80.7% | 97.4% |
| *NMR in Biomedicine* (Wiley) | `0952-3480` | Yes | 91.2% | 78.6% | 95.0% |
| *Journal of Magnetic Resonance Imaging* (Wiley) | `1053-1807` | Yes | 55.5% | 73.3% | 97.3% |
| *NeuroImage* (Elsevier) | `1053-8119` | **No** | **0.0%** | **0.0%** | 100.0% |
| *Journal of Magnetic Resonance* (Elsevier) | `1090-7807` | **No** | **0.0%** | **0.0%** | 100.0% |
| *Journal of Computational Science* (Elsevier) | `1877-7503` | **No** | **0.0%** | **0.0%** | 100.0% |
| *Science Advances* (AAAS) | `2375-2548` | Yes | 98.1% | 98.9% | **9.5%** |
| *J. American Chemical Society* (ACS) | `0002-7863` | **No** | 17.1% | 1.4% | 97.8% |
| *J. Cereb. Blood Flow Metab.* (SAGE) | `0271-678X` | Yes | 97.8% | 81.2% | 100.0% |
| *Nature Communications* (Springer Nature) | `2041-1723` | **No** | 46.6% | 86.4% | 100.0% |
| *Scientific Reports* (Springer Nature) | `2045-2322` | **No** | 36.7% | 95.2% | 100.0% |
| *Nature Biomedical Engineering* (Springer Nature) | `2157-846X` | **No** | 14.3% | 4.9% | 100.0% |
| *PNAS* (National Academy of Sciences) | `0027-8424` | Yes | 84.8% | 83.9% | 98.8% |
| *Physics in Medicine & Biology* (IOP) | `0031-9155` | Yes | 98.6% | 27.6% | 100.0% |
| *Investigative Radiology* (Wolters Kluwer) | `0020-9996` | **No** | 96.4% | 6.5% | 38.2% |
| *Frontiers in Physics* (Frontiers) | `2296-424X` | Yes | 92.4% | 67.7% | 100.0% |

Key operational takeaways from this check:
- **Crossref alone cannot cover Elsevier MRI journals** (*NeuroImage*, *JMR*, *JOCS* = 0.0% abstracts) or subscription ACS / Springer Nature journals.
- **Crossref `license` fields are incomplete for AAAS**: *Science Advances* deposits license URLs for only 9.5% of current DOIs (`huang2020glucose` has `license: []` in Crossref despite being Gold OA `CC-BY-NC 4.0` in PMC XML and OpenAlex). Always cross-check Crossref `license` with OpenAlex `primary_location.license` and PMC JATS `<permissions>`.
- **Implementation caveats observed live:**
  1. `www.ebi.ac.uk` (Europe PMC) stalled Python `urllib` (HTTP/1.1) reads, whereas `curl` (HTTP/2) succeeded reliably; batching 15–20 DOIs via `OR` queries (`resultType=core&pageSize=100`) completes in seconds. Always inspect the JSON body for `errCode` (Europe PMC returns errors inside HTTP 200 responses).
  2. When parsing PubMed XML (`efetch`), read PMCID strictly from `.//PubmedData/ArticleIdList/ArticleId[@IdType='pmc']`, not `.//ArticleId` (which also matches cited reference IDs).
  3. OpenAlex single-work endpoints (`/works/doi:...` and `/works/pmid:...`) cost `USD 0` (`x-ratelimit-cost-usd: 0`) even without an API key, making them safe for build-time CI enrichment.
  4. Semantic Scholar `POST /graph/v1/paper/batch` retrieved all 55 papers in one call (HTTP 200), but an immediate follow-up unauthenticated call hit HTTP 429 throttling. Do not depend on unauthenticated S2 in CI builds.

---

## 3. Copyright and Terms-of-Service Analysis (Primary Sources)

An academic abstract is an author's original literary prose. Unlike bibliographic facts (authors, title, journal, year, volume, pages, DOI), **an abstract is protected by copyright** held by the author, institution, or publisher (I4OA, `https://i4oa.org/`). Making an abstract free to read on PubMed or machine-accessible through an API does **not** grant third parties the right to republish that abstract on another public website.

### 3.1 API Provider Terms and Copyright Policies

| API / Organization | Primary Policy / Terms | Can You Republish Retrieved Abstracts Verbatim on GitHub Pages? | Required Attribution / Notices |
|---|---|---|---|
| **PubMed / NCBI (NLM)** | [NCBI Policies](https://www.ncbi.nlm.nih.gov/home/about/policies/), [NLM Web Policies](https://www.nlm.nih.gov/web_policies.html), [NLM Terms](https://www.nlm.nih.gov/databases/download/terms_and_conditions.html) | **No blanket permission.** NCBI states verbatim: *"NLM does not claim the copyright on the abstracts in PubMed; however, journal publishers or authors may."* Users are solely responsible for securing copyright permission beyond U.S. Fair Use. | Display *"Courtesy of the U.S. National Library of Medicine"*, do not imply NLM endorsement, make NCBI's copyright notice evident, and state if cached data is not continuously synchronized with NLM. |
| **PubMed Central (PMC)** | [PMC Copyright Notice](https://pmc.ncbi.nlm.nih.gov/about/copyright/) | **Only PMC Open Access Subset with an explicit permissive license** (e.g., CC-BY / CC0 / U.S. Gov public domain). **Author Manuscripts** (NIHMS) and non-OA free articles remain protected by standard copyright (*"free to read, text mine, and for other uses consistent with the principles of Fair Use"*). | Follow each article's `<license>` statement; cite original authors and source. Systematic web scraping outside PMC OAI-PMH / FTP / Cloud Service is prohibited. |
| **Europe PMC (EMBL-EBI)** | [EMBL-EBI Terms of Use](https://www.ebi.ac.uk/about/terms-of-use/) | **No blanket permission.** EMBL-EBI adds no extra restrictions of its own, but states: *"The original data may be subject to rights claimed by third parties, including... copyright... It is the responsibility of users... to ensure that their exploitation of the data does not infringe any of the rights of such third parties."* | Attribute EMBL-EBI / Europe PMC per good scientific practice; verify per-article license (do **not** treat `isOpenAccess="Y"` alone as CC-licensed—see Section 3.3). |
| **Crossref & I4OA** | [Crossref REST API Docs](https://www.crossref.org/documentation/retrieve-metadata/rest-api/), [I4OA](https://i4oa.org/), [I4OA FAQs](https://i4oa.org/faqs.html) | **Metadata: Yes (no copyright). Abstracts: Only if the article's license permits republication.** Crossref states: *"almost none of the metadata is subject to copyright, and you may use it for any purpose. Some abstracts contained in the metadata may be subject to copyright by publishers or authors."* I4OA explicitly confirms: *"third parties are not permitted to republish the text of an abstract unless the license under which it is originally published permits such republication."* | Standard bibliographic citation; respect underlying article license. |
| **OpenAlex** | [OpenAlex Pricing & Licensing](https://help.openalex.org/access/pricing/), [OpenAlex Works Attributes](https://help.openalex.org/data/works/attributes/) | **Metadata: Yes (CC0). Reconstructed abstracts: No blanket permission.** OpenAlex releases its dataset under CC0, but explicitly warns on `abstract_inverted_index`: *"OpenAlex does not ship plaintext abstracts for legal reasons; reconstruct the abstract from the index."* OpenAlex's CC0 waiver covers only OpenAlex's database compilation, not publishers' underlying copyright in the reconstructed abstract prose. | Attribution to OpenAlex (`"Data from OpenAlex (openalex.org), CC0"`) is welcome but not legally required for CC0 metadata; underlying article copyright still governs any reconstructed abstract text. |
| **Semantic Scholar (AI2)** | [Semantic Scholar API License Agreement](https://www.semanticscholar.org/product/api/license) (updated 2023-05-17) | **Restricted.** S2 Data carries `CC BY-NC` or `ODC-BY` data licenses, and AI2 states: *"any underlying Third Party Content may be subject to separate license terms by the respective third party owner. Licensee agrees to use S2 Data in compliance with the S2 Data Licenses and the licenses that govern any Third Party Content."* Prohibits infringing third-party rights or removing legal notices. | Mandatory attribution to *"Semantic Scholar"* on public websites and citation to *The Semantic Scholar Open Data Platform* in publications. |

### 3.2 Publisher Realities Across Preclinical MRI Journals

1. **Wiley (*Magnetic Resonance in Medicine*, *Journal of Magnetic Resonance Imaging*, *NMR in Biomedicine* — 33/55 entries):**
   - Wiley joined I4OA in 2022 and deposits abstracts to Crossref for most MRM/NMR in Biomedicine articles (`~91%` current).
   - However, **29 of our 33 Wiley papers** carry no Creative Commons license on the published version: they are subscription, Bronze, or Green articles whose Crossref license URL typically points to `http://onlinelibrary.wiley.com/termsAndConditions#vor` (standard Wiley copyright, owned by ISMRM or Wiley; PubMed `<CopyrightInformation>` explicitly lists `© ... International Society for Magnetic Resonance in Medicine` or `© ... John Wiley & Sons Ltd.`). Under Wiley's standard Copyright Transfer Agreement, only the *original authors* may reuse their own unmodified abstract non-commercially; third-party republication outside open-access licenses or fair use requires permission (via RightsLink).
   - Only **4/33 Wiley entries** (`layton2017pulseq`, `yon2020dtdspen`, `soustelle2023qmt`, `perlman2023mrfreview`) have hybrid `CC-BY` status (and `layton2017pulseq` has conflicting Crossref/PubMed vs. OpenAlex metadata that requires checking the publisher landing page).
2. **Elsevier (*NeuroImage*, *Journal of Magnetic Resonance*, *Journal of Computational Science* — 9/55 entries):**
   - Elsevier is **not** an I4OA member and deposits **0.0% abstracts** to Crossref for all three titles.
   - *NeuroImage* transitioned to Gold Open Access (typically `CC-BY 4.0` or `CC-BY-NC-ND 4.0`) in recent years (`hertanu2023cuprizone` is `CC-BY-NC-ND 4.0`), and some older articles paid hybrid OA (`andersson2016eddy` is `CC-BY 4.0`, `topgaard2017mddmri` is `CC-BY-NC-ND 4.0`).
   - The remaining **6/9 Elsevier papers** carry proprietary Elsevier copyright (`Copyright © ... Elsevier Inc. All rights reserved.`) and Crossref STM Article Sharing Framework policy DOIs (`10.15223/policy-004` through `policy-045`) plus `elsevier.com/tdm/userlicense/1.0/`. They cannot be republished verbatim without permission.
3. **AAAS (*Science Advances* — 1/55 entries):**
   - *Science Advances* is Gold Open Access; authors choose `CC-BY 4.0` or `CC-BY-NC 4.0`.
   - Our entry (`huang2020glucose`) is `CC-BY-NC 4.0` (verified in PMC XML `PMC7220384` and OpenAlex; omitted in Crossref). Non-commercial academic display with attribution is permitted; commercial reuse is not.
4. **ACS (*Journal of the American Chemical Society* — 1/55 entries):**
   - ACS is **not** an I4OA member (`17.1%` current / `1.4%` backfile Crossref abstracts).
   - Our entry (`zeng2016n15cest`) is subscription-only (`oa_status: closed`), carrying STM policy DOIs (`10.15223/policy-029`, `policy-037`, `policy-045`) in Crossref. ACS's 400-word extract rule applies to *authors*, not third-party web indexes.
5. **Other publishers in `references.bib`:**
   - **Springer Nature** (4 entries): *Nature Communications* (1) and *Scientific Reports* (2) are Gold OA `CC-BY 4.0`. *Nature Biomedical Engineering* (`perlman2022mrfdl`) is subscription (`© 2021. The Author(s), under exclusive licence to Springer Nature Limited.`).
   - **Frontiers** (*Frontiers in Physics*, 1 entry): Gold OA `CC-BY 4.0`.
   - **Wolters Kluwer** (*Investigative Radiology*, 1 entry): `trotier2022csmp2rage` is hybrid `CC-BY-NC-ND 4.0`.
   - **SAGE** (*JCBFM*, 2), **IOP** (*Phys. Med. Biol.*, 1), **PNAS** (1, corrected), and **ISMRM Proceedings** (1): all 5 carry proprietary or non-CC publisher licenses.

### 3.3 Exact License Audit Across All 55 Entries (and API Metadata Traps)

| Published-Version License Category | Count | Share | Verbatim Display on Non-Commercial GitHub Pages? | Entries |
|---|---:|---:|---|---|
| **CC-BY** (3.0 / 4.0) | 9* | 16.4% | **Yes**, with attribution + license link | `chen2020phosphocreatine`, `montrazi2023dmi`, `dealmeidamartins2018dr`, `narvaez2022mmd`, `yon2020dtdspen`, `perlman2023mrfreview`, `soustelle2023qmt`, `andersson2016eddy`, `layton2017pulseq`* |
| **CC-BY-NC** (4.0) | 1 | 1.8% | **Yes (non-commercial only)**, with attribution + license link; exclude from MIT/CC-BY blanket license | `huang2020glucose` |
| **CC-BY-NC-ND** (4.0) | 3 | 5.5% | **Yes (non-commercial, unmodified verbatim only)**, with attribution + license link; exclude from blanket license | `trotier2022csmp2rage`, `hertanu2023cuprizone`, `topgaard2017mddmri` |
| **Proprietary / All-Rights-Reserved** (incl. Green NIH Author Manuscripts, Bronze free-to-read, Closed, ISMRM, corrected PNAS) | **42** | **76.4%** | **No.** Do not republish verbatim without permission; use original summary + DOI/PubMed link | All remaining 42 entries (including `zhou2020glycogen` once corrected) |

\*`layton2017pulseq` (`10.1002/mrm.26235`) is marked `hybrid` / `cc-by` in OpenAlex, but Crossref lists only Wiley's legacy `termsAndConditions` and PubMed lists `© 2016 International Society for Magnetic Resonance in Medicine.` Verify on the publisher landing page before republishing verbatim.

**Three critical automated-gating traps uncovered by our live audit:**
1. **Never gate on `is_oa == true` (OpenAlex) or `isOpenAccess == true` (Semantic Scholar):** `46/55 (83.6%)` entries (corrected) have `is_oa: true`, but **33 of those 46** are **Green** (18, including 22 total NIH Author Manuscripts in PMC) or **Bronze** (15, free-to-read on publisher sites without an open license). None of those 33 grant Creative Commons republication rights.
2. **Never gate on Europe PMC `isOpenAccess == "Y"` alone:** Europe PMC flags `perlman2022mrfdl` (`PMC9091056`) as `isOpenAccess: "Y"`, yet its PMC JATS `<permissions>` block contains Springer Nature's custom non-CC Author Manuscript reuse notice (*"Reprints and permissions information is available at www.nature.com/reprints"*), not a Creative Commons license.
3. **Never gate on `best_oa_location.license` (repository version) instead of `primary_location.license` (published version):** `andersson2016outlier` has a `cc-by-nd` tag on an institutional repository copy in OpenAlex (`best_oa_location`), while the published Elsevier version has no CC license. Gate strictly on the **published version's explicit CC license URI** (matching `creativecommons.org/licenses/by*` or `cc0`).

---

## 4. Recommended Architecture for `CoBrALab/bruker-catalogue`

### 4.1 Build-Time Metadata Pipeline

Run a deterministic, build-time Python script (caching public bibliographic metadata JSON in the repository or CI build cache; **never** commit private **Local Mirror** files or unapproved **Research Group** email addresses):

1. **Primary metadata & license discovery — Crossref + OpenAlex (both free, no key required for `<1,000` entries):**
   - Resolve any PMID-only entries to DOIs first via PubMed (`efetch`) or OpenAlex (`/works/pmid:{pmid}`).
   - Fetch factual bibliographic fields (title, authors, journal, year, volume, issue, pages, DOI, citation counts, OA status, OA PDF URL) and license URIs from Crossref (`/works/{doi}`) and OpenAlex (`/works/doi:{doi}`, cost `USD 0`).
2. **Biomedical identifier & open-abstract fallback — PubMed (`esearch` + single batched `POST efetch` XML) or Europe PMC (batched `OR` queries):**
   - Resolve `PMID` and `PMCID` for deep linking (`https://pubmed.ncbi.nlm.nih.gov/<PMID>/`, `https://pmc.ncbi.nlm.nih.gov/articles/<PMCID>/`).
   - Fetch abstract text **only** for entries passing the explicit Creative Commons license gate (below). Prefer PubMed XML over Europe PMC when both exist because PubMed keeps `<CopyrightInformation>` separate from `<AbstractText>` and preserves structured section labels cleanly.
   - Avoid relying on Semantic Scholar in CI builds due to unauthenticated HTTP 429 limits, mandatory S2 branding attribution, and `CC BY-NC` / `ODC-BY` data license terms.

### 4.2 Public Website Display Strategy (GitHub Pages)

| Option | What Is Displayed on GitHub Pages | Legal Risk | Implementation Effort | Recommendation |
|---|---|---|---|---|
| **Option A: License-Gated Verbatim Abstracts + Original Summaries** | - **100% of Catalogue Entries:** full bibliographic citation, OA/license badge, direct **DOI / PubMed / PMC** links, and a 1–3 sentence **original technical summary** authored for the **Catalogue**.<br>- **Verified CC-licensed entries only (up to 13/55, or 8–9/55 if restricted to `CC-BY`):** collapsible verbatim abstract with mandatory author, DOI, and license URI attribution (plus `"Courtesy of the U.S. National Library of Medicine"` if sourced from PubMed).<br>- **Proprietary entries (42/55):** original summary + `"Read abstract on PubMed / DOI"` button only. | **Low** (explicit license compliance; isolate any `CC-BY-NC`/`ND` text from the project's main license). | Moderate (strict CC-URI gate + attribution template + per-entry summaries). | **Recommended** if displaying abstracts for open-licensed papers adds user value. Restricting verbatim display to **`CC-BY` only** (8–9/55) keeps the project compatible with permissive open-source/CC-BY reuse. |
| **Option B: Original Summaries + Deep Links Only (Zero Verbatim Abstracts)** | - **100% of Catalogue Entries:** full bibliographic citation, OA badge, direct **DOI / PubMed / PMC** links, and a 1–3 sentence **original technical summary** tailored to Bruker ParaVision users (contrast mechanism, target anatomy, acquisition method).<br>- **0 verbatim abstracts** stored in Git or rendered on GitHub Pages. | **Lowest** (zero third-party prose copyright or mixed-license tracking). | Low (consistent UI for every **Catalogue Entry**; no markup stripping or license edge cases). | **Strong alternative**—especially because 76.4% of entries cannot show verbatim abstracts anyway, so a uniform original-summary + `"Read abstract on PubMed"` design is cleaner and more consistent for readers. |
| **Option C: Mirror All 55 Abstracts (Static Build or Client-Side Runtime Fetch)** | Full abstracts shown for all 55 papers via PubMed/Europe PMC/OpenAlex/S2. | **High / Non-Compliant.** Republishes 42 proprietary copyrighted abstracts verbatim against NCBI, PMC, EMBL-EBI, Crossref/I4OA, and S2 notices; client-side fetching adds CORS/rate-limit fragility without eliminating copyright exposure. | High maintenance & takedown risk. | **Do not use.** |

### 4.3 Concrete Next Steps Before Implementation

1. Fix `zhou2020glycogen` DOI (`10.1073/pnas.1915973117` -> `10.1073/pnas.1909921117`) and backfill resolved DOIs for `meyer2021pcasl` (`10.1177/0271678X20982396`) and `lee2024pcasl` (`10.1002/nbm.5115`) in `references.bib`.
2. Decide between **Option A** (CC-BY-only or CC-any license-gated verbatim abstracts + original summaries) and **Option B** (original **Catalogue**-authored technical summaries + DOI/PubMed/PMC deep links everywhere).
3. If choosing Option A, enforce a build-time allowlist that requires **both** a recognized published-version Creative Commons URI (`https://creativecommons.org/licenses/by/...`) **and** explicit attribution metadata before writing an abstract into the generated site data, and manually verify `layton2017pulseq` (`10.1002/mrm.26235`) on Wiley Online Library.

---

## Primary Sources Cited

1. **NCBI Website and Data Usage Policies and Disclaimers** — https://www.ncbi.nlm.nih.gov/home/about/policies/ (accessed 2026-12-02)
2. **National Library of Medicine Web Policies (Copyright)** — https://www.nlm.nih.gov/web_policies.html (accessed 2026-12-02)
3. **National Library of Medicine Terms and Conditions** — https://www.nlm.nih.gov/databases/download/terms_and_conditions.html (accessed 2026-12-02)
4. **PubMed Central (PMC) Copyright Notice** — https://pmc.ncbi.nlm.nih.gov/about/copyright/ (last modified 2025-09-09; accessed 2026-12-02)
5. **EMBL-EBI Terms of Use (governs Europe PMC)** — https://www.ebi.ac.uk/about/terms-of-use/ (accessed 2026-12-02)
6. **Crossref REST API Documentation** — https://www.crossref.org/documentation/retrieve-metadata/rest-api/ (accessed 2026-12-02)
7. **Crossref Abstracts Best Practices & JATS Markup Guide** — https://www.crossref.org/documentation/principles-practices/best-practices/abstracts/ and https://www.crossref.org/documentation/schema-library/markup-guide-metadata-segments/abstracts/ (accessed 2026-12-02)
8. **Crossref REST API Rate-Limit Changes (effective 2025-12-01)** — https://www.crossref.org/blog/announcing-changes-to-rest-api-rate-limits/ (published 2025-11-05; accessed 2026-12-02)
9. **Initiative for Open Abstracts (I4OA), FAQs, and Official Publisher Roster** — https://i4oa.org/, https://i4oa.org/faqs.html, and https://i4oa.org/data/publ.txt (accessed 2026-12-02)
10. **OpenAlex Works Attributes (`abstract_inverted_index`)** — https://help.openalex.org/data/works/attributes/ (accessed 2026-12-02)
11. **OpenAlex Pricing, CC0 Data License, and Example Costs** — https://help.openalex.org/access/pricing/ and https://help.openalex.org/access/example-costs/ (updated Nov 2026; accessed 2026-12-02)
12. **Semantic Scholar API License Agreement** — https://www.semanticscholar.org/product/api/license (updated 2023-05-17; accessed 2026-12-02)
13. **First-Party API Endpoints Audited Live (2026-12-02 UTC):**
    - `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/{esearch,efetch}.fcgi`
    - `https://www.ebi.ac.uk/europepmc/webservices/rest/search`
    - `https://api.crossref.org/works/{doi}`, `/journals/{issn}`, and `/members/{id}`
    - `https://api.openalex.org/works/doi:{doi}` and `/works/pmid:{pmid}`
    - `https://api.semanticscholar.org/graph/v1/paper/batch`
