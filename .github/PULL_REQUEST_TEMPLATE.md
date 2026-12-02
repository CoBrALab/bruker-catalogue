## Summary

<!-- Describe what entries, metadata, or site changes this pull request makes. -->

## Mandatory Safety & Validation Checklist

- [ ] No Bruker ParaVision binaries (`.PvUserBinMethod`, `.PvUserSrcMethod`, `.PvProtocols`), proprietary headers, or private source code are included.
- [ ] No unapproved personal or institutional email addresses were added to tracked files (Contact stubs in `data/contacts.yaml` use `contact_consent: pending` with no `email` field unless owner consent is verified).
- [ ] `.venv/bin/python scripts/validate.py --data-dir data` passed locally.
- [ ] `python3 scripts/leak_check.py --scope repo` and `python3 scripts/leak_check.py --scope published data` passed locally.
- [ ] Every factual claim, ParaVision version, license, and DOI matches a verified primary source.
