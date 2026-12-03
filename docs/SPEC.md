# Bruker ParaVision MRI Catalogue Specification

### **1. Overview.**

**1.1 Purpose.** The Bruker ParaVision MRI Catalogue is a static web application and structured metadata repository that indexes Bruker ParaVision MRI pulse sequences, protocols, software and tools, frameworks and templates, reference datasets, and hardware and CAD designs. It replaces local Markdown files (`CATALOG.md` and `catalog/*/README.md`) with a schema-validated public repository and searchable GitHub Pages site (`https://cobralab.github.io/bruker-catalogue/`). Preclinical MRI researchers use it to locate acquisitions, software, reference datasets, hardware designs, verified citations, and author access instructions without hosting proprietary binaries or unapproved contact emails.

**1.2 Target Setting.** Preclinical MRI researchers, sequence developers, facility staff, and trainees operate Bruker BioSpec and PharmaScan scanners running ParaVision 5, 6, 7, and 360 across varied field strengths and nuclei. Upstream authors distribute resources through public GitHub repositories, Zenodo or OSF archives, institutional webpages, login-gated Bruker PCI-Community forum threads, and private request-only agreements governed by Bruker licensing and institutional transfer rules. Maintainers keep an unpublished local reference mirror (`binaries/`) for verification and handle community submissions, corrections, and takedown requests on public GitHub Issues without operating server infrastructure.

**1.3 Core Requirements.**

- **R1:** A researcher can find Bruker ParaVision MRI pulse sequences, protocols, software and tools, frameworks and templates, reference datasets, and hardware and CAD designs through text search and multi-dimensional filters, and inspect verified metadata, access steps, and formatted citations.
- **R2:** An author or research group controls whether their email address appears publicly and can remove their email address or an entire entry promptly on request.
- **R3:** No proprietary sequence binary, private source code, unpublished local reference file, or unapproved email address reaches the public Git repository or the published static site.
- **R4:** Published entry summaries and verbatim paper abstracts comply with publisher copyright and Creative Commons reuse licenses.
- **R5:** Researchers and maintainers can submit new entries, report corrections or broken links, and keep catalogue metadata accurate over time without operating a backend server.
- **R6:** Visitors can browse the catalogue, follow deep links, export citations, and share filtered views with no user accounts, tracking cookies, or third-party analytics.

**1.4 Out of Scope.**

- **Binary or private source redistribution:** Hosting, mirroring publicly, or redistributing Bruker ParaVision sequence binaries, proprietary Bruker vendor headers, or private source code.
- **Automated email sending:** Sending author outreach emails programmatically; maintainers send drafted outreach messages manually outside the repository.
- **Backend infrastructure:** Server-side databases, dynamic APIs, authentication accounts, or third-party analytics services.
- **General biological study cohorts:** Indexing disease or biological study datasets that do not serve as reference, phantom, or software validation datasets.
- **Non-Bruker or non-MRI resources:** Indexing new clinical-only or non-Bruker tools, analytical TopSpin NMR code, mass spectrometry or optical spectroscopy tools, or artifact-free journal articles that share no code, protocol, parameter specification, reference dataset, or request channel.

### **2. Axioms.**

- **A1. Private mirror isolation:** No file, code excerpt, or filesystem path from the unpublished local reference collection enters tracked repository files or public site output (R3).
- **A2. Explicit email consent:** A contact email address appears in tracked repository files and public site output only while its owner holds recorded approval (R2).
- **A3. Prompt removal and permanent suppression:** A verified author request removes a contact email address or an entire entry from public publication within seven calendar days and prevents future sweeps from re-indexing a removed entry (R2).
- **A4. Copyright-safe abstracts:** Every published entry presents an original technical summary and primary scholarly links, while verbatim paper abstracts appear only for published works carrying verified open reuse licenses (R4).
- **A5. Static self-contained delivery:** Every public page, search filter, and citation export operates from static assets with no backend server, user account, or third-party tracking beacon (R6).
- **A6. Validated single source of truth:** Every published entry page, search record, and citation export derives from structured source data that satisfies schema, referential, and leak validation before deployment (R1).
- **A7. Primary-source fidelity:** Every factual attribute and bibliographic citation on a published entry matches a verified primary source or states its unknown status explicitly (R5).

### **3. Catalogue Data Model and Inclusion Scope.**

**3.1 Core Domain Model.** The **Catalogue** is the curated collection of indexed Bruker ParaVision MRI resources stored under `data/` and published on the static website. Each indexed resource is a **Catalogue Entry** stored in its own flat YAML file at `data/entries/<id>.yaml`, where `<id>` is an immutable lowercase kebab-case slug matching `[a-z0-9-]+` and identical to the filename stem. Legacy row numbers (`#1` through `#54`, `T01` through `T21`, `P01` through `P03`) are excluded from public slugs, data fields, and URLs.

Each Catalogue Entry belongs to one or more **Research Groups** defined in `data/groups.yaml` as laboratories, principal investigators, or organizations that develop or distribute resources. Each Research Group record requires `id`, `name`, `institution`, and `country`, with optional fields `short_name`, `city`, `ror_id`, `homepage_url`, `portal_url`, and `notes`. Unaffiliated solo contributors attach to the `independent-contributors` Research Group record; individual author attribution is described in 4.1 and 5.1. Public umbrella or index repositories are recorded as Research Group `portal_url` values rather than standalone Catalogue Entries.

**3.2 Multi-Label Entry Categories.** Every Catalogue Entry carries a non-empty, duplicate-free `categories` array whose elements belong to the closed set of six **Entry Categories**:

- **Pulse Sequence (`pulse_sequence`):** A custom Bruker ParaVision MRI user method (open download or request-to-access) that runs on a scanner to acquire data.
- **Protocol (`protocol`):** A ParaVision scan program, parameter file, waveform file set, or reproducible parameter specification built on stock or custom Pulse Sequences.
- **Software & Tools (`software`):** Software, scripts, or utilities that reconstruct, process, fit, analyze, convert, read, view, check quality of, or support data from custom Pulse Sequences or stock Bruker ParaVision acquisitions.
- **Framework & Template (`framework_template`):** A sequence-development scaffold, pulse-sequence simulator or verifier, or hardware-independent pulse-programming tool.
- **Reference Dataset (`reference_dataset`):** A phantom, official Bruker standard, or benchmark Bruker ParaVision MRI dataset used to validate software, test readers or converters, or benchmark reconstruction methods.
- **Hardware & CAD (`hardware_cad`):** A physical design, 3D-printable CAD model, RF coil design, animal holder or cradle, phantom design, or custom trigger and rig specification built for Bruker MRI systems.

