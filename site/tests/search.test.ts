import { describe, expect, it } from 'vitest';
import type { CataloguePayload } from '../src/lib/types';
import {
  buildFilteredBibtex,
  createSearchEngine,
  formatPvBadgeLabel,
  mriTokenize,
} from '../src/lib/search';
import { parseSearchParams, serializeSearchParams } from '../src/lib/urlState';

function makeFixturePayload(): CataloguePayload {
  return {
    generated_at: '2026-12-02',
    local_preview: false,
    groups: {
      'crmsb-bordeaux': {
        id: 'crmsb-bordeaux',
        name: 'CRMSB Bordeaux',
        short_name: 'CRMSB',
        institution: 'CNRS / Bordeaux',
        country: 'FR',
      },
      'frydman-weizmann': {
        id: 'frydman-weizmann',
        name: 'Lucio Frydman Group',
        short_name: 'Weizmann',
        institution: 'Weizmann Institute',
        country: 'IL',
      },
    },
    contacts: {},
    vocab_labels: {
      pulse_sequence: 'Pulse Sequence',
      software: 'Software & Tools',
      hardware_cad: 'Hardware & CAD',
      cest: 'CEST',
      t1_t2_relaxometry: 'T1 / T2 / T2* Relaxometry',
      metabolic_dmi_hp: 'Metabolic (DMI / HP)',
      pv6: 'PV6',
      pv360: 'PV360 (all)',
      'pv360.3.3': 'PV360.3.3',
      'pv360.3.5': 'PV360.3.5',
      'pv360.3.6': 'PV360.3.6',
      'pv360.3.7': 'PV360.3.7',
      open_download: 'Open Download',
      open_with_agreement: 'Open with Agreement',
    },
    vocab_aliases: {
      t1_t2_relaxometry: ['T2*', 'MP2RAGE'],
      metabolic_dmi_hp: ['2H', 'deuterium'],
    },
    entries: [
      {
        id: 'crmsb-mp2rage-cs-pv360',
        title: 'MP2RAGE-CS for ParaVision 360',
        short_name: 'a_MP2RAGE_CS_360',
        categories: ['pulse_sequence', 'software'],
        summary: 'Compressed-sensing T1 mapping and T2* evaluation on PV360.',
        research_group_ids: ['crmsb-bordeaux'],
        included_methods: ['a_MP2RAGE_CS_360'],
        modalities: ['t1_t2_relaxometry'],
        platforms: ['bruker_paravision'],
        nuclei: ['1H'],
        readouts: ['flash_gre'],
        species_anatomy: ['mouse_brain'],
        tags: ['reconstruction'],
        paravision_support: [
          {
            generation: 'pv360',
            status: 'tested',
            subversions: ['pv360.3.5', 'pv360.3.6', 'pv360.3.7'],
          },
        ],
        field_strength: { status: 'verified', values_tesla: [7.0], buckets: ['7T'] },
        access: { mode: 'open_with_agreement', instructions: 'Download binary.' },
        licensing: { code_license: 'MIT', sequence_terms: 'transfer_agreement_required' },
        strengths: [],
        limitations: [],
        known_upstream_caveats: [],
        distributions: [],
        contact_ids: [],
        relations: [],
        citations: [
          {
            bibkey: 'trotier2019mp2rage',
            role: 'primary_method',
            title: 'Compressed-Sensing MP2RAGE',
            authors_short: 'Trotier et al.',
            authors_all: 'Trotier, Aurelien J.; Lefrancois, William; Ribot, Emeline J.; Miraux, Sylvain',
            year: 2019,
            apa: 'Trotier et al. (2019).',
            bibtex: '@article{trotier2019mp2rage, title={MP2RAGE}}',
            mesh_terms: ['Brain'],
            verbatim_abstract: null,
          },
        ],
        last_verified: '2026-12-02',
      },
      {
        id: 'frydman-dmi-ssfp',
        title: 'ME-SSFP and CSI-SSFP for Deuterium Metabolic Imaging',
        categories: ['pulse_sequence'],
        summary: 'Deuterium 2H metabolic imaging on PV6 and PV360.3.3.',
        research_group_ids: ['frydman-weizmann'],
        included_methods: ['CSI_SSFP'],
        modalities: ['metabolic_dmi_hp'],
        platforms: ['bruker_paravision'],
        nuclei: ['2H'],
        readouts: ['bssfp_fisp'],
        species_anatomy: ['tumor_oncology'],
        tags: ['analysis'],
        paravision_support: [
          { generation: 'pv6', status: 'tested', versions: ['6.0.1'] },
          { generation: 'pv360', status: 'tested', subversions: ['pv360.3.3'] },
        ],
        field_strength: { status: 'inferred', values_tesla: [7.0, 9.4], buckets: ['7T', '9.4T'] },
        access: { mode: 'open_download', instructions: 'Direct download.' },
        licensing: { code_license: 'NONE', sequence_terms: 'open_source' },
        strengths: [],
        limitations: [],
        known_upstream_caveats: [],
        distributions: [],
        contact_ids: [],
        relations: [],
        citations: [
          {
            bibkey: 'trotier2019mp2rage',
            role: 'application',
            title: 'Shared bibkey test',
            authors_short: 'Trotier et al.',
            year: 2019,
            apa: 'Trotier et al. (2019).',
            bibtex: '@article{trotier2019mp2rage, title={MP2RAGE}}',
            mesh_terms: [],
            verbatim_abstract: {
              text: 'Contains rare keyword alphaquant only in verbatim abstract.',
              license_uri: 'https://creativecommons.org/licenses/by/4.0/',
              source_api: 'pubmed',
              attribution_text: 'Attr',
              nlm_courtesy_required: true,
            },
          },
        ],
        last_verified: '2026-12-01',
      },
    ],
  };
}

