# Existing Catalogue Metadata Coverage and Schema Edge-Case Audit

**Issue:** `CoBrALab/bruker-catalogue#4`  
**Audit scope:** Read-only structural audit of the existing local **Catalogue** (`CATALOG.md`, all 13 `catalog/*/README.md` files, `references.bib`, `REVIEW.md`, and `NOTES.md`), with read-only structural cross-checks of `binaries/README.md` and public upstream GitHub repositories in the **Local Mirror** (excluding all private repositories and private binary shares).  
**Privacy compliance:** This report omits all researcher email addresses, proprietary source code, private binary contents, and private file listings.

---

## 1. Executive Summary

- **Reconciled inventory:** The existing `CATALOG.md` contains **78 distinct Catalogue Entries** spread across three separate tables: 54 numbered entries, 21 post-processing **Reconstruction & Analysis Toolboxes**, and 3 forum-shared PV360 **Protocols**. Mapping all 78 entries to the five canonical **Entry Categories** yields **43 Pulse Sequences** (55.1%), **25 Reconstruction & Analysis Toolboxes** (32.1%), **6 Frameworks & Templates** (7.7%), **3 Protocols** (3.8%), and **1 Test Dataset** (1.3%).
- **Misclassification and unnumbered resources:** The 54-entry numbered table mixes four categories together (`#10`, `#11`, `#26`, `#32` are **Reconstruction & Analysis Toolboxes**; `#19–23`, `#38` are **Frameworks & Templates**; `#28` is a **Test Dataset**). Three **Reconstruction & Analysis Toolboxes** (`maximeYon/MMD`, `acidoCEST_MRI_Matlab`, `cestsegCSUTE_scripts`) have their repository URLs pasted into the `Repo / File` cell of `#44`, `#46`, and `#47` while also appearing as standalone entries (`T14`, `T16`, `T17`). In addition, 4 external Zenodo **Test Datasets**, 1 locally stored toolbox (`PRO-SLAM`), and 1 consensus **Protocol** (`StandardRat`) exist only in prose or side tables.
- **Largest metadata gaps across all 78 entries:**
  - **Structured tags:** 0/78 (0.0%) have controlled tags, even though `NOTES.md` lists `tags` as a core requirement.
  - **Software license:** 46/78 (59.0%) have no license documented in `CATALOG.md` or `catalog/*/README.md`. Cross-checking the 50 public cloned GitHub repositories shows 12 entries carry an upstream `LICENSE` file (MIT, GPL-3.0, or Apache-2.0) that is missing from the **Catalogue** documentation, while 29/50 (58.0%) public repositories have no `LICENSE` file upstream.
  - **Field strength:** 38/78 (48.7%) are unspecified (including 100% of the 21 toolbox rows and 34.9% of **Pulse Sequences**); only 24/78 (30.8%) have verified field strengths.
  - **Install instructions:** 38/78 (48.7%) have no install instructions (including 96.0% of **Reconstruction & Analysis Toolboxes** and 100% of **Protocols**).
  - **Citations and DOIs:** 34/78 (43.6%) have no linked citation, and 39/78 (50.0%) lack a linked DOI. All 6 **Frameworks & Templates** and all 3 **Protocols** have 0% linked citations.
  - **ParaVision compatibility on toolboxes:** 20/25 (80.0%) of **Reconstruction & Analysis Toolboxes** lack ParaVision version compatibility data.
- **BibTeX orphan myth resolved:** `REVIEW.md` notes "~18 uncited (orphan) `references.bib` entries." Direct audit of all **55** entries in `references.bib` shows 36 are cited with inline bibkeys, **17 are cited by title or DOI in `catalog/*/README.md` without bibkey tags**, and only **2** (`sui2021amide`, `layton2017pulseq`) are true orphans.
- **Contact Consent exposure:** 15 unique email addresses (14 personal researcher addresses and 1 institutional transfer-office address) currently appear in plaintext across 9 local **Catalogue** files, covering 35/78 (44.9%) entries. All contacts have **Contact Consent** = `pending` (0 `approved`). The future schema must gate direct contact fields behind explicit **Contact Consent** before public export.
- **Ten schema edge cases identified:** Multi-ParaVision-version support (16/78 entries, 20.5%), multi-method repositories (up to 8 methods in `#54`), multi-repository single entries (`#10`, `#13`, `#14`, `#45`), sequence-family hierarchies, dual-category hybrid entries, non-Bruker reference benchmarks (`#11`), non-public URL states (private 404, Cloudflare 403, login-gated forum, no URL), dual/composite licensing, non-DOI grey literature, and **Research Group** disambiguation (`CRMSB` Bordeaux vs. `CRMBM` Marseille).

---

## 2. Scope, Primary Sources, and Audit Method

All counts in this report come from programmatic parsing and line-by-line inspection of the existing local **Catalogue** files:

- `CATALOG.md` (lines 1–372): summary table (`#1–54`), post-processing toolboxes table (`T01–T21`), forum-shared PV360 protocols table (`P01–P03`), modality mindmap, application and strengths tables, and install/licensing notes.
- All 13 per-group documentation files under `catalog/*/README.md`: `cest-community`, `crmbm-soustelle`, `crmsb`, `douglas-cic`, `frydman-weizmann`, `independents`, `jena-reichenbach`, `jhu-xu`, `mcw-budde`, `mda-mrsl`, `pulseq-bruker`, `remmi-vanderbilt`, and `test-data`.
- `references.bib` (55 BibTeX records).
- `REVIEW.md` (2026-07-21 and 2026-08-14 audit logs) and `NOTES.md` (initial field wishlist).
- Read-only structural verification from `binaries/README.md` and top-level directory/license inspection of the **50 public** cloned GitHub repositories in the **Local Mirror** (strictly skipping all 5 private GitHub clones and all private binary shares).

To keep all percentages transparent and auditable, this report assigns deterministic short IDs to the two unnumbered `CATALOG.md` tables: `T01`–`T21` for the 21 toolbox rows (top to bottom in `CATALOG.md` lines 153–173) and `P01`–`P03` for the 3 forum-shared PV360 **Protocols** (`CATALOG.md` lines 357–359).

---

## 3. Complete Inventory Reconciliation Across Canonical Entry Categories

### 3.1 Reconciliation of `CATALOG.md` Tables to Entry Categories

Table 1 reconciles all **78 tabulated Catalogue Entries** from `CATALOG.md` against the five canonical **Entry Categories** defined in `GLOSSARY.md`.

| Canonical **Entry Category** | Numbered table (`#1–54`) | Toolbox table (`T01–T21`) | Forum protocols (`P01–P03`) | Reconciled total | Share of 78 |
|---|---:|---:|---:|---:|---:|
| **Pulse Sequence** | 43 | 0 | 0 | **43** | 55.1% |
| **Reconstruction & Analysis Toolbox** | 4 | 21 | 0 | **25** | 32.1% |
| **Framework & Template** | 6 | 0 | 0 | **6** | 7.7% |
| **Protocol** | 0 | 0 | 3 | **3** | 3.8% |
| **Test Dataset** | 1 | 0 | 0 | **1** | 1.3% |
| **Total** | **54** | **21** | **3** | **78** | **100.0%** |

### 3.2 Cross-Listings, Misclassifications, and Coverage Asymmetries

Audit of all 78 rows reveals five structural inconsistencies in how the current Markdown files partition entries:

1. **Four Reconstruction & Analysis Toolboxes live in the numbered table (`#1–54`) instead of the toolbox table (`T01–T21`):**
   - `#10` (`CRMSB/Reco_MESE_RAD` + `CRMSB/MESE_MOCO_traj`): offline MATLAB/Gadgetron reconstruction and Python trajectory generator (`catalog/crmsb/README.md` lines 107–113).
   - `#11` (`CRMSB/PAPER_MP2RAGE_CS`): Docker-wrapped Gadgetron reconstruction for 3 T human Siemens Prisma data (`catalog/crmsb/README.md` lines 115–122).
   - `#26` (`pniedbalski3/Preclinical_UTE_Recon`): MATLAB UTE reconstruction only; sequence source code is not released (`catalog/independents/README.md` lines 32–36).
   - `#32` (`CRMSB/NMRBiomed_Loubrie_setup`): MATLAB reconstruction, FreeCAD rig design, and Arduino trigger companion to `#25` (`catalog/crmsb/README.md` lines 124–136).