Hybrid resources carry every applicable Entry Category in `categories`. Granular sub-role tags are described in 3.4.

**3.3 Inclusion and Exclusion Boundaries.** A candidate resource qualifies as a Catalogue Entry when it belongs to at least one Entry Category (3.2), targets Bruker ParaVision MRI acquisitions or Bruker MRI hardware, and provides at least one public download, reproducible parameter specification, or explicit access-request channel. Peer-reviewed journal DOIs are not required when a usable public artifact, specification, or request channel exists.

The following candidate classes are included in the Catalogue:

- **Bruker I/O and utility software:** Active raw Bruker converters, readers, viewers, QC tools, pre-acquisition design or monitoring utilities, and inline PCI-Community utility scripts or templates under `software`.
- **Stock-sequence and recon-only software:** Bruker-native quantitative reconstruction, processing, and analysis toolboxes for stock or custom ParaVision sequences, and reconstruction repositories whose underlying custom sequence is unshared, recording the missing sequence as an upstream caveat. Entry schema fields are described in 3.4.
- **PCI-Community shares and parameter protocols:** Substantive offer-on-request entries, official login-gated Bruker standard datasets, downloadable `.PvProtocols` or waveform archives, consensus protocol repositories, and reproducible parameter-only forum write-ups.
- **Official Bruker manufacturer resources:** Official Bruker BioSpin login-gated PCI-Community portal pages for ParaVision release and patch archives, DICOM Export Conformance Statements, the ParaVision 360 feature updates matrix, BioSpec/PharmaScan/Maxwell and MRI RF coil user manuals, official MRI application notes, and ParaVision training or workflow guides, indexed strictly as metadata links without mirroring or redistributing proprietary vendor files.
- **Bruker Hardware & CAD designs:** 3D-printable animal holders, cradles, cranial mounts, phantom designs, RF coil designs, and custom trigger or rig designs for Bruker MRI systems.
- **Legacy continuity benchmark:** Existing `CRMSB/PAPER_MP2RAGE_CS` remains indexed as a Siemens reference platform (platform values are described in 3.4), with its paired Siemens Zenodo record (`5059979`) linked on that entry rather than promoted standalone.

The following candidate classes are excluded from the Catalogue:

- **Non-Bruker or vendor-agnostic software:** Clinical-first, Siemens-only, Varian-only, pharmacokinetic-only, or vendor-agnostic toolboxes without Bruker ParaVision integration, and study-specific code snapshots superseded by a canonical upstream toolbox.
- **Biological study cohorts:** General disease, aging, or experimental animal cohort imaging datasets that do not serve as validation or benchmark Reference Datasets.
- **Artifact-free publications:** Journal articles or conference abstracts that share no code, binary, protocol, reproducible parameter table, Reference Dataset, or request channel.
- **Non-MRI or proprietary vendor dumps:** Analytical TopSpin NMR code, mass spectrometry, FTIR, or EPR tools, unrelated name collisions containing `"ParaVision"`, and raw uploads of proprietary Bruker vendor include headers.

**3.4 Entry Schema and Controlled Vocabularies.** Canonical schemas reside under `data/schema/` as JSON Schema Draft 2020-12 files (`entry.schema.json`, `groups.schema.json`, `contacts.schema.json`, `vocabularies.schema.json`) with `additionalProperties: false`. Every `data/entries/<id>.yaml` file requires twelve fields: `id`, `title`, `categories`, `summary`, `research_group_ids`, `modalities`, `platforms`, `paravision_support`, `field_strength`, `access`, `licensing`, and `last_verified` formatted as `YYYY-MM-DD`. Optional fields on `data/entries/<id>.yaml` are `short_name`, `included_methods`, `nuclei`, `readouts`, `species_anatomy`, `tags`, `usage_notes`, `strengths`, `limitations`, `install_notes`, `known_upstream_caveats`, `distributions`, `contact_ids`, `contact_visibility_overrides`, `family_id`, `relations`, and `citations`. Citation objects are described in 4.1, and `contact_ids` and `contact_visibility_overrides` are described in 5.1.

Structured technical fields follow closed JSON Schema enums:

- **ParaVision support (`paravision_support`):** Non-empty array of objects containing required `generation` and `status` plus optional `versions`, `subversions`, `os_target`, and `notes`. `generation` is one of `pv5`, `pv6`, `pv7`, `pv360`, `hardware_independent`, or `unspecified`; `status` is one of `tested`, `partial`, `experimental`, `data_reader_only`, or `unknown`; optional `subversions` holds normalized PV360 tokens (`pv360.1`, `pv360.2`, `pv360.3.1`, `pv360.3.2`, `pv360.3.3`, `pv360.3.5`, `pv360.3.6`, `pv360.3.7`, or `pv360.unspecified`).
- **Field strength (`field_strength`):** Object containing required `status` plus optional `values_tesla`, `range_tesla`, `calibration_warning`, and `hardware_notes`, where `status` is one of `verified`, `inferred`, `universal`, or `unspecified`.
- **Access (`access`):** Object containing required `mode` and `instructions` plus optional `request_channels`, `delivery_method`, `requires_eula`, and `requires_pci_account`. `mode` is one of `open_download`, `open_with_agreement`, `request_access`, or `login_gated_forum`; `request_channels` values belong to `direct`, `web_form`, `email`, `github_discussion`, `github_issue`, `pci_forum`, or `transfer_office`; `delivery_method` is one of `public_repo`, `direct_archive`, `private_github_repo`, `email_archive`, `forum_attachment`, or `zenodo_osf`.
- **Licensing (`licensing`):** Object containing required `code_license` and `sequence_terms` plus optional `acknowledgement_text` and `notes`. `code_license` is one of `MIT`, `GPL-3.0-only`, `Apache-2.0`, `BSD-3-Clause`, `AGPL-3.0-only`, `CC-BY-4.0`, `custom`, `NONE`, or `UNAUDITED`; `sequence_terms` is one of `open_source`, `bruker_pci`, `eula_required`, `transfer_agreement_required`, `evaluation_only`, `proprietary_private`, or `not_applicable`.
- **Platforms (`platforms`):** Non-empty array with values from `bruker_paravision`, `pulseq_hardware_independent`, `siemens_reference`, or `varian_agilent`.
- **Nuclei (`nuclei`):** Optional array with values from `1H`, `2H`, `13C`, `15N`, `19F`, `23Na`, `31P`, `129Xe`, or `multi_nuclear`.
- **Relations (`relations`):** Optional array of objects containing `target_id`, `type`, and optional `notes`, where `type` is one of `supersedes`, `pv_port_of`, `variant_of`, `alternative_to`, `reconstructs`, `processes`, `designs_waveforms_for`, `calibrates_for`, or `validates`, alongside optional `family_id` grouping sibling lineages.