describe('MRI tokenizer and search engine', () => {
  it('preserves MRI symbols and ParaVision version tokens intact', () => {
    expect(mriTokenize('T1, T2* B1+ (31P) 19F PV360.3.3!')).toEqual([
      'T1',
      'T2*',
      'B1+',
      '31P',
      '19F',
      'PV360.3.3',
    ]);
  });

  it('computes disjunctive OR within a facet and AND across facets with multi-label categories', () => {
    const engine = createSearchEngine(makeFixturePayload());
    const res = engine.query({
      q: '',
      sort: 'title',
      filters: {
        category: ['software'],
        modality: [],
        pv: [],
        field: [],
        access: [],
        nucleus: [],
        readout: [],
        anatomy: [],
        platform: [],
        tag: [],
        group: [],
      },
    });
    expect(res.results.map((e) => e.id)).toEqual(['crmsb-mp2rage-cs-pv360']);
    // Disjunctive count for pulse_sequence must still show 2 even while software is selected
    const pulseSeqOption = res.facetCounts.category.find((o) => o.value === 'pulse_sequence');
    expect(pulseSeqOption?.count).toBe(2);
    // PV360 subversions are indexed alongside parent pv360
    const pv3607 = res.facetCounts.pv.find((o) => o.value === 'pv360.3.7');
    expect(pv3607?.count).toBe(1);
  });

  it('matches MRI tokens accurately and avoids fuzzy matching on 2-3 char tokens', () => {
    const engine = createSearchEngine(makeFixturePayload());
    const t2star = engine.query({ q: 'T2*', sort: 'relevance', filters: engine.emptyFilters() });
    expect(t2star.results.map((e) => e.id)).toEqual(['crmsb-mp2rage-cs-pv360']);

    const h2 = engine.query({ q: '2H', sort: 'relevance', filters: engine.emptyFilters() });
    expect(h2.results.map((e) => e.id)).toEqual(['frydman-dmi-ssfp']);

    // 5-char typo should fuzzy-match 'Deuterium'
    const fuzzy = engine.query({
      q: 'Deuterum',
      sort: 'relevance',
      filters: engine.emptyFilters(),
    });
    expect(fuzzy.results.map((e) => e.id)).toEqual(['frydman-dmi-ssfp']);

    // Co-authors and senior authors beyond the first author must match in Tier 2.5
    const coauthor = engine.query({
      q: 'Miraux',
      sort: 'relevance',
      filters: engine.emptyFilters(),
    });
    expect(coauthor.results.map((e) => e.id)).toEqual(['crmsb-mp2rage-cs-pv360']);
  });

  it('formats concise PV360 sub-version ranges and deduplicates filtered BibTeX', () => {
    expect(formatPvBadgeLabel({ generation: 'pv360', status: 'tested', subversions: ['pv360.3.5', 'pv360.3.6', 'pv360.3.7'] })).toBe(
      'PV360.3.5-3.7'
    );
    expect(formatPvBadgeLabel({ generation: 'pv360', status: 'tested', subversions: ['pv360.3.3'] })).toBe(
      'PV360.3.3'
    );
    const bib = buildFilteredBibtex(makeFixturePayload().entries);
    expect(bib.match(/@article\{trotier2019mp2rage/g)?.length).toBe(1);
  });

  it('round-trips URLSearchParams for query, sort, group, and multi-value facets', () => {
    const state = {
      q: 'T2* PV360',
      sort: 'year_desc' as const,
      filters: {
        category: ['pulse_sequence', 'software'],
        modality: ['cest'],
        pv: ['pv360.3.7'],
        field: [],
        access: [],
        nucleus: ['1H'],
        readout: [],
        anatomy: [],
        platform: [],
        tag: [],
        group: ['crmsb-bordeaux'],
      },
    };
    const qs = serializeSearchParams(state);
    expect(qs).toContain('category=pulse_sequence');
    expect(qs).toContain('category=software');
    expect(qs).toContain('group=crmsb-bordeaux');
    const parsed = parseSearchParams(`?${qs}`);
    expect(parsed).toEqual(state);
  });
});