2. **Seven non-sequence, non-toolbox entries live in the numbered table (`#1–54`):**
   - Six **Frameworks & Templates**: `#19` (`mdbudde/bruker_pulseq_private`), `#20` (`pulseq/bruker_interpreter`), `#21` (`PreclinicalPulseq/bruker_pulseq_utils`), `#22` (`Pierrickkk/Bruker_pulseq_sequence`), `#23` (`aTrotier/bruker_pulseq`), and `#38` (`RyanShanghaitech/PvTemplate`). Per `GLOSSARY.md`, Pulseq interpreters and ParaVision method scaffolds belong to **Framework & Template**.
   - One **Test Dataset**: `#28` (`cecilyen/PV360_StdData`, 14 standard PV360 v3.6 phantom sequences).
3. **Three companion toolboxes are cross-listed in the `Repo / File` cell of `#44`, `#46`, and `#47` and also appear as separate rows in `T01–T21`:**
   - `#44` (`my_DtiEpi`) lists `maximeYon/MMD` in its `Repo / File` cell (`CATALOG.md` line 122), and `maximeYon/MMD` is also `T14` (`CATALOG.md` line 166).
   - `#46` (Pagel acidoCEST) lists `CAMEL-MartyPagel/acidoCEST_MRI_Matlab` in its `Repo / File` cell (`CATALOG.md` line 124), and that repository is also `T16` (`CATALOG.md` line 168).
   - `#47` (Vandsburger cardiac CEST) lists `jweigandwhittier/cestsegCSUTE_scripts` in its `Repo / File` cell (`CATALOG.md` line 125), and that repository is also `T17` (`CATALOG.md` line 169).
   - **Reconciliation verdict:** These are **not duplicate entries**. `#44`, `#46`, and `#47` represent the **Pulse Sequences**, whereas `T14`, `T16`, and `T17` represent their separate **Reconstruction & Analysis Toolboxes**. However, placing toolbox URLs inside sequence `Repo / File` cells makes automated parsing ambiguous. Conversely, `#45`'s companion `dkorenchan/BrukerCESTmethod_processingPipeline` bundles both sequences and processing code, appears in `#45`'s `Repo / File` cell, and is absent from `T01–T21`, while `#45`'s second companion `operlman/cest-mrf` appears only as `T15`.
4. **Six entries exist only in `CATALOG.md` with no section in any `catalog/*/README.md`:**
   - Toolboxes `T19` (`maximeYon/Bruker_EPI_Reco`), `T20` (`LinChenMRI/FOCUS`), and `T21` (`isi-nmr/simview`), all added in the 2026-08-14 sweep (`REVIEW.md` lines 175–176).
   - All three forum-shared PV360 **Protocols** (`P01`–`P03`, `CATALOG.md` lines 355–359).
5. **Category-boundary entries inside `T01–T21` and `#1–54`:**
   - `#19` (`mdbudde/bruker_pulseq_private`) installs as a native ParaVision method but functions as a Pulseq interpreter (**Framework & Template**).
   - `T06` (`mdbudde/PVRecordPhysio`) records scanner-synchronized animal physiology during acquisition rather than performing offline image reconstruction.
   - `T07` (`blochchainlab/bruker`) generates and validates DW gradient waveform files for `#12` (pre-acquisition waveform-design tool).
   - `T20` (`LinChenMRI/FOCUS`) optimizes CEST frequency-offset schedules before acquisition.
   - `T21` (`isi-nmr/simview`) visualizes RF and gradient waveforms for ParaVision and NMRScopeB simulations (borderline **Framework & Template**).

### 3.3 Unnumbered Resources Documented Outside the 78 Tabulated Entries

Several resources appear in `catalog/*/README.md` or `CATALOG.md` prose but have no row in the 78 tabulated entries. Table 2 lists them as candidates for first-class promotion or explicit secondary linkage.

| Resource | Source location | Candidate **Entry Category** | Notes |
|---|---|---|---|
| Zenodo 14046657 (CRMSB MP2RAGE+CS PV360 rawdata) | `catalog/crmsb/README.md` L77; `catalog/test-data/README.md` L30 | **Test Dataset** | Linked to `#7` |
| Zenodo 10610639 (CRMSB Subspace-MESE CS6/8/10 datasets) | `catalog/crmsb/README.md` L90; `catalog/test-data/README.md` L31 | **Test Dataset** | Linked to `#8` |
| Zenodo 10908742 (CRMSB 3D radial MESE ISMRMRD motion data) | `catalog/crmsb/README.md` L112; `catalog/test-data/README.md` L32 | **Test Dataset** | Linked to `#10`; has explicit Zenodo DOI |
| Zenodo 5059979 (CRMSB 3 T Siemens MP2RAGE ISMRMRD data) | `catalog/crmsb/README.md` L120; `catalog/test-data/README.md` L33 | **Test Dataset** | Linked to `#11` (non-Bruker reference) |
| `PRO-SLAM` (`pro_slam_matlab_code.zip`, 13C CSI recon) | `catalog/frydman-weizmann/README.md` L120; `binaries/README.md` L237 | **Reconstruction & Analysis Toolbox** | Present in **Local Mirror**; omitted from `CATALOG.md` |
| `StandardRat` consensus fMRI protocol (PCI topic `/t/648`) | `CATALOG.md` L361–363; `REVIEW.md` L185 | **Protocol** | Mentioned parenthetically below `P01–P03` |
| `RyanShanghaitech/PvRawdataLoader` | `catalog/independents/README.md` L49 | **Reconstruction & Analysis Toolbox** | Raw-data reader companion to `#38` (readers are currently out of scope per `REVIEW.md` L110) |
| 5 `mda-mrsl` HP-13C analysis repos (`HP-C1Pyr-PK`, etc.) | `catalog/mda-mrsl/README.md` L50–53 | **Reconstruction & Analysis Toolbox** | Listed as non-sequence companions |
| 3 umbrella / access-portal repos (`mdbudde/mcw_Preclinical_MRIsequences`, `mdbudde/bruker_pulseq_public`, `lsoustelle/MR_sequences`) | `binaries/README.md` L78, L104, L119 | Metadata / **Research Group** index | Public index/portal repositories; not standalone **Catalogue Entries** |

> If the 4 Zenodo datasets, `PRO-SLAM`, and `StandardRat` are promoted to first-class **Catalogue Entries**, the **Test Dataset** category expands from 1 to 5 entries, **Protocol** from 3 to 4, and **Reconstruction & Analysis Toolbox** from 25 to 26 (total = 84).

### 3.4 Complete Entry Category Map (All 78 Tabulated Entries)

| **Entry Category** (n) | Entry IDs |
|---|---|
| **Pulse Sequence** (43) | `#1`, `#2`, `#3`, `#4`, `#5`, `#6`, `#7`, `#8`, `#9`, `#12`, `#13`, `#14`, `#15`, `#16`, `#17`, `#18`, `#24`, `#25`, `#27`, `#29`, `#30`, `#31`, `#33`, `#34`, `#35`, `#36`, `#37`, `#39`, `#40`, `#41`, `#42`, `#43`, `#44`, `#45`, `#46`, `#47`, `#48`, `#49`, `#50`, `#51`, `#52`, `#53`, `#54` |
| **Reconstruction & Analysis Toolbox** (25) | `#10`, `#11`, `#26`, `#32`, `T01`–`T21` (`PLOF`, `ANNCEST`, `MLSVD-CEST`, `AD-OnVDMP`, `ASL CBF vis`, `PVRecordPhysio`, `blochchainlab/bruker`, `SpatiotemporalEncodingMRI`, `SPENlowfield`, `RK/SK-SpecRecon`, `qMT`, `ihmt_proc`, `tMPPCA`, `MMD`, `cest-mrf`, `acidoCEST_MRI_Matlab`, `cestsegCSUTE`, `REMMI-Matlab`, `Bruker_EPI_Reco`, `FOCUS`, `SimView`) |
| **Framework & Template** (6) | `#19`, `#20`, `#21`, `#22`, `#23`, `#38` |
| **Protocol** (3) | `P01` (T2 RARE-vfl mouse brain), `P02` (T2 RARE-vfl rat brain), `P03` (CASL perfusion mouse brain) |
| **Test Dataset** (1) | `#28` (`cecilyen/PV360_StdData`) |