Curated extensible vocabularies live in `data/vocabularies.yaml` with lowercase snake_case slugs, display labels, optional compact card labels (`short_label`), and optional search `aliases`, covering `modalities` (15 initial terms), `readouts` (12 initial terms), `species_anatomy` (16 initial terms), and `tags` (technical keywords plus role tags `reconstruction`, `analysis`, `converter_reader`, `viewer`, `qc`, `utility_script`, `waveform_design`, `physio_monitoring`, `rf_shape_library`, `validation_fixture`, `cad_model`, `rf_coil`, `animal_holder`, and `trigger_rig`).

**3.5 Distributions and Upstream Lifecycle.** A **Distribution** is an upstream repository, download archive, webpage, or forum post recorded in an entry's `distributions` array through which visitors obtain that Catalogue Entry. Multiple Distributions can belong to one Catalogue Entry, and multiple Catalogue Entries can share one Distribution. Each Distribution object carries required `role`, `url`, and `reachability` (`public`, `network_restricted_403`, or `login_gated`), plus optional `status` (`active`, `archived`, or `unavailable`, defaulting to `active`) and `notes`. Private GitHub repository URLs returning HTTP `404` to public visitors are omitted from `distributions`. Those entries set `access.delivery_method` to `private_github_repo` (3.4), and they link only the public Research Group `portal_url` or instructions page (3.1).

When an upstream Distribution changes state, maintainers update `data/entries/<id>.yaml` according to its state:

- **Renamed or redirected:** Replace `url` with the canonical upstream URL and update `last_verified` (3.4).
- **Archived upstream:** Keep the Catalogue Entry listed, set `distributions[].status` to `archived` with an explanatory note, and link any successor via `relations` using `supersedes` (3.4).
- **Permanently unavailable (`404` or `410`) with a published anchor:** Keep the Catalogue Entry listed, set `distributions[].status` to `unavailable`, render a visible warning badge on the entry page, and retain citations and Research Group access instructions.

**3.6 Schema and Referential Validation.** `scripts/validate.py` validates every file under `data/` against `data/schema/*.schema.json`, exiting non-zero on any schema or referential violation (3.4). Referential integrity requires every entry filename stem to match `id` (3.1), every `research_group_ids` element to exist in `data/groups.yaml` (3.1), every `relations[].target_id` to exist as an entry file (3.4), and every `modalities`, `readouts`, `species_anatomy`, and `tags` slug to exist in `data/vocabularies.yaml` (3.4). Cross-file validation of `citations[].bibkey` against `data/references.bib` is described in 4.1, and cross-file validation of `contact_ids` against `data/contacts.yaml` is described in 5.1.

### **4. Scholarly Citations and Abstract Licensing.**

**4.1 Bibliography and Entry Linkage.** `data/references.bib` is the single BibTeX store covering journal articles, conference abstracts, preprints, posters, submitted manuscripts, and Zenodo or software records (`@article`, `@inproceedings`, `@unpublished`, `@misc`). Entries reference records in `data/references.bib` through `citations` objects containing `bibkey` and `role`, where `role` is one of `primary_method`, `companion_software`, `application`, `background_methodology`, or `dataset`. Any `citations[].bibkey` missing from `data/references.bib` fails `scripts/validate.py` (3.6). Every record in `data/references.bib` is linked from at least one Catalogue Entry or marked explicitly as background reading for a Research Group (3.1).

**4.2 Publication Cache and License-Gated Verbatim Abstracts.** The **Publication Cache** (`data/publications-cache.json`) is a committed JSON artifact refreshed explicitly on demand by `scripts/refresh_publications.py` querying Crossref, OpenAlex, and PubMed `efetch`; CI and website builds never call external scholarly APIs. For every record in `data/references.bib` (4.1), `scripts/refresh_publications.py` writes factual bibliographic metadata (DOI, PMID, PMCID, OA links) and non-copyrightable PubMed MeSH keywords (`mesh_terms`) into the Publication Cache.

Every Catalogue Entry displays its original 1 to 3 sentence Bruker-focused `summary` alongside direct DOI, PubMed, and PMC links (3.4). A collapsible verbatim paper abstract enters the Publication Cache and renders on the website only when the published version carries a verified `creativecommons.org/licenses/by/` or `creativecommons.org/publicdomain/zero/` URI with no conflicting proprietary notice across Crossref, OpenAlex (`primary_location.license`), and PMC (`<permissions>`). `scripts/refresh_publications.py` never gates verbatim abstracts on `is_oa`, Europe PMC `isOpenAccess`, or repository-copy (`best_oa_location`) fields. When APIs disagree on a paper's published license, `scripts/refresh_publications.py` omits the verbatim abstract unless an audited entry in `data/publications-overrides.yaml` records the verified license URI, `verified_date`, and publisher landing URL. Every cached verbatim abstract stores `license_uri`, `source_api`, `attribution_text`, and `nlm_courtesy_required`.

**4.3 Build-Time Formatting and Citation Exports.** Plain-text citations are rendered at build time in Imaging Neuroscience and NeuroImage APA author-year style (`apa` CSL template) from `data/references.bib` (4.1). Static BibTeX endpoints are emitted at `/entries/<id>.bib` and `/catalogue.bib` at build time, while a browser helper under 1 KiB provides one-click Copy BibTeX, Copy Citation, and Download Filtered `.bib` (`bruker-catalogue-filtered.bib`) with deduplicated BibTeX keys across visible results.

### **5. Privacy, Contact Consent, and Outreach Workflow.**

**5.1 Contact Records and Storage Split.** A **Contact** is an individual researcher or shared institutional or tech-transfer mailbox linked to one or more Research Groups (3.1), or linked to Catalogue Entries via `contact_ids` (3.4). **Contact Consent** is the explicit publication permission state (`pending`, `approved`, or `declined`) recorded on each Contact governing whether that Contact's email address enters tracked repository files or public site output. Any `contact_ids` value missing from `data/contacts.yaml` fails `scripts/validate.py` (3.6).

Contact data splits across two files keyed by `contact_id`:

