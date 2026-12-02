# Multi-label Entry Categories and Bruker Ecosystem Scope

Each **Catalogue Entry** carries one or more top-level **Entry Categories** (`categories[]`) across six canonical kinds (**Pulse Sequence**, **Protocol**, **Software & Tools**, **Framework & Template**, **Reference Dataset**, and **Hardware & CAD**), paired with granular `tags[]` for sub-roles, modalities, and languages. Inclusion covers the broader Bruker ParaVision MRI ecosystem—custom sequences, protocols (including reproducible parameter specifications), Bruker-native reconstruction/analysis/QC/converter/viewer software and forum scripts, Pulseq/ParaVision frameworks and simulators, reference and validation datasets, and Bruker MRI hardware/CAD models—provided at least one accessible artifact, reproducible specification, or explicit request channel exists.

## Considered Options

- **Single mutually exclusive `category` + `secondary_roles[]`:** Rejected because hybrid repositories (such as sequences bundling reconstruction code or test datasets, and software bundling rigs or protocol schedules) required arbitrary tie-break rules and split discoverability across two fields.
- **Flat `tags[]` only (no top-level categories):** Rejected because mixing high-level artifact kinds into dozens of technical and language tags removes the primary sidebar filter and clear visual badges that distinguish scanner sequences from software, reference datasets, and CAD models.
- **Custom-sequence-only scope excluding converters, stock-sequence toolboxes, forum scripts, and CAD:** Rejected because Bruker MRI practitioners actively need raw data converters (`pvraw`, `BrkRaw`), stock-sequence analysis/QC pipelines (`MRS4Brain`, `MP3`, `AIDAqc`), PCI-Community utilities, and Bruker-compatible 3D-printed cradles and coil designs in the same searchable **Catalogue**.

## Explicit Exclusions and Continuity

- **Out of scope:** Vendor-agnostic or clinical-first toolboxes without Bruker ParaVision integration (`qMRLab`, `ROCKETSHIP`, `CREAM_PDFF`, Siemens-only repos), single-study snapshots superseded by canonical toolboxes, general biological or disease study cohort datasets (only **Reference Datasets** are indexed), artifact-free journal papers with no shared files/parameters/request channel, analytical NMR/mass-spectrometry/FTIR/EPR tools, unrelated `"ParaVision"` name collisions, and raw dumps of proprietary Bruker vendor headers.
- **Legacy continuity:** Retain existing `#11` (`CRMSB/PAPER_MP2RAGE_CS`, tagged `platforms: [siemens_reference]`, with its paired Siemens Zenodo record attached rather than promoted) for continuity with the prior catalogue while excluding all new non-Bruker clinical/Siemens tools.
