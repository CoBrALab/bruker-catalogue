# Catalogue Maintenance Runbook

This runbook documents recurring post-launch maintenance procedures for the Bruker ParaVision MRI Sequence Catalogue (`docs/SPEC.md` Section 8.4).

## 1. Publication Cache Refresh (`data/publications-cache.json`)

CI and GitHub Pages builds never call external scholarly APIs. Refresh the Publication Cache manually whenever `data/references.bib` changes and during every semi-annual sweep:

```bash
.venv/bin/python scripts/refresh_publications.py --data-dir data
```

Review the output for any `license_conflict` records:
- Verbatim abstracts are gated strictly to verified `creativecommons.org/licenses/by/` or `creativecommons.org/publicdomain/zero/` published versions (`docs/adr/0001-cc-by-only-verbatim-abstracts.md`).
- When Crossref, OpenAlex (`primary_location.license`), and PMC (`<permissions>`) disagree, `refresh_publications.py` omits the verbatim abstract automatically.
- To resolve a conflict, open the publisher landing page directly, verify the published license, and if confirmed CC-BY or CC0 record `license_uri`, `verified_date`, and `publisher_url` in `data/publications-overrides.yaml`, then re-run `refresh_publications.py`.
- Verify zero leaks before committing:
  ```bash
  .venv/bin/python scripts/validate.py --data-dir data --strict-bibkeys
  python3 scripts/leak_check.py --scope published data
  ```

## 2. Monthly Link and Repository Health Checks

`.github/workflows/link-health.yml` runs on the first of each month via `scripts/check_links.py`. When confirmed failures, renamed repositories, archived repositories, or persistent warnings appear, it creates or updates a single rolling `catalogue:link-health` issue.

For each finding:
- **Renamed or redirected:** Replace `distributions[].url` with the canonical upstream URL and update `last_verified`.
- **Archived upstream:** Keep the Catalogue Entry listed, set `distributions[].status: archived` with an explanatory note, and link any successor via `relations` (`supersedes`).
- **Permanently unavailable (`404` or `410`) with a published anchor:** Keep the Catalogue Entry listed, set `distributions[].status: unavailable`, and retain citations and Research Group access instructions.
- **Upstream commits after `last_verified`:** Inspect release notes or README changes (such as new PV360 minor versions or license additions), update entry metadata, and update `last_verified` only after human review.

## 3. Semi-Annual Discovery Sweeps (January and July, Post-ISMRM)

`.github/workflows/sweep-reminder.yml` opens a `catalogue:maintenance` checklist issue on January 15 and July 15 when none is already open.

Checklist:
1. Check local `.local/exclusions.yaml` so previously removed entries (**Takedown Exclusions**) are never re-indexed.
2. Run GitHub repository and code searches for new Bruker ParaVision MRI pulse sequences, protocols, software/converters, frameworks, reference datasets, and hardware/CAD models.
3. Run literature searches (Crossref, OpenAlex, PubMed, ISMRM proceedings) for newly published Bruker MRI resources sharing code, protocols, datasets, or hardware designs.
4. Perform a human-assisted check of the login-gated Bruker PCI-Community forum (*User Methods and Protocols* categories) for new substantive shares.
5. Optionally review local reference updates (read-only) for version or method-name verification without copying private source code, `.ppg` internals, or private file trees.
6. Refresh `data/publications-cache.json`, run `scripts/validate.py --strict-bibkeys`, run `scripts/leak_check.py` in both scopes, and verify both `pnpm build` and `pnpm build:local`.

## 4. Author Outreach, Consent, and Takedowns (Local Only)

All local outreach commands live under `scripts/local/outreach.py` and refuse to run when `CI=true`:

```bash
# Generate consolidated drafts into .local/outreach-drafts/
.venv/bin/python scripts/local/outreach.py generate-drafts

# After logging affirmative consent_evidence in .local/contacts.private.yaml:
.venv/bin/python scripts/local/outreach.py promote --contact-id <id> --consent-date YYYY-MM-DD

# Email removal (within 7 calendar days of verified request):
.venv/bin/python scripts/local/outreach.py decline --contact-id <id> --consent-date YYYY-MM-DD

# Full Catalogue Entry takedown (within 7 calendar days of verified request):
.venv/bin/python scripts/local/outreach.py takedown --entry-id <id> --reason "Author request"
```

After any consent or takedown update, run `validate.py`, `leak_check.py --scope repo`, and commit the updated `data/` files to trigger a clean Public Build deploy.

## 5. Verification Timestamps (`last_verified`)

Update `last_verified` strictly after human verification of an entry's metadata and upstream distribution. Never allow automated scripts or workflows to overwrite `last_verified`.
