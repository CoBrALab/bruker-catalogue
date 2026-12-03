import { mkdtempSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertLocalPreviewAllowed, loadCatalogue, resolveVisibleContactEmail } from '../src/lib/catalogue';
import { formatApaCitation, parseBibtexMap } from '../src/lib/citations';
import { buildEntryJsonLd } from '../src/lib/jsonld';
import { withBase } from '../src/lib/paths';

const REAL_SCHEMA_DIR = path.resolve(process.cwd(), '../data/schema');

function createTempRepo(): string {
  const root = mkdtempSync('/var/tmp/bruker-site-test-');
  mkdirSync(path.join(root, 'data', 'entries'), { recursive: true });
  mkdirSync(path.join(root, '.local'), { recursive: true });
  cpSync(REAL_SCHEMA_DIR, path.join(root, 'data', 'schema'), { recursive: true });

  writeFileSync(
    path.join(root, 'data', 'vocabularies.yaml'),
    `modalities:\n  - slug: cest\n    label: CEST / Saturation Transfer\n    short_label: CEST\nreadouts:\n  - slug: rare_tse\n    label: RARE\nspecies_anatomy:\n  - slug: mouse_brain\n    label: Mouse brain\ntags:\n  - slug: reconstruction\n    label: Reconstruction\n`
  );
  writeFileSync(
    path.join(root, 'data', 'groups.yaml'),
    `groups:\n  - id: test-lab\n    name: Test Lab\n    institution: Test University\n    country: CA\n`
  );
  writeFileSync(
    path.join(root, 'data', 'contacts.yaml'),
    `contacts:
  - contact_id: pending-pi
    name: Pending PI
    contact_consent: pending
    research_group_ids: [test-lab]
  - contact_id: approved-pi
    name: Approved PI
    contact_consent: approved
    consent_date: '2026-12-01'
    email: fixture-approved@example.org
    research_group_ids: [test-lab]
  - contact_id: overridden-pi
    name: Overridden PI
    contact_consent: approved
    consent_date: '2026-12-01'
    email: fixture-override@example.org
    research_group_ids: [test-lab]
`
  );
  writeFileSync(
    path.join(root, '.local', 'contacts.private.yaml'),
    `contacts:
  - contact_id: pending-pi
    email: fixture-pending@example.org
    outreach_status: not_sent
`
  );
  writeFileSync(
    path.join(root, 'data', 'references.bib'),
    `@article{test2025cest,
  author = {Doe, Jane and Smith, Alex},
  title = {Preclinical CEST sequence on ParaVision 360},
  journal = {Magnetic Resonance in Medicine},
  volume = {94},
  pages = {100--112},
  year = {2025},
  doi = {10.1002/mrm.99999}
}
`
  );
  writeFileSync(
    path.join(root, 'data', 'publications-cache.json'),
    JSON.stringify({ schema_version: 1, generated_at: '2026-12-02', publications: {} })
  );
  writeFileSync(
    path.join(root, 'data', 'entries', 'demo-entry.yaml'),
    `id: demo-entry
title: Demo CEST Entry
categories: [pulse_sequence]
summary: Demo summary for Bruker CEST.
research_group_ids: [test-lab]
modalities: [cest]
platforms: [bruker_paravision]
paravision_support:
  - generation: pv360
    status: tested
    subversions: [pv360.3.6]
field_strength:
  status: verified
  values_tesla: [9.4]
access:
  mode: open_download
  instructions: Public repo.
licensing:
  code_license: MIT
  sequence_terms: open_source
contact_ids: [pending-pi, approved-pi, overridden-pi]
contact_visibility_overrides:
  overridden-pi:
    hide_email: true
citations:
  - bibkey: test2025cest
    role: primary_method
last_verified: '2026-12-02'
`
  );
  return root;
}