- **Public tracked stubs (`data/contacts.yaml`):** Stores required `contact_id`, `name`, and `contact_consent`, optional `role`, `affiliation`, `research_group_ids`, and `public_urls`, and conditional `consent_date` and `email`. JSON Schema `if/then` rules in `data/schema/contacts.schema.json` require `consent_date` whenever `contact_consent` is `approved` or `declined`, and reject the `email` property whenever `contact_consent` is not `approved` (3.4).
- **Private local overlay (`.local/contacts.private.yaml`):** Gitignored file storing `email`, `outreach_status` (`not_sent`, `sent`, `followed_up`, or `replied`), `first_sent_date`, `followup_date`, `response_date`, `consent_evidence`, and `notes`.

An entry can additionally suppress an otherwise `approved` Contact email on that specific Catalogue Entry via `contact_visibility_overrides` (3.4).

**5.2 Public Listing and Neutral Fallback Display.** Author names, Research Group affiliations, published DOIs, and public URLs (GitHub repositories, official lab pages, public web request forms, and PCI-Community topic links) publish without awaiting Contact Consent approval (5.1). Request-to-access and PCI-Community entries backed by a public paper, webpage, umbrella repository, or PCI-Community topic are indexed publicly, displaying `"Requires Bruker PCI-Community account"` when `access.requires_pci_account` is true (3.4). Strictly unannounced private shares with no public paper, webpage, or forum post stay unpublished locally until explicit author approval.

When a linked Contact holds `pending` or `declined` Contact Consent (5.1), public pages render an identical neutral contact block displaying the Contact name, Research Group, and public webpage, repository, or cited-paper corresponding-author fallback, with no email address and no public `"pending"` or `"declined"` badge.

**5.3 Tiered Author Outreach and Local Helper Scripts.** Author outreach begins after the public website launches and follows two tiers:

- **Priority 1:** Research Groups with request-to-access entries or locally recorded email addresses.
- **Priority 2:** Open public-repository or Zenodo entries, treated as optional courtesy notices that do not block public listing.

Non-response stays `pending` permanently, and maintainers send at most one follow-up reminder three to four weeks after initial contact.

Helper scripts under `scripts/local/` abort with exit code `1` whenever `CI=true`. They generate one consolidated plain-text **Outreach Draft** per `contact_id` into `.local/outreach-drafts/` for manual sending, listing all entries linked to that Contact with live URLs and asking the recipient to reply with `1` (approve email publication), `2` (keep listed without email), or `3` (remove one or more entries). The local `promote` command copies an approved email and `consent_date` into `data/contacts.yaml` only after affirmative `consent_evidence` is logged in `.local/contacts.private.yaml` (5.1).

**5.4 Self-Service Opt-Out, Verification, and Takedown Exclusions.** Public self-service consent updates and takedown requests enter through GitHub Issues with no public maintainer email address published; direct replies to outreach messages are honored identically. The opt-out GitHub Issue Form is described in 8.1. Maintainers complete verified removal requests within seven calendar days at two levels:

- **Contact email removal:** Clear `email` from `data/contacts.yaml`, set `contact_consent` to `declined` with `consent_date` (5.1), keep public entry metadata, and rebuild.
- **Full Catalogue Entry takedown:** Delete `data/entries/<id>.yaml` (3.1), update any inbound `relations` (3.4), rebuild, and append a **Takedown Exclusion** to gitignored `.local/exclusions.yaml` identifying the removed resource to suppress re-indexing in future discovery sweeps.

Two-way identity verification governs GitHub Issue requests:

- **Email approval or update (`pending` to `approved`):** A public GitHub Issue URL qualifies as `consent_evidence` only when the submitter's GitHub identity clearly matches the author, repository owner, or institutional profile (5.1). If an unverified or third-party account posts another person's email address, maintainers redact or hide the comment (including revision history) and withhold publication pending direct confirmation via an Outreach Draft (5.3).
- **Email removal or full takedown:** Requests from recognizable authors, principal investigators, or institutional members take effect under the removal actions above. If an anonymous account requests deletion of another Research Group's public entry, maintainers remove any disputed email immediately and confirm with the author before deleting the full entry.

Revoked approved emails are removed from `HEAD` immediately; Git history is rewritten only if an unapproved email accidentally leaked into tracked history.

### **6. Static Website, Search, and User Interface.**

**6.1 Public URLs, Routes, and No-JavaScript Fallback.** The website targets `https://cobralab.github.io/bruker-catalogue/` (`base: '/bruker-catalogue'`) with `trailingSlash: 'always'` on HTML routes and exact filenames on data endpoints. Every internal link and `fetch()` call routes through a single `withBase()` helper wrapping `import.meta.env.BASE_URL`.

Built site outputs emit the following routes:

- **`/`:** Main Catalogue search and browse page rendering all Catalogue Entries as static HTML for crawlers and no-JavaScript browsers, progressively enhanced by the interactive search island.
- **`/entries/<id>/`:** Static, zero-framework-JS detail page per Catalogue Entry displaying `summary`, taxonomy pills, amber `field_strength.calibration_warning` when present, ParaVision support and field/nuclei/licensing tables, `included_methods`, `known_upstream_caveats`, usage/install notes, strengths/limitations, `family_id`, and `relations` (3.4); formatted citations (4.3); collapsible verified CC-BY or CC0 abstracts (4.2); public Distributions with `archived` or `unavailable` badges (3.5); neutral or approved Contact block (5.2); and pre-filled GitHub Issue links `Suggest an edit` and `Request opt-out / removal`. The linked GitHub Issue Forms are described in 8.1.
- **`/groups/`:** Single Research Groups index page with `#<group_id>` anchors listing each group's Catalogue Entries (3.1).
- **`/about/`:** Project scope, Entry Categories (3.2), Bruker licensing disclaimer, Contact Consent and takedown policy (5.4), ParaVision installation overview, and GitHub Issue contribution links. The self-citation block on `/about/` is described in 6.5.
- **Machine-readable and utility endpoints:** `/entries/<id>.bib` (4.3), `/catalogue.bib` (4.3), `/catalogue.json`, `/sitemap-index.xml`, `/robots.txt`, `/og-card.png`, and `/404.html`.

**6.2 Client-Side Search, Disjunctive Facets, and URL State.** Client-side search runs in browser memory over `/catalogue.json` using an MRI-preserving tokenizer that keeps symbols and version strings (`T1`, `T2*`, `B1+`, `31P`, `19F`, `PV360.3.3`) intact while also indexing delimiter-split, camelCase, and diacritic-folded sub-tokens for titles and identifiers (6.1). Queries combine terms with `AND`, enable `prefix: true`, and apply `fuzzy: 0.2` only to tokens of four or more characters. Five field boost tiers apply, with exact, prefix, and phrase title matches receiving an additional relevance multiplier:

