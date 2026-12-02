import MiniSearch from 'minisearch';
import type {
  CatalogueEntry,
  CataloguePayload,
  EntryCategory,
  FacetFilters,
  FacetKey,
  FacetOptionCount,
  PvSupportRecord,
  SearchState,
  SortMode,
} from './types';
import { ALL_FACETS, PRIMARY_FACETS, SECONDARY_FACETS, emptyFilters } from './urlState';

export { ALL_FACETS, PRIMARY_FACETS, SECONDARY_FACETS, emptyFilters };

export const FACET_TITLES: Record<FacetKey, string> = {
  category: 'Entry Category',
  modality: 'Modality',
  pv: 'ParaVision',
  field: 'Field Strength',
  access: 'Access Mode',
  nucleus: 'Nucleus',
  readout: 'Readout',
  anatomy: 'Species & Anatomy',
  platform: 'Platform',
  tag: 'Tags',
  group: 'Research Group',
};

export const CATEGORY_LABELS: Record<EntryCategory, string> = {
  pulse_sequence: 'Pulse Sequence',
  protocol: 'Protocol',
  software: 'Software & Tools',
  framework_template: 'Framework & Template',
  reference_dataset: 'Reference Dataset',
  hardware_cad: 'Hardware & CAD',
};

export const STATIC_LABELS: Record<string, string> = {
  ...CATEGORY_LABELS,
  pv360: 'PV360 (all)',
  'pv360.3.7': 'PV360.3.7',
  'pv360.3.6': 'PV360.3.6',
  'pv360.3.5': 'PV360.3.5',
  'pv360.3.3': 'PV360.3.3',
  'pv360.3.2': 'PV360.3.2',
  'pv360.3.1': 'PV360.3.1',
  'pv360.2': 'PV360.2',
  'pv360.1': 'PV360.1',
  'pv360.unspecified': 'PV360 (unspecified)',
  pv7: 'PV7',
  pv6: 'PV6',
  pv5: 'PV5',
  hardware_independent: 'Hardware-Independent',
  unspecified: 'Unspecified',
  open_download: 'Open Download',
  open_with_agreement: 'Open with Agreement',
  request_access: 'Request Access',
  login_gated_forum: 'Login-Gated Forum',
  bruker_paravision: 'Bruker ParaVision',
  pulseq_hardware_independent: 'Pulseq (Hardware-Independent)',
  siemens_reference: 'Siemens (Reference)',
  varian_agilent: 'Varian / Agilent',
  multi_nuclear: 'Multi-Nuclear',
};

const CANONICAL_ORDERS: Partial<Record<FacetKey, string[]>> = {
  category: [
    'pulse_sequence',
    'protocol',
    'software',
    'framework_template',
    'reference_dataset',
    'hardware_cad',
  ],
  pv: [
    'pv360',
    'pv360.3.7',
    'pv360.3.6',
    'pv360.3.5',
    'pv360.3.3',
    'pv360.3.2',
    'pv360.3.1',
    'pv360.2',
    'pv360.1',
    'pv360.unspecified',
    'pv7',
    'pv6',
    'pv5',
    'hardware_independent',
    'unspecified',
  ],
  field: ['4.7T', '7T', '9.4T', '11.7T', '14T+', 'Universal', 'Unspecified'],
  access: ['open_download', 'open_with_agreement', 'request_access', 'login_gated_forum'],
  nucleus: ['1H', '2H', '13C', '15N', '19F', '23Na', '31P', '129Xe', 'multi_nuclear'],
};

const PV360_SORT_ORDER = [
  'pv360.1',
  'pv360.2',
  'pv360.3.1',
  'pv360.3.2',
  'pv360.3.3',
  'pv360.3.5',
  'pv360.3.6',
  'pv360.3.7',
];