---

## 4. Field-by-Field Metadata Coverage Matrix

### 4.1 Overall Coverage Across All 78 Entries (and by Source Table)

Table 4 reports exact counts and percentages across all 13 audited metadata dimensions, comparing all 78 entries against the three existing `CATALOG.md` tables.

| Metadata field | State / value | All 78 entries | Numbered (`#1–54`) | Toolboxes (`T01–T21`) | Protocols (`P01–P03`) |
|---|---|---:|---:|---:|---:|
| **ParaVision version** | Explicit scanner PV version | 53 (67.9%) | 50 (92.6%) | 0 (0.0%) | 3 (100.0%) |
| | Data-compat / recon-only note | 5 (6.4%) | 4 (7.4%) | 1 (4.8%) | 0 (0.0%) |
| | Missing / unspecified | 20 (25.6%) | 0 (0.0%) | 20 (95.2%) | 0 (0.0%) |
| **PV generations** *(multi-label)* | PV5 | 3 (3.8%) | 3 (5.6%) | 0 (0.0%) | 0 (0.0%) |
| | PV6 | 48 (61.5%) | 47 (87.0%) | 1 (4.8%) | 0 (0.0%) |
| | PV360 | 14 (17.9%) | 10 (18.5%) | 1 (4.8%) | 3 (100.0%) |
| | PV7 | 8 (10.3%) | 8 (14.8%) | 0 (0.0%) | 0 (0.0%) |
| | Spans 2+ PV generations | 16 (20.5%) | 15 (27.8%) | 1 (4.8%) | 0 (0.0%) |
| **Field strength** | Verified (explicit in paper/README/protocol) | 24 (30.8%) | 21 (38.9%) | 0 (0.0%) | 3 (100.0%) |
| | Inferred (from group scanner/papers) | 9 (11.5%) | 9 (16.7%) | 0 (0.0%) | 0 (0.0%) |
| | Universal / field-portable | 7 (9.0%) | 7 (13.0%) | 0 (0.0%) | 0 (0.0%) |
| | Unspecified / missing | 38 (48.7%) | 17 (31.5%) | 21 (100.0%) | 0 (0.0%) |
| **Species / anatomy / subject** | Specific species or organ/model | 34 (43.6%) | 28 (51.9%) | 3 (14.3%) | 3 (100.0%) |
| | Generic (`preclinical`, `universal`, `phantom`) | 27 (34.6%) | 26 (48.1%) | 1 (4.8%) | 0 (0.0%) |
| | Missing | 17 (21.8%) | 0 (0.0%) | 17 (81.0%) | 0 (0.0%) |
| **Modality / tags** | Dedicated modality section heading | 48 (61.5%) | 48 (88.9%) | 0 (0.0%) | 0 (0.0%) |
| | Catch-all (`Specialized & test fixtures`) | 6 (7.7%) | 6 (11.1%) | 0 (0.0%) | 0 (0.0%) |
| | Prose / title only (no modality field) | 24 (30.8%) | 0 (0.0%) | 21 (100.0%) | 3 (100.0%) |
| | Structured per-entry `tags` field | **0 (0.0%)** | **0 (0.0%)** | **0 (0.0%)** | **0 (0.0%)** |
| **Usage / strengths** | Full (application + strengths + README) | 54 (69.2%) | 54 (100.0%) | 0 (0.0%) | 0 (0.0%) |
| | Brief (table + README bullet/row) | 18 (23.1%) | 0 (0.0%) | 18 (85.7%) | 0 (0.0%) |
| | Single table line only (no README) | 6 (7.7%) | 0 (0.0%) | 3 (14.3%) | 3 (100.0%) |
| **Access mode** | Public source repository (GitHub) | 41 (52.6%) | 20 (37.0%) | 21 (100.0%) | 0 (0.0%) |
| | Request (private GitHub repository) | 9 (11.5%) | 9 (16.7%) | 0 (0.0%) | 0 (0.0%) |
| | Public direct download (open web/OSF) | 5 (6.4%) | 5 (9.3%) | 0 (0.0%) | 0 (0.0%) |
| | Public direct download (Cloudflare-blocked) | 5 (6.4%) | 5 (9.3%) | 0 (0.0%) | 0 (0.0%) |
| | Request (web form + EULA) | 5 (6.4%) | 5 (9.3%) | 0 (0.0%) | 0 (0.0%) |
| | Request (email or forum; no code repo) | 5 (6.4%) | 5 (9.3%) | 0 (0.0%) | 0 (0.0%) |
| | Public binary + private source (transfer agr.) | 4 (5.1%) | 4 (7.4%) | 0 (0.0%) | 0 (0.0%) |
| | Forum attachment (login-gated) | 3 (3.8%) | 0 (0.0%) | 0 (0.0%) | 3 (100.0%) |
| | Public download with eval-only license | 1 (1.3%) | 1 (1.9%) | 0 (0.0%) | 0 (0.0%) |
| **Software license (in docs)** | Explicit open-source SPDX named | 7 (9.0%) | 4 (7.4%) | 3 (14.3%) | 0 (0.0%) |
| | Bruker PCI / EULA / transfer terms noted | 22 (28.2%) | 21 (38.9%) | 1 (4.8%) | 0 (0.0%) |
| | Explicitly stated "no license file" | 3 (3.8%) | 2 (3.7%) | 1 (4.8%) | 0 (0.0%) |
| | Undocumented in `CATALOG.md` / READMEs | 46 (59.0%) | 27 (50.0%) | 16 (76.2%) | 3 (100.0%) |
| **Public URL status** | Publicly reachable URL | 56 (71.8%) | 35 (64.8%) | 21 (100.0%) | 0 (0.0%) |
| | Private GitHub repo URL (404 to public) | 9 (11.5%) | 9 (16.7%) | 0 (0.0%) | 0 (0.0%) |
| | Cloudflare-blocked institutional URL (403) | 5 (6.4%) | 5 (9.3%) | 0 (0.0%) | 0 (0.0%) |
| | Login-gated PCI forum URL | 5 (6.4%) | 2 (3.7%) | 0 (0.0%) | 3 (100.0%) |
| | No entry webpage or repo URL | 3 (3.8%) | 3 (5.6%) | 0 (0.0%) | 0 (0.0%) |
| **Contact presence (boolean)** | Local email recorded: **YES** | 35 (44.9%) | 29 (53.7%) | 6 (28.6%) | 0 (0.0%) |
| | Named PI/author (no email): **YES** | 28 (35.9%) | 16 (29.6%) | 12 (57.1%) | 0 (0.0%) |
| | GitHub handle / anonymous staff only | 15 (19.2%) | 9 (16.7%) | 3 (14.3%) | 3 (100.0%) |
| | **Contact Consent** = `approved` | **0 (0.0%)** | **0 (0.0%)** | **0 (0.0%)** | **0 (0.0%)** |
| **Install instructions** | Entry-specific steps | 24 (30.8%) | 24 (44.4%) | 0 (0.0%) | 0 (0.0%) |
| | Group-level generic install block only | 16 (20.5%) | 16 (29.6%) | 0 (0.0%) | 0 (0.0%) |
| | Missing | 38 (48.7%) | 14 (25.9%) | 21 (100.0%) | 3 (100.0%) |
| **Companion links** | Linked to separate entry | 51 (65.4%) | 33 (61.1%) | 18 (85.7%) | 0 (0.0%) |
| | Bundled inside same repo/archive | 10 (12.8%) | 10 (18.5%) | 0 (0.0%) | 0 (0.0%) |
| | Both bundled and externally linked | 2 (2.6%) | 2 (3.7%) | 0 (0.0%) | 0 (0.0%) |
| | None | 15 (19.2%) | 9 (16.7%) | 3 (14.3%) | 3 (100.0%) |
| **Test data links** | External dataset URL (Zenodo) | 4 (5.1%) | 4 (7.4%) | 0 (0.0%) | 0 (0.0%) |
| | Bundled example data / `.seq` / `.dwseq` | 8 (10.3%) | 6 (11.1%) | 2 (9.5%) | 0 (0.0%) |
| | Entry is itself a **Test Dataset** | 1 (1.3%) | 1 (1.9%) | 0 (0.0%) | 0 (0.0%) |
| | None | 65 (83.3%) | 43 (79.6%) | 19 (90.5%) | 3 (100.0%) |
| **Citations & BibTeX** | Explicitly linked via inline bibkey | 29 (37.2%) | 24 (44.4%) | 5 (23.8%) | 0 (0.0%) |
| | In `references.bib`, cited without bibkey | 11 (14.1%) | 8 (14.8%) | 3 (14.3%) | 0 (0.0%) |
| | Unindexed reference (not in `references.bib`) | 4 (5.1%) | 2 (3.7%) | 2 (9.5%) | 0 (0.0%) |
| | No citation | 34 (43.6%) | 20 (37.0%) | 11 (52.4%) | 3 (100.0%) |
| **DOI coverage** | Verified DOI in `references.bib` | 39 (50.0%) | 31 (57.4%) | 8 (38.1%) | 0 (0.0%) |
| | PMID only (no DOI in `references.bib`) | 1 (1.3%) | 1 (1.9%) | 0 (0.0%) | 0 (0.0%) |
| | Non-DOI / unindexed citation | 4 (5.1%) | 2 (3.7%) | 2 (9.5%) | 0 (0.0%) |
| | No citation / no DOI | 34 (43.6%) | 20 (37.0%) | 11 (52.4%) | 3 (100.0%) |