- **Tier 6.0:** `title` (3.4).
- **Tier 4.0:** `short_name`, `included_methods`, and `id` slug (3.1, 3.4).
- **Tier 2.5:** `tags`, vocabulary labels and `aliases` (3.4), Research Group names (3.1), citation authors (4.1).
- **Tier 1.5:** Original `summary` (3.4), citation titles (4.1), cached `mesh_terms` (4.2), `usage_notes` (3.4).
- **Tier 0.5:** Verbatim CC-BY or CC0 abstracts (4.2).

Facet filtering uses disjunctive OR within one facet and conjunctive AND across facets across three facet groups:

- **Six primary facets:** `category` indexing multi-valued `categories` (3.2); `modality`, `access`, and `nucleus` (3.4); `pv` indexing `paravision_support[].generation` plus PV360 `subversions` (3.4); and `field` indexing build-time normalized Tesla buckets (`4.7T`, `7T`, `9.4T`, `11.7T`, `14T+`, `Universal`, `Unspecified`) derived from `field_strength` (3.4).
- **Four collapsible secondary facets:** `readout`, `anatomy`, `platform`, and `tag` (3.4).
- **Group filter:** Clickable `group` filter matching Research Group `id` (3.1).

Active state persists in `URLSearchParams` using `q` for search text, `sort` for sort mode, `group` for Research Group selection, and each active facet key repeated once per selected value (`?q=<text>&<facet>=<value>&sort=<mode>`).

**6.3 Layout, Sidebar, Cards, and Navigation.** The user interface follows the validated layout archived on branch `prototype/catalogue-ui` (`f987dfa`):

- **Top navigation bar:** Sticky compact header containing project branding, links to `Catalogue`, `Research Groups`, and `About`, and a primary `Submit Entry` link. The linked submission form is described in 8.1.
- **Search and bulk actions bar:** Full-width search input with quick-try MRI chips (`T2*`, `PV360`, `CEST`, `2H`, `Pulseq`, `FLASH`), sort dropdown (`Relevance` default when `q` is non-empty, `Title (A-Z)` default when `q` is empty, `Latest Paper`, `Last Verified`), and `Download Filtered .bib (N)` button (4.3).
- **Full-height left disjunctive facet sidebar:** Flows at natural full page height on desktop with zero sticky scrollboxes and zero nested per-facet scrollboxes; mobile uses a collapsible `Filters (N)` toggle. Facets with more than seven options (except `ParaVision`) display the top six options plus any checked option with an in-place `Show N more` / `Show fewer` disclosure toggle. `More filters (4)` discloses the four secondary facets `readout`, `anatomy`, `platform`, and `tag` in place (6.2).
- **Frozen facet ordering:** Option ordering stays fixed across filter and query changes, with zero-count options dimmed in place under two fixed schemes:
  - **Canonical fixed order:** Applies to `Entry Category`, `ParaVision`, `Field Strength`, `Access Mode`, and `Nucleus`.
  - **Fixed unfiltered corpus count order:** Descending unfiltered corpus count with alphabetical tie-break applies to `Modality`, `Readout`, `Species & Anatomy`, `Platform`, `Tags`, and `Research Group`.
- **Indented PV360 sub-versions:** Under `ParaVision`, `PV360 (all)` appears directly above indented PV360 sub-version checkboxes (`PV360.3.7` through `PV360.1` and `PV360 (unspecified)`), never capped by `Show more`. Cards display concise PV360 sub-version ranges (`PV360.3.3-3.6`) on ParaVision badges.
- **Directly clickable two-column cards:** Cards omit any `Details` button and make the entire card surface open `/entries/<id>/` via an accessible stretched `<a href>` link preserving middle-click, Ctrl/Cmd-click, keyboard focus, text selection, and no-JS navigation (6.1). Each card displays 1 to 2 top-left Entry Category pills (3.2) and up to 2 short-form modality badges (plus a `+N` overflow badge, hiding `general_multi_modality` whenever specific modalities are present) in the metadata tag row alongside ParaVision, field strength, and nuclei badges; the Research Group filter chip, modality filter chips, and `Copy BibTeX` button remain independently interactive above the stretched link (4.3, 6.2).
- **Native browser Back and Forward history:** Page transitions (`/` to `/entries/<id>/`, `/groups/`, `/about/`) push browser history entries; browser Back and Forward navigation restores the search query, active facets, and sort order, while in-place search, facet, and sort edits call `history.replaceState`. The on-page `Back to Catalogue` link invokes `history.back()` when returning from the same-origin index and falls back to `/`.

**6.4 Public Builds and Local Maintainer Preview Builds.** Site compilation operates in exactly two mutually exclusive build modes:

- **Public Build:** Invoked by `pnpm dev` and `pnpm build`, never reads `.local/`, and writes output to `site/dist/`.
- **Local Preview Build:** Invoked exclusively by `pnpm dev:local` and `pnpm build:local` (`INCLUDE_LOCAL_CONTACTS=1`), merges `.local/contacts.private.yaml` for maintainer review (5.1), renders a prominent red `LOCAL PREVIEW ONLY` top banner and per-card/per-contact consent status badges, writes output exclusively to gitignored `dist-local/`, and aborts with exit code `1` whenever `CI=true` or `PUBLIC_BUILD=1`.

**6.5 Self-Citation, SEO Metadata, and Structured Data.** A root `CITATION.cff` (`type: dataset`, title `"Bruker ParaVision MRI Catalogue"`, author `Gabriel A. Devenyi` / `CoBrALab`) activates GitHub's repository citation panel. Both `/about/` and `README.md` provide one-click Copy BibTeX and APA citations for the Catalogue while instructing researchers to cite original entry papers first (6.1). Tagged GitHub releases integrate with Zenodo to mint a permanent concept DOI recorded back into `CITATION.cff` and `/about/`.

Every HTML route in a Public Build emits a unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, OpenGraph (`og:*`) and Twitter (`summary_large_image`) tags referencing one static site-wide `site/public/og-card.png` (1200 by 630 pixels), and build-time `schema.org` JSON-LD (6.1, 6.4). On entry pages, `<meta name="description">` derives from `summary` (3.4). `site/public/robots.txt` allows indexing and references `/sitemap-index.xml`. JSON-LD types follow the route:

