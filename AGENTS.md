# AGENTS.md

## Repository Safety Rules

- **Never commit or publish sequence binaries or mirrored source code.** `binaries/` is the private **Local Mirror** and must remain excluded from Git.
- **Never commit or publish unapproved personal contact information.** Direct contact details (such as email addresses) for contacts whose **Contact Consent** is not `approved` must stay strictly local and must never appear in tracked files, public branches (`research/*`), or public GitHub Issues.
- Use the canonical domain vocabulary in `GLOSSARY.md`.

## Reference Files

- Product specification: `docs/SPEC.md`

## Agent skills

### Issue tracker

Issues, specs, and Wayfinder maps live in GitHub Issues on `CoBrALab/bruker-catalogue` using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context repository (`GLOSSARY.md` and `docs/adr/` at the repository root). See `docs/agents/domain.md`.