/** Preserve MRI symbols and version tokens such as T1, T2*, B1+, 31P, 19F, 2H, PV360.3.3 */
export function mriTokenize(text: string): string[] {
  return text
    .split(/[\s,;()[\]{}"'/?!]+/)
    .map((tok) => tok.replace(/^[:.-]+|[:.-]+$/g, ''))
    .filter((tok) => tok.length > 0);
}

export function formatPvBadgeLabel(pv: PvSupportRecord): string {
  if (pv.generation !== 'pv360') {
    if (pv.generation === 'pv6' && pv.versions?.length === 1 && pv.versions[0].startsWith('6.')) {
      return `PV${pv.versions[0]}`;
    }
    return STATIC_LABELS[pv.generation] ?? pv.generation.toUpperCase();
  }
  const concrete = (pv.subversions ?? []).filter((sv) => sv !== 'pv360.unspecified');
  if (concrete.length === 0) {
    return 'PV360';
  }
  const ordered = [...concrete].sort(
    (a, b) => PV360_SORT_ORDER.indexOf(a) - PV360_SORT_ORDER.indexOf(b)
  );
  if (ordered.length === 1) {
    return ordered[0].replace(/^pv360\./, 'PV360.');
  }
  const first = ordered[0].replace(/^pv360\./, '');
  const last = ordered[ordered.length - 1].replace(/^pv360\./, '');
  return `PV360.${first}-${last}`;
}

export function getEntryFacetValues(entry: CatalogueEntry, facet: FacetKey): string[] {
  switch (facet) {
    case 'category':
      return entry.categories;
    case 'modality':
      return entry.modalities;
    case 'pv': {
      const vals = new Set<string>();
      for (const p of entry.paravision_support) {
        vals.add(p.generation);
        if (p.generation === 'pv360') {
          if (p.subversions && p.subversions.length > 0) {
            for (const sv of p.subversions) vals.add(sv);
          } else {
            vals.add('pv360.unspecified');
          }
        }
      }
      return Array.from(vals);
    }
    case 'field':
      return entry.field_strength.buckets;
    case 'access':
      return [entry.access.mode];
    case 'nucleus':
      return entry.nuclei;
    case 'readout':
      return entry.readouts;
    case 'anatomy':
      return entry.species_anatomy;
    case 'platform':
      return entry.platforms;
    case 'tag':
      return entry.tags;
    case 'group':
      return entry.research_group_ids;
  }
}

export function countActiveFilters(filters: FacetFilters): number {
  return ALL_FACETS.reduce((sum, key) => sum + filters[key].length, 0);
}

export function buildFilteredBibtex(entries: CatalogueEntry[]): string {
  const seen = new Set<string>();
  const blocks: string[] = [];
  for (const entry of entries) {
    for (const cite of entry.citations) {
      if (seen.has(cite.bibkey)) continue;
      seen.add(cite.bibkey);
      blocks.push(cite.bibtex.trim());
    }
  }
  return blocks.length > 0 ? `${blocks.join('\n\n')}\n` : '% No citations in current filtered view.\n';
}

interface SearchDoc {
  id: string;
  tier1_titles: string;
  tier2_meta: string;
  tier3_prose: string;
  tier4_abstracts: string;
}

export interface SearchEngineResult {
  results: CatalogueEntry[];
  facetCounts: Record<FacetKey, FacetOptionCount[]>;
  scoreById: Map<string, number>;
}

export interface CatalogueSearchEngine {
  query(state: SearchState): SearchEngineResult;
  emptyFilters(): FacetFilters;
  getOptionLabel(facet: FacetKey, value: string): string;
}

export function createSearchEngine(payload: CataloguePayload): CatalogueSearchEngine {
  const labels: Record<string, string> = { ...STATIC_LABELS, ...payload.vocab_labels };
  const aliases = payload.vocab_aliases;
  const groups = payload.groups;
  const entries = payload.entries;
  const entryById = new Map(entries.map((e) => [e.id, e]));

  const buildSearchDoc = (entry: CatalogueEntry): SearchDoc => {
    const groupNames = entry.research_group_ids
      .map((gid) => {
        const g = groups[gid];
        return g ? `${g.name} ${g.short_name ?? ''} ${g.institution}` : gid;
      })
      .join(' ');

    const vocabSlugs = [
      ...entry.categories,
      ...entry.modalities,
      ...entry.readouts,
      ...entry.nuclei,
      ...entry.species_anatomy,
      ...entry.platforms,
      ...entry.tags,
    ];
    const labelsAndAliases = vocabSlugs
      .map((slug) => `${labels[slug] ?? slug} ${(aliases[slug] ?? []).join(' ')}`)
      .join(' ');

    const pvStrings = entry.paravision_support
      .map((p) =>
        [
          p.generation,
          ...(p.versions ?? []),
          ...(p.subversions ?? []).map((sv) => sv.toUpperCase()),
          formatPvBadgeLabel(p),
        ].join(' ')
      )
      .join(' ');

    const fieldStrings = [
      ...entry.field_strength.buckets,
      ...(entry.field_strength.values_tesla?.map((v) => `${v}T`) ?? []),
    ].join(' ');

    const authors = entry.citations.map((c) => c.authors_short).join(' ');
    const citeTitles = entry.citations.map((c) => c.title).join(' ');
    const meshTerms = entry.citations.flatMap((c) => c.mesh_terms).join(' ');
    const abstracts = entry.citations
      .map((c) => c.verbatim_abstract?.text ?? '')
      .filter(Boolean)
      .join(' ');

    return {
      id: entry.id,
      tier1_titles: `${entry.title} ${entry.short_name ?? ''} ${entry.included_methods.join(' ')}`,
      tier2_meta: `${entry.tags.join(' ')} ${labelsAndAliases} ${pvStrings} ${fieldStrings} ${groupNames} ${authors}`,
      tier3_prose: `${entry.summary} ${citeTitles} ${meshTerms} ${entry.usage_notes ?? ''} ${entry.known_upstream_caveats.join(' ')}`,
      tier4_abstracts: abstracts,
    };
  };

  const miniSearch = new MiniSearch<SearchDoc>({
    fields: ['tier1_titles', 'tier2_meta', 'tier3_prose', 'tier4_abstracts'],
    storeFields: ['id'],
    tokenize: mriTokenize,
    processTerm: (term) => term.toLowerCase(),
  });
  miniSearch.addAll(entries.map(buildSearchDoc));

  // Freeze unfiltered domain counts once so facet order stays fixed across selections
  const globalFacetDomain = new Map<FacetKey, Map<string, number>>();
  for (const facet of ALL_FACETS) {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      for (const val of getEntryFacetValues(entry, facet)) {
        counts.set(val, (counts.get(val) ?? 0) + 1);
      }
    }
    globalFacetDomain.set(facet, counts);
  }

  const getOptionLabel = (facet: FacetKey, value: string): string => {
    if (facet === 'group') {
      const g = groups[value];
      return g ? (g.short_name ?? g.name) : value;
    }
    return labels[value] ?? value;
  };

  const matchesFilters = (
    entry: CatalogueEntry,
    filters: FacetFilters,
    skipFacet?: FacetKey
  ): boolean => {
    for (const key of ALL_FACETS) {
      if (key === skipFacet) continue;
      const selected = filters[key];
      if (!selected || selected.length === 0) continue;
      const vals = getEntryFacetValues(entry, key);
      if (!selected.some((v) => vals.includes(v))) {
        return false;
      }
    }
    return true;
  };

  const latestCitationYear = (entry: CatalogueEntry): number => {
    if (entry.citations.length === 0) return 0;
    return Math.max(...entry.citations.map((c) => c.year || 0));
  };

  return {
    emptyFilters,
    getOptionLabel,
    query(state: SearchState): SearchEngineResult {
      const q = state.q.trim();
      const scoreById = new Map<string, number>();

      let queryMatched: CatalogueEntry[];
      if (q.length > 0) {
        const hits = miniSearch.search(q, {
          combineWith: 'AND',
          prefix: true,
          fuzzy: (term) => (term.length >= 4 ? 0.2 : false),
          boost: {
            tier1_titles: 4.0,
            tier2_meta: 2.5,
            tier3_prose: 1.5,
            tier4_abstracts: 0.5,
          },
        });
        queryMatched = [];
        for (const hit of hits) {
          const entry = entryById.get(hit.id as string);
          if (entry) {
            scoreById.set(entry.id, hit.score);
            queryMatched.push(entry);
          }
        }
      } else {
        queryMatched = entries;
      }

      const facetCounts = {} as Record<FacetKey, FacetOptionCount[]>;
      for (const facet of ALL_FACETS) {
        const globalCounts = globalFacetDomain.get(facet) ?? new Map<string, number>();
        const counts = new Map<string, number>();
        for (const val of globalCounts.keys()) counts.set(val, 0);

        for (const entry of queryMatched) {
          if (!matchesFilters(entry, state.filters, facet)) continue;
          for (const val of getEntryFacetValues(entry, facet)) {
            counts.set(val, (counts.get(val) ?? 0) + 1);
          }
        }

        const selectedSet = new Set(state.filters[facet]);
        const canonical = CANONICAL_ORDERS[facet];
        facetCounts[facet] = Array.from(counts.entries())
          .map(([value, count]) => ({
            value,
            label: getOptionLabel(facet, value),
            count,
            selected: selectedSet.has(value),
          }))
          .sort((a, b) => {
            if (canonical) {
              const ia = canonical.indexOf(a.value);
              const ib = canonical.indexOf(b.value);
              return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
            }
            const ga = globalCounts.get(a.value) ?? 0;
            const gb = globalCounts.get(b.value) ?? 0;
            if (gb !== ga) return gb - ga;
            return a.label.localeCompare(b.label);
          });
      }

      const filtered = queryMatched.filter((e) => matchesFilters(e, state.filters));
      const effectiveSort: SortMode =
        state.sort === 'relevance' && q.length === 0 ? 'title' : state.sort;

      const sorted = [...filtered].sort((a, b) => {
        switch (effectiveSort) {
          case 'relevance':
            return (scoreById.get(b.id) ?? 0) - (scoreById.get(a.id) ?? 0);
          case 'year_desc':
            return latestCitationYear(b) - latestCitationYear(a) || a.title.localeCompare(b.title);
          case 'verified_desc':
            return b.last_verified.localeCompare(a.last_verified) || a.title.localeCompare(b.title);
          case 'title':
          default:
            return a.title.localeCompare(b.title);
        }
      });

      return { results: sorted, facetCounts, scoreById };
    },
  };
}