- **`/`:** `DataCatalog` with `SearchAction` targeting `/?q={search_term_string}`.
- **`/entries/<id>/`:** Emits `BreadcrumbList` paired with a category-matched schema type (3.2):
  - **Software types (`SoftwareSourceCode` or `SoftwareApplication`):** Applies to `pulse_sequence`, `software`, and `framework_template` entries.
  - **Dataset type (`Dataset`):** Applies to `reference_dataset` entries.
  - **Creative work type (`CreativeWork`):** Applies to `protocol` and `hardware_cad` entries.
- **`/groups/` and `/about/`:** `CollectionPage` or `AboutPage`, paired with `BreadcrumbList`.

### **7. Repository Safety, Build Pipeline, and Deployment.**

**7.1 Tracked Repository Layout and Licensing.** Tracked public files organize under four top-level directories: `data/`, `site/` (holding source code, `package.json`, `pnpm-lock.yaml`, and Astro configuration), `scripts/` (including `scripts/local/` outreach and consent helpers (5.3)), and `docs/` (`docs/SPEC.md`, `docs/adr/`, `docs/agents/`, `docs/maintenance.md`). Root tracked files are `README.md`, `GLOSSARY.md`, `AGENTS.md`, `CITATION.cff`, `CONTRIBUTING.md`, `LICENSE`, `LICENSE-DATA`, `LICENSE-CODE`, `.gitignore`, `.github/`, and `.githooks/`.

The repository uses dual licensing: `data/` is licensed under `CC-BY-4.0` (`LICENSE-DATA`), and `site/` and `scripts/` are licensed under `MIT` (`LICENSE-CODE`, summarized in root `LICENSE`). Third-party sequences, protocols, software, datasets, hardware designs, and cached CC-BY abstracts remain governed by their respective upstream licenses (4.2).

**7.2 Local Mirror Isolation and Gitignore Rules.** The **Local Mirror** is the private, unpublished local collection of sequence binaries, cloned source repositories, and protocol archives stored at `./binaries/` (configurable via `BRUKER_LOCAL_MIRROR`, defaulting to `./binaries`). Local working artifacts live under `.local/`: `.local/contacts.private.yaml` (5.1), Outreach Drafts (5.3), Takedown Exclusions (5.4), and pre-migration legacy backups. `.gitignore` excludes `binaries/`, `.local/`, `dist-local/` (6.4), `site/node_modules/`, `site/dist/`, `site/.astro/`, `*.private.*`, `local-contacts.*`, `outreach-local.*`, `*.PvUserBinMethod`, `*.PvUserSrcMethod`, `*.PvProtocols`, `*.2dseq`, and `*.fid`.

**7.3 Two-Scope Automated Leak Prevention.** Zero-dependency `scripts/leak_check.py` runs locally via `.githooks/pre-commit` (`git config core.hooksPath .githooks`) and in GitHub Actions CI across two scopes:

- **Whole-repository scope (`--scope repo`):** Rejects tracked paths under `binaries/` or `.local/` (7.2); rejects forbidden binary, archive, and ParaVision extensions (`.PvUserBinMethod`, `.PvUserSrcMethod`, `.PvProtocols`, `.parx`, `.ppg`, `.tar`, `.tgz`, `.gz`, `.zip`, `.7z`, `.rar`, `.bz2`, `.xz`, `.so`, `.dll`, `.exe`, `.a`, `.o`, `.fid`, `.2dseq`, `.nii`, `.nii.gz`); rejects tracked files exceeding 1 MiB outside `scripts/asset-allowlist.txt` (listing static website images under `site/public/` and documentation figures under `docs/`); and rejects any email address outside `approved` records in `data/contacts.yaml` (5.1), except non-researcher tooling or fixture addresses listed in `scripts/email-allowlist.txt`.
- **Published-content scope (`--scope published` across `data/` and `site/dist/`):** Rejects forbidden extensions and sizes; rejects any email address outside `approved` records in `data/contacts.yaml` without applying `scripts/email-allowlist.txt` (5.1); and rejects any string matching `binaries/`, `.local/`, `*.private.*`, `/home/`, `/Users/`, or `file://` across YAML, HTML, JSON, BibTeX, and JSON-LD outputs.

**7.4 GitHub Actions Build and Deployment Workflow.** `.github/workflows/deploy-pages.yml` triggers on `push` to `master`, `pull_request` to `master`, and `workflow_dispatch` with `PUBLIC_BUILD: "1"` (6.4), `concurrency: { group: pages, cancel-in-progress: false }`, and permissions `contents: read`, `pages: write`, and `id-token: write`.

- **Job 1 (`build-and-verify`):** Runs `scripts/validate.py` (3.6), `scripts/leak_check.py --scope repo` (7.3), `pnpm install --frozen-lockfile` in `site/`, `pnpm build` (6.4), and post-build `scripts/leak_check.py --scope published site/dist/` (7.3). On non-PR runs, invokes `actions/configure-pages@v6` and `actions/upload-pages-artifact@v5` for `./site/dist`.
- **Job 2 (`deploy`, non-PR runs):** Deploys `./site/dist` via `actions/deploy-pages@v5` to the `github-pages` environment. Repository settings configure GitHub Pages Source as `GitHub Actions` before first deployment.

### **8. Community Governance and Ongoing Maintenance.**

**8.1 Structured GitHub Issue Forms.** `.github/ISSUE_TEMPLATE/config.yml` sets `blank_issues_enabled: false` and links to `https://cobralab.github.io/bruker-catalogue/` (6.1). Four YAML Issue Forms live in `.github/ISSUE_TEMPLATE/`, each opening with a non-editable safety notice prohibiting Bruker binaries, proprietary files, and unapproved third-party email addresses:

- **`submit-entry.yml` (`catalogue:submission`):** Captures fields matching `data/entries/<id>.yaml` (3.4), multi-select Entry Category checkboxes (3.2), and mandatory safety confirmations. It omits an email input field and directs authors seeking to publish their own Contact email to `contact-opt-out.yml` (5.4).
- **`correction.yml` (`catalogue:correction`):** Supports URL query pre-fill (`entry-id`, `title`) from `/entries/<id>/` (6.1), paired with a change-type selector (`Metadata or ParaVision update`, `Broken or redirected link`, `Citation or abstract fix`, `Category or duplicate fix`).
- **`contact-opt-out.yml` (`catalogue:opt-out`):** Supports approving or updating one's own Contact email, removing a Contact email, or requesting a full Catalogue Entry takedown under the verification and seven-day removal rules (5.4).
- **`site-bug.yml` (`site:bug`):** Reports website, search, or BibTeX export defects.

