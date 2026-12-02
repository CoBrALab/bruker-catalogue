# Bruker ParaVision MRI Sequence Catalogue

[![Browse Catalogue](https://img.shields.io/badge/Catalogue-cobralab.github.io%2Fbruker--catalogue-0f766e)](https://cobralab.github.io/bruker-catalogue/)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Data-CC%20BY%204.0-blue)](LICENSE-DATA)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-green)](LICENSE-CODE)

A searchable, schema-validated public index of Bruker ParaVision MRI **Pulse Sequences**, **Protocols**, **Software & Tools**, **Frameworks & Templates**, **Reference Datasets**, and **Hardware & CAD** designs, paired with verified citations, access instructions, and BibTeX exports.

**Live website:** <https://cobralab.github.io/bruker-catalogue/>

> **Important:** This repository and website index **public metadata, scholarly references, and author access procedures only**. No Bruker ParaVision sequence binaries, proprietary vendor headers, private source code, or unapproved personal email addresses are stored or redistributed here.

---

## Entry Categories

Each **Catalogue Entry** carries one or more of six **Entry Categories**:

- **Pulse Sequence (`pulse_sequence`):** Custom Bruker ParaVision MRI user methods (open download or request-to-access) that run on a scanner.
- **Protocol (`protocol`):** ParaVision scan programs, parameter files, waveform sets, or reproducible parameter specifications.
- **Software & Tools (`software`):** Reconstruction, processing, analysis, conversion, reader, viewer, QC, and utility software for custom or stock Bruker ParaVision acquisitions.
- **Framework & Template (`framework_template`):** Sequence-development scaffolds, pulse-sequence simulators or verifiers, and Pulseq-for-Bruker tools.
- **Reference Dataset (`reference_dataset`):** Phantom, official standard, or benchmark Bruker ParaVision MRI datasets for testing readers, converters, or reconstruction pipelines.
- **Hardware & CAD (`hardware_cad`):** 3D-printable animal holders, cradles, RF coil designs, phantom models, and custom trigger or stimulation rigs built for Bruker MRI systems.

---

## ParaVision Installation Overview

Bruker user-method source code is not freely redistributable under the [Bruker PCI-Community user-method license FAQ](https://pci-community.com/t/faq-sharing-of-user-methods/631). Upstream authors distribute methods in three main ways:

1. **Pre-compiled binary (`*.PvUserBinMethod`):**
   ```text
   1. Copy <sequence>.PvUserBinMethod to /opt/PV6.0.1/share/ (or /opt/PV360.X.X/share/).
   2. In ParaVision, select File -> Import -> Binary Method and choose the file.
   3. Copy any auxiliary RF or gradient wave files (.inv, .exc, .wav) to
      /opt/PV6.0.1/exp/stan/nmr/lists/wave/.
   4. Locate the method under Palette -> Explorer -> Scan Programs & Protocols
      (Object: AnyObject, Region: AnyRegion, Application: UserMethods) and drag onto an exam card.
   ```
2. **Source method (`*.PvUserSrcMethod` or source tree):**
   Import via `File -> Import -> Source Method` or place the source directory inside `/opt/PV6.0.1/prog/curdir/$USER/ParaVision/methods/src/` (or the equivalent PV7 / PV360 workspace directory) and compile in Workspace Explorer.
3. **Request-to-access or PCI-Community forum share:**
   Follow the Research Group's public request form, GitHub Discussion/Issue portal, or PCI-Community topic listed on the Catalogue Entry page.

> **Version compatibility:** ParaVision 5, 6.0.1, 7, and 360 (including PV360 minor releases) use different binary formats and method APIs. Always confirm the ParaVision generation listed on the Catalogue Entry before importing.

---

## Contributing, Corrections, and Opt-Out

- **Submit a new Catalogue Entry:** Open a [Submit Entry issue](https://github.com/CoBrALab/bruker-catalogue/issues/new?template=submit-entry.yml).
- **Report a metadata update or broken link:** Open a [Correction issue](https://github.com/CoBrALab/bruker-catalogue/issues/new?template=correction.yml).
- **Approve, update, or remove a Contact email, or request entry removal:** Open a [Contact Consent / Opt-Out issue](https://github.com/CoBrALab/bruker-catalogue/issues/new?template=contact-opt-out.yml). Verified removal requests are completed within seven calendar days.
- **Submit a Pull Request to `data/`:** See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Local Development

```bash
# Validate all data/ files against data/schema/*.schema.json
uv venv .venv && uv pip install --python .venv/bin/python -e "scripts[dev]"
.venv/bin/python scripts/validate.py --data-dir data
python3 scripts/leak_check.py --scope repo

# Build and preview the static website (Public Build)
cd site
pnpm install --frozen-lockfile
pnpm dev
```

---

## How to Cite

When using any sequence, protocol, software tool, reference dataset, or hardware design indexed here, **cite the original authors' papers first** (formatted citations and BibTeX exports are available on every entry page).

If you cite the Catalogue itself, see [CITATION.cff](CITATION.cff) or use:

**APA:**

> Devenyi, G. A., & CoBrALab. (2026). *Bruker ParaVision MRI Sequence Catalogue* [Data set]. GitHub. https://github.com/CoBrALab/bruker-catalogue

**BibTeX:**

```bibtex
@misc{devenyi2026brukercatalogue,
  author       = {Devenyi, Gabriel A. and {CoBrALab}},
  title        = {Bruker ParaVision MRI Sequence Catalogue},
  year         = {2026},
  howpublished = {\url{https://github.com/CoBrALab/bruker-catalogue}},
  note         = {Website: \url{https://cobralab.github.io/bruker-catalogue/}}
}
```

---

## Licensing

- **Catalogue metadata (`data/`):** Licensed under [Creative Commons Attribution 4.0 International (CC-BY-4.0)](LICENSE-DATA).
- **Website and scripts (`site/`, `scripts/`):** Licensed under the [MIT License](LICENSE-CODE).
- **Third-party works:** All indexed sequences, protocols, software, datasets, hardware designs, and cached CC-BY/CC0 paper abstracts remain governed by their respective upstream licenses. See [LICENSE](LICENSE).
