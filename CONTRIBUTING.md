# Contributing to the Bruker ParaVision MRI Sequence Catalogue

Contributions from preclinical MRI researchers, sequence developers, and facility staff are welcome.

## Safety Rules (Mandatory)

1. **Never upload or commit Bruker binaries or private source code.** Do not attach `.PvUserBinMethod`, `.PvUserSrcMethod`, `.PvProtocols`, `.ppg`, `.parx`, `.fid`, `.2dseq`, `.nii`, or archive files in issues or pull requests.
2. **Never submit or commit another person's email address.** Personal or institutional email addresses may appear in `data/contacts.yaml` only when `contact_consent: approved` is recorded with verified owner approval. Authors who want to publish or update their own email address should use the **Contact Consent / Opt-Out** GitHub Issue Form.
3. **Use verified primary sources.** Every technical attribute, ParaVision version, field strength, license, and DOI must come from the upstream repository, publication, protocol documentation, or forum post — or state `unspecified` / `UNAUDITED` explicitly.

## Preferred Way to Contribute: GitHub Issues

Most updates take less than two minutes through our structured [GitHub Issue Forms](https://github.com/CoBrALab/bruker-catalogue/issues/new/choose):

- **Submit Entry** — suggest a new Bruker ParaVision sequence, protocol, software tool, framework/template, reference dataset, or hardware/CAD design.
- **Suggest a Correction** — report a ParaVision update, broken or redirected link, citation fix, or category update.
- **Contact Consent / Opt-Out** — approve or update your own Contact email, remove your email, or request removal of an entry (completed within 7 calendar days).
- **Site Bug** — report search, display, or BibTeX export defects.

## Contributing via Pull Request (`data/`)

If you prefer to submit a pull request directly against `data/`:

1. Install the pre-commit leak hook locally:
   ```bash
   git config core.hooksPath .githooks
   ```
2. Set up the Python validation environment with `uv`:
   ```bash
   uv venv .venv
   uv pip install --python .venv/bin/python -e "scripts[dev]"
   ```
3. Add or update files under `data/`:
   - New entry: `data/entries/<kebab-case-id>.yaml` (filename stem must match `id`).
   - New group: `data/groups.yaml` (or use `independent-contributors` for unaffiliated solo authors).
   - New vocabulary term: `data/vocabularies.yaml`.
   - New contact stub: `data/contacts.yaml` with `contact_consent: pending` and **no `email` field**.
   - New reference: `data/references.bib` (verified DOI or PMID).
4. Run all local checks before opening a PR:
   ```bash
   .venv/bin/python scripts/validate.py --data-dir data
   python3 scripts/leak_check.py --scope repo
   python3 scripts/leak_check.py --scope published data
   ```
5. If you changed `site/`, also run:
   ```bash
   cd site && pnpm install --frozen-lockfile && pnpm test && pnpm build
   cd .. && python3 scripts/leak_check.py --scope published site/dist
   ```

Maintainers review every pull request and will reject any unverified email addition in `data/contacts.yaml`.