### 4.2 Coverage Stratified by Canonical Entry Category

Table 5 shows where the sharpest metadata gaps cluster when stratified by the five canonical **Entry Categories**.

| Field (present / explicit metric) | **Pulse Sequence** (n=43) | **Recon & Analysis Toolbox** (n=25) | **Framework & Template** (n=6) | **Protocol** (n=3) | **Test Dataset** (n=1) |
|---|---:|---:|---:|---:|---:|
| Explicit PV version (or data-compat) | 43 (100.0%) | 5 (20.0%) | 6 (100.0%) | 3 (100.0%) | 1 (100.0%) |
| Multi-PV-generation support | 14 (32.6%) | 1 (4.0%) | 1 (16.7%) | 0 (0.0%) | 0 (0.0%) |
| Verified field strength | 18 (41.9%) | 3 (12.0%) | 0 (0.0%)* | 3 (100.0%) | 0 (0.0%) |
| Unspecified field strength | 15 (34.9%) | 22 (88.0%) | 0 (0.0%)* | 0 (0.0%) | 1 (100.0%) |
| Specific species / anatomy | 25 (58.1%) | 6 (24.0%) | 0 (0.0%) | 3 (100.0%) | 0 (0.0%) |
| Full usage & strengths | 43 (100.0%) | 4 (16.0%) | 6 (100.0%) | 0 (0.0%) | 1 (100.0%) |
| Publicly reachable URL | 25 (58.1%) | 25 (100.0%) | 5 (83.3%) | 0 (0.0%) | 1 (100.0%) |
| License documented (any form) | 24 (55.8%) | 5 (20.0%) | 3 (50.0%) | 0 (0.0%) | 0 (0.0%) |
| Local email recorded (`YES`) | 24 (55.8%) | 9 (36.0%) | 2 (33.3%) | 0 (0.0%) | 0 (0.0%) |
| Entry-specific or generic install steps | 37 (86.0%) | 1 (4.0%) | 2 (33.3%) | 0 (0.0%) | 0 (0.0%) |
| Companion link or bundled tool | 37 (86.0%) | 20 (80.0%) | 6 (100.0%) | 0 (0.0%) | 0 (0.0%) |
| Test data link or bundled data | 5 (11.6%) | 4 (16.0%) | 3 (50.0%) | 0 (0.0%) | 1 (100.0%) |
| Linked to `references.bib` (with or w/o key) | 30 (69.8%) | 10 (40.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |
| Verified DOI in `references.bib` | 29 (67.4%) | 10 (40.0%) | 0 (0.0%) | 0 (0.0%) | 0 (0.0%) |

*\*All 6 **Frameworks & Templates** (`#19–23`, `#38`) have `field_strength = universal` by design.*

### 4.3 Deep-Dive: Software License Gap (Catalogue Docs vs. Public Upstream Repositories)

Comparing `CATALOG.md` and `catalog/*/README.md` against actual `LICENSE` files inside the **50 public** cloned GitHub repositories in the **Local Mirror** (46 entries backed by 47 public repositories, plus 3 public umbrella/portal repositories) exposes both undocumented licenses and unlicensed public code:

- **21 of 50 (42.0%) public cloned repositories contain a `LICENSE` or `LICENSE.md` file** (14 MIT, 4 GPL-3.0, 2 Apache-2.0, 1 custom AMU/CNRS license in `lsoustelle/ihmt_proc`; note that one of the 14 MIT files belongs to the umbrella index repository `mdbudde/mcw_Preclinical_MRIsequences`).
- **29 of 50 (58.0%) public cloned repositories contain no `LICENSE` file at all**, making them all-rights-reserved by default despite being publicly visible on GitHub.
- **13 Catalogue Entries carry an upstream public `LICENSE` file that is missing or only partially documented in `CATALOG.md` and `catalog/*/README.md`:**
  - Undocumented in both `CATALOG.md` and `catalog/*/README.md` (10 entries): `#11` (`CRMSB/PAPER_MP2RAGE_CS`, Apache-2.0), `T01` (`jiadixu/AmideCEST-aliphaticNOE`, GPL-3.0), `T02` (`LinChenMRI/ANNCEST`, MIT), `T03` (`LinChenMRI/MLSVD-CEST`, MIT), `T04` (`LinChenMRI/AD-OnVDMP`, MIT), `T06` (`mdbudde/PVRecordPhysio`, GPL-3.0), `T13` (`lsoustelle/tMPPCA`, MIT), `T19` (`maximeYon/Bruker_EPI_Reco`, MIT), `T20` (`LinChenMRI/FOCUS`, MIT), and `T21` (`isi-nmr/simview`, Apache-2.0). Note that `T19`–`T21` had their SPDX identifiers noted only in `binaries/README.md` lines 174–176.
  - Dual-license tension (3 entries): `#7` (`CRMSB/SEQ_BRUKER_a_MP2RAGE_CS_360`) and `#8` (`CRMSB/PAPER_subspace_MESE`) each carry a top-level MIT `LICENSE` file covering their Julia reconstruction code, while CRMSB's documentation requires emailing the PI to sign a sequence transfer agreement for publication use of the Bruker binary; `T12` (`lsoustelle/ihmt_proc`) carries a custom AMU/CNRS `LICENSE.md` plus a separately licensed CRMBM `ihMT-MoCo` module.
- **Over-generalized license claim:** `catalog/mda-mrsl/README.md` line 9 states `"Both are MIT/open"`, yet only `#36` (`mda-mrsl/PV6-HPMR`) contains an MIT `LICENSE` file; `#37` (`mda-mrsl/PV-BSXmit`) has no `LICENSE` file upstream.

### 4.4 Deep-Dive: Contact Presence and Contact Consent Audit

Per `AGENTS.md` and `GLOSSARY.md`, direct contact details must remain strictly local until **Contact Consent** reaches `approved`. Table 6 audits contact presence as booleans only.

| File | Direct email present locally (YES/NO) | Count of unique local email addresses (excluding `git` SSH remotes) | Contact Consent status |
|---|:---:|---:|---|
| `CATALOG.md` | **YES** | 1 | `pending` |
| `catalog/crmbm-soustelle/README.md` | **YES** | 2 *(1 researcher + 1 AMU tech transfer)* | `pending` |
| `catalog/crmsb/README.md` | **YES** | 1 | `pending` |
| `catalog/douglas-cic/README.md` | **YES** | 1 | `pending` |
| `catalog/frydman-weizmann/README.md` | **YES** | 7 *(5 in-scope + 2 uncatalogued/Siemens tools)* | `pending` |
| `catalog/mcw-budde/README.md` | **YES** | 1 *(also 1 `git` SSH clone string)* | `pending` |
| `catalog/mda-mrsl/README.md` | **YES** | 1 | `pending` |
| `catalog/pulseq-bruker/README.md` | **YES** | 1 *(shared with MCW)* | `pending` |
| `catalog/remmi-vanderbilt/README.md` | **YES** | 2 | `pending` |
| `catalog/cest-community/README.md` | **NO** | 0 *(names + PCI forum handles only)* | `pending` |
| `catalog/independents/README.md` | **NO** | 0 *(names or GitHub handles only)* | `pending` |
| `catalog/jena-reichenbach/README.md` | **NO** | 0 *(named PI/author, no email recorded)* | `pending` |
| `catalog/jhu-xu/README.md` | **NO** | 0 *(named PI, no email recorded)* | `pending` |
| `catalog/test-data/README.md` | **NO** | 0 *(GitHub handle only)* | `pending` |
| **Total deduplicated across all files** | **9 of 14 files** | **15 unique addresses** | **100% `pending`** |

Notice an operational gap: Jena (`#29`–`#30`) is an email-only private share with no public repository, yet `catalog/jena-reichenbach/README.md` records no email address locally. Conversely, `catalog/frydman-weizmann/README.md` records 7 personal email addresses even though all four Bruker entries (`#31`, `#33`–`#35`) are direct public downloads that do not require emailing an author.

### 4.5 Deep-Dive: BibTeX (`references.bib`) and Citation Audit

Programmatic cross-referencing of all **55** entries in `references.bib` against `CATALOG.md` and all 13 `catalog/*/README.md` files yields the exact reconciliation in Table 7.

| `references.bib` audit metric | Count | Share of 55 | Specific keys / primary source |
|---|---:|---:|---|
| Total BibTeX entries | **55** | 100.0% | 54 `article` + 1 `inproceedings` (`hung2022varfliprare`) |
| Explicitly linked via inline `(bibkey)` | **36** | 65.5% | Linked across 29 **Catalogue Entries** |
| Cited by DOI or title **without** inline bibkey | **17** | 30.9% | `catalog/jhu-xu/README.md` (11), `catalog/jena-reichenbach/README.md` (3: `hennig2003traps`, `hennig2004epg`, `weigel2012diffusion`), `catalog/frydman-weizmann/README.md` (3: `beneliezer2011spen`, `schmidt2014multislice`, `solomon2017spendti`) |
| **True orphans** (unreferenced in all Markdown docs) | **2** | 3.6% | `sui2021amide` (JHU 3 T radial amide CEST), `layton2017pulseq` (foundational Pulseq paper; `catalog/pulseq-bruker/README.md` has no `Cite:` blocks) |
| Missing `doi` field in `references.bib` | **2** | 3.6% | `meyer2021pcasl`, `lee2024pcasl` (have PMID in `note`, no DOI) |
| Missing `volume` and `pages` fields | **8** | 14.5% | `chen2020dglucose`, `chen2020highsensitivity`, `sui2021amide`, `trotier2022csmp2rage`, `meyer2021pcasl`, `lee2024pcasl`, `hung2022varfliprare`, `loubrie2022muscle` |
| Truncated author list (`and others`) | **3** | 5.5% | `trotier2022csmp2rage`, `meyer2021pcasl`, `lee2024pcasl` |
| Entries carrying `PMID` in `note` | **5** | 9.1% | `lee2021dwbir`, `meyer2021pcasl`, `lee2024pcasl`, `loubrie2022muscle`, `montrazi2023dmi` |

**Unindexed citations appearing in `catalog/*/README.md` but absent from `references.bib` (6 items):**

1. **Corbin et al., under submission in MRM (2023–2024)** — cited for `#10` (`catalog/crmsb/README.md` L113); no DOI or BibTeX record.
2. **2018 ISMRM poster (`ISMRM_Budde_vfaRARE_Rat.pdf`)** — cited for `#17` (`catalog/mcw-budde/README.md` L84); bundled inside private repository, no DOI or BibTeX record.
3. **Krämer et al., ISMRM 2017 abstract #5082** — cited for `#29` Gibbs-ringing filter (`catalog/jena-reichenbach/README.md` L34, L93); no DOI or BibTeX record.
4. **Montrazi et al. ("Deuterium imaging of the Warburg effect…")** — cited for `#35` / `T10` (`catalog/frydman-weizmann/README.md` L101); incomplete bibliographic data, no year/journal/DOI or BibTeX record.
5. **Frydman NMR Biomed review** — cited in the field-strength table for `#31`/`#33` (`catalog/frydman-weizmann/README.md` L45); no title, year, DOI, or BibTeX record.
6. **Veraart / Olesen tensor MP-PCA method** — cited for `T13` `lsoustelle/tMPPCA` (`catalog/crmbm-soustelle/README.md` L117); no full citation or BibTeX record.

In addition, two JHU entries in `catalog/jhu-xu/README.md` (`zhou2020glycogen` on L63 and `huang2020glucose` on L96) omit inline DOI links even though `references.bib` already stores their verified DOIs, and one Zenodo data DOI (`10.5281/zenodo.10908742` for `#10`) appears in Markdown without a structured dataset-citation record.

---

## 5. Structural Edge Cases the Future Schema Must Handle

A flat spreadsheet or single-URL record per entry will break on at least **10 structural edge cases** verified in the existing **Catalogue**.

### Edge Case 1: Multi-ParaVision-Version Support and OS-Specific Builds
- **Evidence:** 16/78 entries (20.5%), including 14/43 **Pulse Sequences** (32.6%), span two or more ParaVision generations: `#8` (PV6.0.1 + PV360 3.5/3.6), `#13` (PV360.1.1 + PV360.3.6 + PV7), `#14` (PV6.0.1 + PV7), `#16` (PV6.0.1 + `PV-360.3.6` release branch in `catalog/mcw-budde/README.md` L130), `#19` (PV6.0.1 + PV360), `#35` (PV6.0.1 + PV360 3.3), `#39–43` (PV6.0.1 + PV7), `#45` (PV6.0.1 + PV360 3.5), `#46` (PV5.1 + PV6.0.1), `#49` (PV6.0.1 + partial PV6.0.0 & PV360), `#54` (PV5.x/6.0-era), and `T14` (`maximeYon/MMD`, reads PV6 + PV360).
- **Sub-cases:**
  - **OS-specific archives:** `#33` (`SPEN-180`) ships separate CentOS 5 and CentOS 7 tarballs for PV6.0.x (`catalog/frydman-weizmann/README.md` L66, L71).
  - **Per-version maturity flags:** `#13` flags `PV360.3.6` as *"compiles, not fully tested"* (`catalog/mcw-budde/README.md` L100); `#49` marks PV6.0.0 and PV360 as *"partial support"* (`catalog/remmi-vanderbilt/README.md` L17); `#27` targets pre-release `PV7.0.0.b.105` (`catalog/independents/README.md` L39).
  - **Sequence PV version vs. companion toolbox PV version:** `#44` (`my_DtiEpi`) is a PV6.0.1 **Pulse Sequence**, whereas its companion `T14` (`MMD`) also reads PV360 datasets (`CATALOG.md` L122).
- **Schema requirement:** Model `paravision_support` as an array of structured version objects (`generation`, exact `version_range`, `os_target`, `support_status`: `tested | partial | experimental | data_reader_only`, and optional per-version artifact/repository link).

### Edge Case 2: Many-to-Many Mapping Between Entries, Methods, and Repositories
- **One repository containing multiple ParaVision methods:**
  - `#54` (`zenghf/NMRTool`): **8** complete ParaVision method directories (`N15cestRARE`, `csRARERandEnc`, `cscestRARE`, `cscestRAREsingle`, `fpEPI`, `fpRARE`, `hmqcRARE`, `hmqcRARE2`) plus Python/MATLAB simulation tools (verified in public GitHub repository `zenghf/NMRTool`, correcting `catalog/independents/README.md` L92 which says "Seven").
  - `#49` (`remmi-toolbox/remmi-bruker`): 3 methods (`remmiRARE`, `remmiFLASH`, `remmiWAVE`), with `remmiRARE` itself combining diffusion, MSE, and SIR-qMT (`catalog/remmi-vanderbilt/README.md` L22–26).
  - `#25` (`sloubrie/SEQ_Bruk_MP-MRI_muscle`): 3 methods (`sl_radialT1_2D`, `sl_trigMSME`, `sl_trigSINGLEPULSE`).
  - `#35` (Weizmann DMI zip): 4 `.PvUserSrcMethod` archives across 2 PV versions (`catalog/frydman-weizmann/README.md` L91–95).
  - `#18` (pCASL RARE + FLASH), `#41` (ihMT RAREst + RAGE), `#45` (PV6 EPI + RARE + PV360 v3.5 EPI/CESL), `#46` (CEST-FISP / RARE / uTE), and `#53` (`tnnc_2D_LS1102` + `Angio` variant).
- **One entry spanning multiple upstream repositories or mirrors (with drift):**
  - `#13` wraps 3 separate MCW private repositories; `#14` wraps 2; `#10` combines 2 public CRMSB repositories (`Reco_MESE_RAD` + `MESE_MOCO_traj`); `#6`–`#9` each pair a public binary repository with 1 or 2 private source repositories (`#8` has two private source repositories: `SEQ_BRUKER_a_MSME_CS` and `SEQ_BRUKER_a_MESE_CS_360`); `#19` pairs a private code repository with a public access-portal repository (`mdbudde/bruker_pulseq_public`).
  - `#45` (CEST-MRF) is distributed on both OSF (`osf.io/52bsg`) and GitHub (`dkorenchan/BrukerCESTmethod_processingPipeline`), and the two copies **diverged**: the OSF `cest_MRF_EPI.zip` (2025-01-17) is a newer revision than the GitHub copy (`REVIEW.md` L159; `binaries/README.md` L186–188).
- **Multiple entries sharing one upstream webpage:** `#39` and `#40` share `https://crmbm.univ-amu.fr/resources/frepi-bruker/`; `#1`–`#5` share `pages.jh.edu/jxu37/resource.html`; `#31`, `#33`–`#35` share Weizmann's Frydman software page.
- **Schema requirement:** Decouple **Catalogue Entry** from upstream `distributions[]` / `artifacts[]` (allowing 1:N and N:1 URLs, per-artifact role `binary | source | portal | docs | recon | alternate_host`, and per-entry `included_methods[]` listing individual Bruker method names).

### Edge Case 3: Sequence-Family Hierarchies, Version Lineages, and Cross-Group Equivalents
- **Intra-group families and version lineages:**
  - MCW diffusion family: `#12` (`DWEpiWave v7` PV6) ↔ `#13` (`DWEpiWave v7` PV360/PV7) → `#14` (`DWWaveStan v7`, RARE readout sibling) and `#15` (`DWEpiWave v8`, complete `.dwseq` rewrite dropping EPI/rFOV) (`catalog/mcw-budde/README.md` L44–52, L111).
  - Weizmann SPEN lineage: `#31` (`SPEN PV5.1`) → `#33` (`SPEN-180` PV6) → `#34` (`SPEN-DTD` PV6) (`catalog/frydman-weizmann/README.md` L26–39).
  - Direct version/feature siblings: `#6` ↔ `#7` (CRMSB MP2RAGE+CS PV6 → PV360), `#29` ↔ `#30` (Jena `varFlipRARE_ES` + `_MT` prep modules), `#50` ↔ `#51` (Duke QIAL custom vs. golden-angle UTE3D), `#39` ↔ `#40` (CRMBM `DW-frEPI` vs. `frEPI`), `#1` ↔ `#2` (JHU `cestRARE` vs. `cestRAREst`).
- **Cross-Research-Group functional equivalents:**
  - Variable-flip-angle RARE (TRAPS): `#17` (MCW `mcw_vfaRAREv1`) vs. `#29`/`#30` (Jena `kh_varFlipRARE_ES`), explicitly compared in `catalog/jena-reichenbach/README.md` L95–108.
  - Reversed phase-encode DTI-EPI for FSL `topup`: `#39` (CRMBM `DW-frEPI`), `#44` (Yon `my_DtiEpi`), and `#48` (Douglas CIC `reversedDtiEpi`), cross-referenced in `catalog/douglas-cic/README.md` L23–25.
  - MR Fingerprinting: `#27` (`nifm-gin/Bruker-MRF`), `#38` (`PvTemplate` MRF example), and `#45` (CEST-MRF).
- **Schema requirement:** Support typed directed/undirected entry relations (`family_id`, `supersedes`, `pv_port_of`, `variant_of`, `alternative_to`) rather than encoding hierarchy only in prose.

### Edge Case 4: Hybrid / Dual-Category Entries, Auxiliary Scanner Assets, and Many-to-Many Companion Links
- **Hybrid entries bundling multiple categories in one repository or archive:**
  - **Pulse Sequence + Reconstruction & Analysis Toolbox:** `#6`, `#7`, `#8`, `#9`, `#31`, `#33`, `#36`, `#37`, `#45` (`dkorenchan`), and `#54` (`NMRTool`).
  - **Pulse Sequence + Protocol:** `#3`, `#4`, `#5`, `#8`, and `#29` bundle ready-to-run `.PvProtocols` files alongside sequence methods.
  - **Reconstruction & Analysis Toolbox + Hardware CAD & Firmware:** `#32` (`CRMSB/NMRBiomed_Loubrie_setup`) bundles MATLAB reconstruction, a FreeCAD 3D-printable muscle-stimulation rig (`*.FCStd`), and an Arduino trigger sketch (`*.ino`) (`catalog/crmsb/README.md` L132–133).
  - **Pulse Sequence + Auxiliary Scanner Assets:** Required RF shapes (`sech80.inv` `#4`, `bibp.inv` `#5`, `tanhtanBIR4*.inv` `#16`, `FERMI_BlochSiegert.exc` `#37`, 24 shapes in `#22`), custom ParaVision layout XML (`kh_Encoding.xml` `#29`), and shell macros (`bsTransmitGainShell` `#37`).
- **Many-to-many companion graph:**
  - JHU `#1`–`#3` feed `T01` (`PLOF`), `T02` (`ANNCEST`), `T03` (`MLSVD-CEST`), and `T20` (`FOCUS`); `#4` feeds `T05`; `#5` feeds `T04`.
  - `#12` (`DWEpiWave v7`) uses external-group `T07` (`blochchainlab/bruker`) plus `T06` (`PVRecordPhysio`).
  - `#42` (`MT-SPGR`) and `#43` (`AFI`) together feed `T11` (`lsoustelle/qMT`).
  - Pulseq interpreters (`#19`, `#20`, `#23`) pair many-to-many with PyPulseq generator/test suites (`#21`, `#22`).
- **Schema requirement:** Keep one primary `entry_category` (from the five canonical **Entry Categories**) plus optional `secondary_roles[]` (e.g., `bundled_recon`, `bundled_protocol`, `bundled_test_data`, `hardware_design`, `rf_shape_library`) and a first-class many-to-many `related_entries[]` edge list with typed roles (`reconstructs`, `processes`, `designs_waveforms_for`, `calibrates_for`, `validates`, `tests`).

### Edge Case 5: Non-Bruker Reference Companions and Multi-Vendor Scope
- **Evidence:**
  - `#11` (`CRMSB/PAPER_MP2RAGE_CS`) is explicitly a **3 T human Siemens Prisma** Gadgetron reconstruction (`catalog/crmsb/README.md` L116) kept as the benchmark reference for Bruker `#6`/`#7`.
  - `#10` (`CRMSB/Reco_MESE_RAD`) is an offline reconstruction developed primarily for 3 T human data and also applied to Bruker preclinical data (`catalog/crmsb/README.md` L108–110).
  - `T18` (`remmi-toolbox/remmi-matlab`) reads both Bruker and Varian/Agilent datasets (`catalog/remmi-vanderbilt/README.md` L30).
  - `catalog/frydman-weizmann/README.md` L123 mentions a Siemens Prisma SPEN recon archive (`spen_recon_siemens_v2p1.zip`, not mirrored).
- **Schema requirement:** Add an explicit `platform_scope` / `vendor_compatibility[]` field (`bruker_paravision`, `siemens_reference`, `varian_agilent`, `hardware_independent_pulseq`) and a boolean `is_non_bruker_reference` flag so `#11` is clearly badged in search filters.

### Edge Case 6: Non-Public URL States, Access Procedures, Repository Renames, and Upstream Hazards
- **Evidence across URL and access states:**
  - **No public URL (3 entries):** `#18` (MCW `pCASL`, email-only), `#29` and `#30` (Jena `varFlipRARE_ES` / `_MT`, private share with no repository or **Research Group** download page).
  - **Cloudflare-blocked institutional URL (5 entries):** `#1`–`#5` (`pages.jh.edu/jxu37/resource.html`) return HTTP 403 outside JHU networks (`CATALOG.md` L68).
  - **Login-gated forum URL (5 entries):** `#46`, `#47`, and `P01`–`P03` point to `pci-community.com` topics requiring authenticated login (`catalog/cest-community/README.md` L10, L35, L45; `CATALOG.md` L355–359).
  - **Expected-404 private GitHub URLs (9 entries):** `#12`–`#17`, `#19`, `#48`, `#49` (plus private source repos for `#7`–`#9`) intentionally return HTTP 404 to unauthenticated checks.
  - **Form + EULA + mandatory acknowledgement text (5 entries):** CRMBM `#39`–`#43` require submitting an institutional web form, accepting a non-commercial EULA, and printing a verbatim acknowledgement sentence in publications (`catalog/crmbm-soustelle/README.md` L23–35).
  - **Public binary with mandatory post-download transfer agreement (4 entries):** CRMSB `#6`–`#9` allow anonymous binary downloads yet require emailing the PI to sign a transfer agreement before publishing results (`catalog/crmsb/README.md` L7–11).
  - **Repository renames, forks, obsolete hosts, and upstream link bugs:**
    - `mdbudde/mcw_DWEpiWavev8` redirects via GitHub rename to `mcw_DWEpiWavev8_PV6` (`REVIEW.md` L133–135).
    - `Douglas-Cerebral-Imaging-Centre/reversed-dti-epi` (`#48`) changed state from nonexistent 404 to private-accessible (`REVIEW.md` L129–132).
    - `CRMSB/SEQ_BRUKER_A_MP2RAGE_CS_PUBLIC` is a duplicate fork of `aTrotier/SEQ_BRUKER_A_MP2RAGE_CS_PUBLIC` (`#6`, `catalog/crmsb/README.md` L146).
    - MCW's legacy OSF URLs (`osf.io/t9vqn`, `osf.io/ngu4a`) are obsolete (`binaries/README.md` L285–288).
    - Weizmann's software page `.7z` link for `#31` erroneously points to a VNMRJ `xspenssinstall.7z` file instead of Bruker SPEN (`catalog/frydman-weizmann/README.md` L62).
    - `lsoustelle/MR_sequences` upstream README mis-cites `hertanu2023cuprizone` with Part II's DOI (`catalog/crmbm-soustelle/README.md` L80–82).
- **Schema requirement:** Replace any single `url` string with structured `access` (`access_mode`, `request_channel`: `direct | email | web_form | github_discussion | github_issue | pci_forum`, `requires_eula`, `acknowledgement_text`, `public_landing_url`, `distribution_urls[]` each carrying `reachability`: `public | private_404_expected | network_restricted_403 | login_gated | deprecated_redirect` and `known_upstream_caveats[]`). Automated link-checkers must not flag `private_404_expected` or `network_restricted_403` as broken links.

### Edge Case 7: Dual / Composite Licensing and Bruker PCI Non-Redistribution
- **Evidence:** Bruker user-method source code is non-redistributable under the Bruker PCI community license (`CATALOG.md` L367–372). Consequently, a single entry often carries **two different licenses simultaneously**:
  - `#7` and `#8` have MIT `LICENSE` files on GitHub (for Julia reconstruction code) alongside CRMSB transfer agreements / Bruker PCI restrictions on the compiled ParaVision binary.
  - `#45` (`dkorenchan`) carries GPL-3.0 on GitHub while shipping ParaVision sequence zips alongside processing code.
  - `T12` (`lsoustelle/ihmt_proc`) carries a custom AMU/CNRS `LICENSE.md`, while its `ihMT-MoCo` step is separately licensed via CRMBM (`catalog/crmbm-soustelle/README.md` L116).
  - `#44` (`my_DtiEpi`) ships a Bruker evaluation-only `License.pdf` (`catalog/independents/README.md` L55), and `#48` (`reversedDtiEpi`) bundles `PvLicAgreement.txt` (`catalog/douglas-cic/README.md` L30–31).
  - 29 of 50 public cloned repositories carry no `LICENSE` file.
- **Schema requirement:** Support separate `sequence_license` (covering Bruker PCI / EULA / evaluation-only / transfer-agreement status) and `code_license_spdx` (allowing `MIT`, `GPL-3.0-only`, `Apache-2.0`, `NOASSERTION`, or `NONE` — distinguishing explicitly checked "no license file" from "not yet audited").

### Edge Case 8: Multi-Paper Citations, Citation Roles, Grey Literature, and Data DOIs
- **Evidence:**
  - Single entries cite up to 4 papers (`#39`, `#44`), and single papers span multiple entries (`trotier2019mp2rage` → `#6`, `#7`; `loubrie2022muscle` → `#25`, `#32`; `yon2020dtdspen` → `#34`, `#44`).
  - Citations play distinct semantic roles: **primary sequence paper** (`trotier2019mp2rage`), **application example** (`zhou2020glycogen` on `#3`), **background / enabling methodology** (`koay2011spiral`, `andersson2003topup`/`eddy` on `#39`–`#40`; `hennig2003traps`/`2004epg` on `#29`–`#30`; `witzel2008sirs` on `#52`), and **companion toolbox paper** (`perlman2022mrfdl` on `#45`/`T15`).
  - Entries also cite non-journal works without standard CrossRef journal DOIs: ISMRM conference abstracts (`hung2022varfliprare` with ISMRM DOI `10.58530/2022/1713`; Krämer ISMRM 2017 #5082 without DOI), an internal poster PDF (`#17`), a manuscript under submission (`#10`), PMID-only articles missing DOIs (`#18`), and Zenodo dataset DOIs (`#7`, `#8`, `#10`, `#11`).
- **Schema requirement:** Store `citations[]` as typed references (`bibkey`, `role`: `primary_method | companion_software | application | background_methodology | dataset`, `publication_type`: `journal_article | conference_abstract | poster | preprint_or_submitted | dataset`, plus optional `doi`, `pmid`, `url`) so entries without DOIs or formal BibTeX keys remain valid and render cleanly.

### Edge Case 9: Research Group Disambiguation, Mobile Researchers, and Contact Consent Gating
- **Evidence:**
  - **Acronym collision:** **CRMSB** (*Bordeaux*, UMR 5536 — `#6–11`, `#32`, `#22–23`) and **CRMBM** (*Marseille*, UMR 7339 — `#39–43`, `T11–T13`) are unrelated French laboratories (`CATALOG.md` L144–147).
  - **Affiliation error hazard:** `nifm-gin` (`#27`) is the Grenoble Institut des Neurosciences (France) and was previously misattributed to an Indian institute (`REVIEW.md` L145–147).
  - **Multi-institution collaborations and mobile authors:** `#45` spans MGH/Harvard, MSKCC, and Tel Aviv University; Maxime Yon spans Weizmann (`#33`–`#34`), Lund/Topgaard lineage, IHU Liryc Bordeaux, and Rennes (`#44`, `T14`, `T19`); Lin Chen spans JHU Xu (`T01`–`T04`) and Xiamen (`T20`); Stéphane Loubrie spans personal GitHub (`#25`) and CRMSB (`#32`).
  - **Contact privacy:** 15 real email addresses currently sit in local Markdown with `Contact Consent = pending`.
- **Schema requirement:** Model **Research Groups** as normalized entities with unique slugs (`crmsb-bordeaux`, `crmbm-marseille`, `nifm-gin-grenoble`, etc.), ROR / institution identifiers, and city/country fields; allow an entry to reference multiple **Research Groups** (`research_group_ids[]`); and isolate direct contact details into a consent-gated contact record (`name`, `role`, `contact_consent`: `pending | approved | declined`, `public_contact_url`, and local-only direct email stripped unless `contact_consent == "approved"`).

### Edge Case 10: Field-Strength Provenance, Multi-Field Ranges, and Hardware Calibration Caveats
- **Evidence:**
  - Field strength has four distinct states (`verified`, `inferred`, `universal`, `unspecified`) plus multi-value ranges (`4.7 T + 7 T` for `#25`/`#32`; `11.7 T` mouse + `3 T` human for `#5`; `3–15.2 T` for `#33`; `7–9.4 T` inferred for `#35`; `~4.7–7 T` in `#45` README vs. `unspecified` in `CATALOG.md`).
  - Hardware and calibration dependencies matter to scanner operators: hardcoded 9.4 T T2 flip-angle lists (`#17`, `#29`–`#30`), 11.7 T saturation-duration tuning (`#1`–`#5`), coil geometry (`>70 mm` volume coil covering the heart for `#4`; CryoProbe for `#29`, `#34`; volume coil for `P03`), and gradient sets (`GA12SHP 660 mT/m`, `BGA20`, `BGA12`, `BioSpec 70/30 USR`, `300 mT/m` PyPulseq target in `#22`).
- **Schema requirement:** Represent `field_strength` as a structured object (`status`: `verified | inferred | universal | unspecified`, `values_tesla[]` or `min_tesla`/`max_tesla`, `provenance_note`, `calibration_warning`, and optional `hardware_notes` for magnet/gradient/coil).

---

## 6. Cross-File Drift Detected in the Existing Markdown Catalogue

Auditing the Markdown files side-by-side uncovered 10 concrete contradictions caused by duplicating metadata manually across `CATALOG.md`, `catalog/*/README.md`, `references.bib`, and `binaries/README.md`:

| # | Contradiction / drift | Primary sources |
|---|---|---|
| 1 | `catalog/independents/README.md` L92 states `#54` (`zenghf/NMRTool`) holds **"Seven"** ParaVision method source trees, while listing **8** method names (verified: 8 method directories with `.ppg`/`.c` files exist). | `catalog/independents/README.md` L92–95; public repo `zenghf/NMRTool` |
| 2 | `catalog/cest-community/README.md` L36 & L58 and `catalog/frydman-weizmann/README.md` L119 still mark `acidoCEST_MRI_Matlab` and `pro_DMI_SSFP_RK_SK_SpecRecon` as **"not mirrored / link only"**, though both were cloned on 2026-08-14. | `catalog/cest-community/README.md` L36; `catalog/frydman-weizmann/README.md` L119; `REVIEW.md` L157–158 |
| 3 | `CATALOG.md` L94 lists `#16` (`DWBIR-RARE v4`) as `PV: 6.0.1` only, whereas `catalog/mcw-budde/README.md` L130 notes a `PV-360.3.6` release branch. | `CATALOG.md` L94; `catalog/mcw-budde/README.md` L130 |
| 4 | `CATALOG.md` L123 lists `#45` (`CEST-MRF`) field strength as `unspecified`, whereas `catalog/cest-community/README.md` L21 writes `unspecified (~4.7–7 T in the validation work)`. | `CATALOG.md` L123; `catalog/cest-community/README.md` L21 |
| 5 | `catalog/mda-mrsl/README.md` L9 says `"Both are MIT/open"`, whereas `#37` (`mda-mrsl/PV-BSXmit`) has no `LICENSE` file upstream. | `catalog/mda-mrsl/README.md` L9, L33; public repo `mda-mrsl/PV-BSXmit` |
| 6 | `catalog/independents/README.md` L40 calls `#27` (`nifm-gin/Bruker-MRF`) a `"single binary file"` and L41 immediately corrects this to `"source method, not compiled binary"`. | `catalog/independents/README.md` L40–41 |
| 7 | `catalog/independents/README.md` L28 states `#25` (`sloubrie/SEQ_Bruk_MP-MRI_muscle`) has `"No README — code only"`, whereas a stub `README.md` exists upstream. | `catalog/independents/README.md` L28; public repo `sloubrie/SEQ_Bruk_MP-MRI_muscle` |
| 8 | `REVIEW.md` L150 reports `~18` orphan `references.bib` entries, whereas 17 of the 19 unkeyed entries are cited in prose and only 2 are true orphans. | `REVIEW.md` L150; `references.bib`; `catalog/{jhu-xu,jena-reichenbach,frydman-weizmann}/README.md` |
| 9 | `binaries/README.md` L83 still lists the stale 2026-06-17 commit SHA for `Pierrickkk/Bruker_pulseq_sequence`, contradicting the 2026-08-14 refresh SHA on L158. | `binaries/README.md` L83, L158 |
| 10 | `catalog/crmsb/README.md` L3 misspells co-author Nadège Corbin as `"Nadedège Corbin"`. | `catalog/crmsb/README.md` L3 vs. `references.bib` L145 |

---

## 7. Priority Schema Recommendations for Downstream Tickets

1. **Make one structured data source authoritative** (e.g., validated YAML/JSON records per **Catalogue Entry** and per **Research Group**, plus a single BibTeX/CSL store) and generate all tables, category pages, and mindmaps from it to eliminate cross-file drift.
2. **Enforce the five canonical Entry Categories** (`pulse_sequence`, `toolbox`, `protocol`, `framework_template`, `test_dataset`) with optional `secondary_roles[]` so `#10`, `#11`, `#26`, `#32`, `#19–23`, `#38`, and `#28` land in their true categories while hybrid repositories remain accurately described.
3. **Define a controlled tag vocabulary** covering MRI contrast/modality, readout type, preparation module, nucleus (1H, 2H, 13C, 15N, 129Xe), and correction/analysis function, addressing the current 0% structured tag coverage.
4. **Separate public metadata from local-only contact secrets** via an explicit **Contact Consent** state machine (`pending`, `approved`, `declined`) and automated CI checks that block unapproved emails from entering tracked public files.
5. **Backfill the highest-leverage metadata gaps during migration:**
   - Import the 13 already-verified upstream public `LICENSE` files into the structured records and explicitly mark the remaining 29 unlicensed public repositories as `NONE`.
   - Attach inline bibkeys to all 17 prose-cited `references.bib` papers, link `layton2017pulseq` to `#19–23`, backfill DOIs for `meyer2021pcasl` and `lee2024pcasl` (and missing volume/pages on 8 BibTeX entries), and capture the 6 unindexed references with explicit non-DOI publication types.
   - Add per-entry documentation records for the 6 `CATALOG.md`-only entries (`T19`–`T21`, `P01`–`P03`) and decide whether to promote the 4 Zenodo **Test Datasets**, `PRO-SLAM`, and `StandardRat` to first-class **Catalogue Entries**.