describe('Catalogue build loader, dual-build guard, citations, and JSON-LD', () => {
  it('routes paths through withBase cleanly', () => {
    expect(withBase('/', '/bruker-catalogue')).toBe('/bruker-catalogue/');
    expect(withBase('/entries/demo/', '/bruker-catalogue')).toBe('/bruker-catalogue/entries/demo/');
    expect(withBase('/catalogue.json', '/bruker-catalogue/')).toBe('/bruker-catalogue/catalogue.json');
  });

  it('aborts Local Preview Build when CI=true or PUBLIC_BUILD=1', () => {
    expect(() => assertLocalPreviewAllowed({ INCLUDE_LOCAL_CONTACTS: '1', CI: 'true' })).toThrow();
    expect(() =>
      assertLocalPreviewAllowed({ INCLUDE_LOCAL_CONTACTS: '1', PUBLIC_BUILD: '1' })
    ).toThrow();
    expect(() =>
      assertLocalPreviewAllowed({ INCLUDE_LOCAL_CONTACTS: '1', CI: '', PUBLIC_BUILD: '' })
    ).not.toThrow();
  });

  it('keeps pending emails out of Public Build and merges them only in Local Preview Build', () => {
    const repoRoot = createTempRepo();
    try {
      const pub = loadCatalogue({ repoRoot, localPreview: false });
      expect(pub.contacts['pending-pi'].email).toBeUndefined();
      expect(pub.contacts['approved-pi'].email).toBe('fixture-approved@example.org');
      const overridden = resolveVisibleContactEmail(
        pub.entries[0],
        pub.contacts['overridden-pi'],
        false
      );
      expect(overridden.email).toBeUndefined();
      expect(overridden.suppressedByOverride).toBe(true);
      expect(pub.entries[0].field_strength.buckets).toEqual(['9.4T']);
      expect(pub.entries[0].citations[0].apa).toContain('2025');
      expect(pub.vocab_labels.cest).toBe('CEST / Saturation Transfer');
      expect(pub.vocab_short_labels.cest).toBe('CEST');
      expect(pub.vocab_short_labels.rare_tse).toBeUndefined();

      const local = loadCatalogue({ repoRoot, localPreview: true });
      expect(local.contacts['pending-pi'].email).toBe('fixture-pending@example.org');
      expect(local.contacts['pending-pi'].local_preview_only_email).toBe(true);
    } finally {
      rmSync(repoRoot, { recursive: true, force: true });
    }
  });

  it('rejects invalid entries via single-source Ajv Draft 2020-12 schema', () => {
    const repoRoot = createTempRepo();
    try {
      writeFileSync(
        path.join(repoRoot, 'data', 'entries', 'bad-entry.yaml'),
        `id: bad-entry\ntitle: Missing required fields\n`
      );
      expect(() => loadCatalogue({ repoRoot, localPreview: false })).toThrow(/schema/i);
    } finally {
      rmSync(repoRoot, { recursive: true, force: true });
    }
  });

  it('formats APA citations and selects category-matched schema.org JSON-LD types', () => {
    const bibMap = parseBibtexMap(`@article{a2024,\n  author={Doe, Jane},\n  title={Demo},\n  journal={MRM},\n  year={2024}\n}`);
    expect(formatApaCitation(bibMap.get('a2024')!.raw)).toContain('Doe');

    const repoRoot = createTempRepo();
    try {
      const pub = loadCatalogue({ repoRoot, localPreview: false });
      const softwareEntry = {
        ...pub.entries[0],
        distributions: [
          { role: 'source_repo', url: 'https://github.com/example/demo', reachability: 'public' as const },
        ],
      };
      const softwareLd = buildEntryJsonLd(
        softwareEntry,
        pub.groups,
        'https://cobralab.github.io/bruker-catalogue'
      );
      expect(JSON.stringify(softwareLd)).toContain('SoftwareSourceCode');
      expect(JSON.stringify(softwareLd)).toContain('BreadcrumbList');
      expect(JSON.stringify(softwareLd)).toContain('codeRepository');

      const datasetLd = buildEntryJsonLd(
        { ...softwareEntry, categories: ['reference_dataset'] },
        pub.groups,
        'https://cobralab.github.io/bruker-catalogue'
      );
      expect(JSON.stringify(datasetLd)).toContain('Dataset');
      expect(JSON.stringify(datasetLd)).not.toContain('codeRepository');

      const cadLd = buildEntryJsonLd(
        { ...softwareEntry, categories: ['hardware_cad'] },
        pub.groups,
        'https://cobralab.github.io/bruker-catalogue'
      );
      expect(JSON.stringify(cadLd)).toContain('CreativeWork');
      expect(JSON.stringify(cadLd)).not.toContain('codeRepository');
    } finally {
      rmSync(repoRoot, { recursive: true, force: true });
    }
  });
});