**8.2 Community Pull Requests and Production Labels.** GitHub Issues serve as the default contributor path, while validated Pull Requests to `data/` are accepted under `CONTRIBUTING.md` and `.github/PULL_REQUEST_TEMPLATE.md`. Maintainers review all pull requests and reject unverified email additions in `data/contacts.yaml` (5.4). Six operational labels are created on the repository: `catalogue:submission`, `catalogue:correction`, `catalogue:opt-out`, `catalogue:link-health`, `catalogue:maintenance`, and `site:bug`.

**8.3 Automated Monthly Link and Repository Health Checks.** `.github/workflows/link-health.yml` runs on the first of each month plus manual `workflow_dispatch` with permissions `contents: read` and `issues: write`, executing `scripts/check_links.py` across all Distributions (3.5), Research Group URLs (3.1), public Contact URLs (5.1), and `data/references.bib` DOIs (4.1).

- **GitHub repositories:** Checked via the GitHub REST API (`GITHUB_TOKEN`) to detect `404` or deleted repositories, `archived: true`, renames or redirects, and tracked repositories with new commits or releases since `last_verified` (3.4).
- **DOIs:** Checked via the Crossref/DOI API.
- **General webpages:** Checked via HTTP `HEAD` or `GET` with retries.
- **Reachability handling:** Handles each `reachability` state as follows (3.5):
  - **`login_gated`:** Skips automated HTTP requests.
  - **`network_restricted_403`:** Accepts HTTP `403` responses and alerts only on `404`, `410`, or DNS errors.
  - **`public`:** Reports `404`, `410`, and DNS errors as failures and unexpected `403` or `429` responses as warnings.
- **Consolidated alerting:** External link checks stay decoupled from `deploy-pages.yml` (7.4). When confirmed failures, renames, archived repositories, or persistent warnings exist, the workflow creates or updates one rolling open issue labeled `catalogue:link-health` (8.2); clean months produce no issue update.

**8.4 Ongoing Maintenance Cadence.** `docs/maintenance.md` documents the post-launch maintenance runbook:

- **Publication Cache refresh:** Maintainers run `scripts/refresh_publications.py` manually to refresh the Publication Cache whenever `data/references.bib` changes and during each periodic sweep, auditing any newly eligible CC-BY verbatim abstracts before committing (4.1, 4.2).
- **Semi-annual discovery sweeps:** Full public scholarly/GitHub sweeps, human-assisted PCI-Community forum checks, and optional Local Mirror checks run in January and July (post-ISMRM), ignoring resources recorded as Takedown Exclusions (5.4, 7.2). `.github/workflows/sweep-reminder.yml` (`contents: read`, `issues: write`) opens one `catalogue:maintenance` checklist issue on January 15 and July 15 when none is already open (8.2).
- **Verification timestamps:** `last_verified` is updated strictly after human review, never modified by automated checks, and displayed neutrally without automatic staleness badges (3.4).

### **9. Legacy Migration and Launch Verification.**

**9.1 Five-Phase Migration Sequence.** Implementation migrates approximately 150 Catalogue Entries (78 legacy entries, 5 promoted unnumbered entries, 25 remaining 2026 public candidates, approximately 25 Bruker I/O and recon-only repositories, 4 Bruker Hardware & CAD entries, and approximately 16 PCI-Community entries) before enabling public GitHub Pages or initiating manual author outreach (5.3):

- **Phase 0 (Foundations and legacy quarantine):** Activate `.githooks/pre-commit` (7.3), implement `data/schema/*.schema.json` (3.4), `scripts/validate.py` (3.6), and `scripts/leak_check.py` (7.3), extract the 15 local emails into `.local/contacts.private.yaml` with `pending` stubs in `data/contacts.yaml` (5.1), move untracked `CATALOG.md`, `catalog/`, `REVIEW.md`, `README.bak`, and `NOTES.md` into `.local/legacy/` (permanently retiring `CATALOG.md` and `catalog/*/README.md` while porting public ParaVision install notes into `README.md`), and migrate `references.bib` to `data/references.bib` while fixing `zhou2020glycogen` to `10.1073/pnas.1909921117`, adding DOIs `10.1177/0271678X20982396` for `meyer2021pcasl` and `10.1002/nbm.5115` for `lee2024pcasl`, and linking all 17 previously unlinked bibkeys (4.1).
- **Phase 1 (Core lookup tables and pilot batch):** Author `data/groups.yaml` (3.1), `data/vocabularies.yaml` (3.4), and a 12 to 15 entry pilot spanning all six Entry Categories and all schema edge cases (multi-PV and PV360 sub-versions, multi-method archives, multi-category hybrids, private request-only repos, `network_restricted_403`, `login_gated_forum`, legacy `siemens_reference`, Reference Dataset, Hardware & CAD) (3.2, 3.3, 3.4, 3.5); verify `validate.py` (3.6), `leak_check.py` (7.3), `refresh_publications.py` (4.2), and Public Build output end-to-end (6.4).
- **Phase 2 (Remaining legacy and promoted entries):** Migrate remaining legacy entries plus the five promoted unnumbered items (Bruker CRMSB Zenodo records `14046657`, `10610639`, and `10908742`, `PRO-SLAM`, and `StandardRat`) in batches of 10 to 15 entries grouped by Research Group, validating after every batch.
- **Phase 3 (2026 discovery additions):** Add the remaining verified 2026 entries across three sub-batches under the inclusion rules and Entry Categories (3.2, 3.3): Phase 3a covers the 25 public candidates and the 4 verified Hardware & CAD designs (`sawwalq/Bruker-MRI-Brain-Holder`, `sawwalq/Bruker-MRI-Surface-Coil-Holder`, `cjharlan/MRSL-Coil-Development-Harlan`, and `10.5281/zenodo.22675702`); Phase 3b covers the ~23 Bruker I/O converters, readers, viewers, and utilities plus the 2 recon-only repositories with unshared sequences (`merlin-fair/Bruker_PV7_EPI` and `benhibou/MP2RAGE_processing`); Phase 3c covers the ~16 PCI-Community entries under the forum listing and reachability rules (confirming `MRIRecoTestData.tar.gz`, `Perfusion_FAIR_RARE`, and `MRI_Standardization_AIDAqc` against forum topics; excluding G-Node `10.12751/g-node.yzjhz3` as a post-stroke cohort unless confirmed as an `AIDAmri` reference fixture) (3.5, 5.2).
- **Phase 4 (Whole-catalogue QA and launch prep):** Refresh the Publication Cache (4.2), audit cross-API license conflicts into `data/publications-overrides.yaml` (4.2), run link checks (8.3), run both Public Build and Local Preview Build checks (6.4), configure GitHub repository metadata and Pages deployment (7.4), and tag the initial release for Zenodo archiving (6.5).

**9.2 Read-Only Local Mirror Enrichment Rules.** Extraction from the Local Mirror never modifies files under `binaries/` and follows two tiers (7.2):

- **Public Local Mirror copies (50 public clones and public archives):** Inspectable to backfill upstream `LICENSE` files, `included_methods`, ParaVision versions and PV360 sub-versions, RF shape or protocol filenames, field strengths, and `install_notes`, citing only the public upstream Distribution URL (3.4, 3.5).
- **Private clones and login-gated `pci-forum/` attachments:** Yield only high-level public-safe metadata (ParaVision version compatibility, already-published method names, published field strength, binary-versus-source install mode) and never expose source code, `.ppg` internals, unpublished parameter defaults, private file trees, private commit hashes, private HTTP `404` URLs, or internal emails (3.5, 5.1, 7.3).

**9.3 Backfill Verification and Rewrite Standards.**

- **Licenses:** Verify via GitHub API, upstream `LICENSE`, or Zenodo metadata; record exact SPDX IDs, `custom`, or `NONE`, reserving `UNAUDITED` exclusively for uninspected request-only (`request_access` or `login_gated_forum`) sources (3.4).
- **Field strength provenance:** Assign `field_strength.status` according to primary evidence (3.4):
  - **`verified`:** Explicit Tesla value present in the repository, paper, or protocol.
  - **`universal`:** Field-independent software, framework, or CAD (recording coil or bore fit in `hardware_notes`).
  - **`inferred`:** Derived from the Research Group's known scanner or paper with an explicit explanatory note.
  - **`unspecified`:** No verifiable field strength available.
- **ParaVision versions and upstream changes:** Populate exact ParaVision generations, PV360 sub-versions (3.4), 2026 PV7.0.0 and PV360.3.7 updates, and the two canonical renamed repository URLs (`rui-luo1002/PvTemplate` and `kevinxie06/asl-cbf-optimization`).
- **Legacy prose and citation verification:** Port verified technical notes from legacy `catalog/*/README.md` into structured YAML fields, replacing legacy row numbers with typed `relations` and canonical slugs (3.1, 3.4); omit filler bullets on simple entries; verify 100% of DOIs and PMIDs in `data/references.bib` via Crossref or PubMed API (4.1).
- **Slug disambiguation:** Prefix colliding entry slugs with a short Research Group or author token (`mcw-vfarare`, `jena-vfarare`, `crmsb-mp2rage-cs-pv6`, `crmsb-mp2rage-cs-pv360`) (3.1).

**9.4 Mandatory Launch Completion Gates.** All five gates pass at 100% before enabling public GitHub Pages:

- **Validation gate:** `scripts/validate.py` exits `0` across all `data/` files (3.6).
- **Leak gate:** `scripts/leak_check.py --scope repo` and `scripts/leak_check.py --scope published site/dist/` both exit `0` (7.3).
- **Citation and abstract gate:** 100% of DOIs and PMIDs verify against Crossref or PubMed (9.3), every record in `data/references.bib` links to at least one Catalogue Entry or is explicitly marked as Research Group background reading (4.1), and 100% of cached verbatim abstracts carry verified CC-BY or CC0 URIs with zero unresolved conflicts (4.2).
- **Completeness gate:** 100% of entries carry all twelve required fields (3.4), 0% of publicly downloadable (`open_download` or `open_with_agreement`) entries carry `UNAUDITED` licenses (9.3), and all verified 2026 PV7.0.0, PV360.3.7, and rename updates are applied (9.3).
- **Link and dual-build gate:** `scripts/check_links.py` reports zero unexpected `404` errors across public Distributions (8.3); both Public Build and Local Preview Build succeed (6.4); and browser spot-checks pass across all six Entry Categories and search queries (`T2*`, `PV360.3.7`, `CEST`, `pvraw`, `CAD`) (3.2, 6.2, 6.3).

### **10. Structural Technical Decisions.**

- **Static site stack (`site/`):** Astro v7 (`astro@7.4.x`) with a single Preact v11 interactive search island (`@astrojs/preact`) on `/`, styled with Tailwind CSS v4 (`@tailwindcss/vite`) and a small semantic `@theme` token layer (6.1).
- **Single-source JSON Schema validation:** `data/schema/*.schema.json` is validated both by `scripts/validate.py` and directly inside `site/` at build time via Ajv (`ajv/dist/2020` and `ajv-formats`), with no parallel Zod schema definition (3.4, 3.6).
- **Client-side search engine:** MiniSearch v7 paired with a custom TypeScript disjunctive facet engine operating in memory over build-generated `/catalogue.json` (6.2).
- **Build-time citation tooling:** `@citation-js/core`, `@citation-js/plugin-bibtex`, and `@citation-js/plugin-csl` live strictly in `site/` `devDependencies` with zero client-side citation library shipped to browsers (4.3).
- **Package management and local tooling:** JavaScript dependencies under `site/` use `pnpm` with committed `site/pnpm-lock.yaml`; Python validation and maintenance scripts use `uv` virtual environments formatted and checked with `ruff`, while `scripts/leak_check.py` uses zero-dependency standard-library Python (7.3).
- **Explicit two-job GitHub Pages workflow:** `.github/workflows/deploy-pages.yml` separates `build-and-verify` from `deploy` using `actions/deploy-pages@v5` with OIDC (`id-token: write`) and no `gh-pages` branch or PAT (7.4).

### **11. Deferred.**

- **Custom domain migration:** Kept possible by routing all internal links, assets, and `fetch()` calls through centralized `withBase()` (6.1); moving off `/bruker-catalogue` requires updating `site` and `base` in Astro configuration and adding a `CNAME` file.
- **Pre-serialized MiniSearch index at scale:** Kept possible by MiniSearch's native `JSON.stringify` and `MiniSearch.loadJSON` serialization format when the Catalogue exceeds ~1,000 entries (10).
- **Additional citation export formats:** Kept possible by build-time `@citation-js` formatting over authoritative `data/references.bib` (4.1, 10).
