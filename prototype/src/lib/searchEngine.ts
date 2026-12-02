/**
 * THROWAWAY UI PROTOTYPE — MiniSearch v7 + Disjunctive Facet Engine (#10).
 * Implements the exact boost tiers, MRI-preserving tokenizer, fuzzy >= 4 chars,
 * and OR-within-facet / AND-across-facet disjunctive counts specified in #10.
 */
import MiniSearch from 'minisearch';
import {
  GROUPS_BY_ID,
  SAMPLE_ENTRIES,
  VOCAB_LABELS,
  VOCAB_ALIASES,
} from '../data/sampleCatalogue';
import type {
  CatalogueEntry,
  FacetFilters,
  FacetKey,
  FacetOptionCount,
  SearchState,
  SortMode,
} from '../types';

export const PRIMARY_FACETS: FacetKey[] = [
  'category',
  'modality',
  'pv',
  'field',
  'access',
  'nucleus',
];

export const SECONDARY_FACETS: FacetKey[] = ['readout', 'anatomy', 'platform', 'tag'];

export const ALL_FACETS: FacetKey[] = [...PRIMARY_FACETS, ...SECONDARY_FACETS, 'group'];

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

export function emptyFilters(): FacetFilters {
  return {
    category: [],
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
  };
}

/** Preserve MRI tokens such as T1, T2*, B1+, 31P, 19F, 2H, PV360.3.3 */
export function mriTokenize(text: string): string[] {
  return text
    .split(/[\s,;()[\]{}"'/?!]+/)
    .map((tok) => tok.replace(/^[:.-]+|[:.-]+$/g, ''))
    .filter((tok) => tok.length > 0);
}

interface SearchDoc {
  id: string;
  tier1_titles: string;
  tier2_meta: string;
  tier3_prose: string;
  tier4_abstracts: string;
}

function buildSearchDoc(entry: CatalogueEntry): SearchDoc {
  const groupNames = entry.research_group_ids
    .map((gid) => {
      const g = GROUPS_BY_ID[gid];
      return g ? `${g.name} ${g.short_name ?? ''} ${g.institution}` : gid;
    })
    .join(' ');

  const vocabTerms = [
    entry.category,
    ...entry.modalities,
    ...entry.readouts,
    ...entry.nuclei,
    ...entry.species_anatomy,
    ...entry.platforms,
    ...entry.tags,
    ...(entry.secondary_roles ?? []),
  ];

  const labelsAndAliases = vocabTerms
    .map((slug) => `${VOCAB_LABELS[slug] ?? slug} ${(VOCAB_ALIASES[slug] ?? []).join(' ')}`)
    .join(' ');

  const pvStrings = entry.paravision_support
    .map((p) => `${p.generation} ${p.versions ?? ''}`)
    .join(' ');

  const fieldStrings = [
    ...entry.field_strength.buckets,
    ...(entry.field_strength.values_tesla?.map((v) => `${v}T`) ?? []),
  ].join(' ');

  const authors = entry.citations.map((c) => c.authors_short).join(' ');
  const citeTitles = entry.citations.map((c) => c.title).join(' ');
  const meshTerms = entry.citations.flatMap((c) => c.mesh_terms).join(' ');
  const ccByAbstracts = entry.citations
    .map((c) => c.cc_by_abstract?.text ?? '')
    .filter(Boolean)
    .join(' ');

  return {
    id: entry.id,
    tier1_titles: `${entry.title} ${entry.short_name ?? ''} ${(entry.included_methods ?? []).join(' ')}`,
    tier2_meta: `${entry.tags.join(' ')} ${labelsAndAliases} ${pvStrings} ${fieldStrings} ${groupNames} ${authors}`,
    tier3_prose: `${entry.summary} ${citeTitles} ${meshTerms} ${entry.usage_notes ?? ''} ${(entry.known_upstream_caveats ?? []).join(' ')}`,
    tier4_abstracts: ccByAbstracts,
  };
}

const miniSearch = new MiniSearch<SearchDoc>({
  fields: ['tier1_titles', 'tier2_meta', 'tier3_prose', 'tier4_abstracts'],
  storeFields: ['id'],
  tokenize: mriTokenize,
  processTerm: (term) => term.toLowerCase(),
});

miniSearch.addAll(SAMPLE_ENTRIES.map(buildSearchDoc));

export function getEntryFacetValues(entry: CatalogueEntry, facet: FacetKey): string[] {
  switch (facet) {
    case 'category':
      return [entry.category];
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

export function getFacetOptionLabel(facet: FacetKey, value: string): string {
  if (facet === 'group') {
    const g = GROUPS_BY_ID[value];
    return g ? (g.short_name ?? g.name) : value;
  }
  return VOCAB_LABELS[value] ?? value;
}

function matchesFilters(
  entry: CatalogueEntry,
  filters: FacetFilters,
  skipFacet?: FacetKey
): boolean {
  for (const key of ALL_FACETS) {
    if (key === skipFacet) continue;
    const selected = filters[key];
    if (!selected || selected.length === 0) continue;
    const entryVals = getEntryFacetValues(entry, key);
    if (!selected.some((val) => entryVals.includes(val))) {
      return false;
    }
  }
  return true;
}

function latestCitationYear(entry: CatalogueEntry): number {
  if (!entry.citations.length) return 0;
  return Math.max(...entry.citations.map((c) => c.year));
}

export function runSearchAndFacets(
  entries: CatalogueEntry[],
  state: SearchState
): {
  results: CatalogueEntry[];
  facetCounts: Record<FacetKey, FacetOptionCount[]>;
  scoreById: Map<string, number>;
} {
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
    const entryById = new Map(entries.map((e) => [e.id, e]));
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

  // Disjunctive facet counts: evaluate every OTHER facet when counting options for `facet`.
  // Freeze option order from the full unfiltered corpus (plus canonical domain orders) so
  // checking or unchecking filters NEVER makes other facet checkboxes jump around.
  const allFacetDomain = new Map<FacetKey, Map<string, number>>();
  for (const facet of ALL_FACETS) {
    const globalCounts = new Map<string, number>();
    for (const e of entries) {
      for (const v of getEntryFacetValues(e, facet)) {
        globalCounts.set(v, (globalCounts.get(v) ?? 0) + 1);
      }
    }
    allFacetDomain.set(facet, globalCounts);
  }

  const CANONICAL_ORDERS: Partial<Record<FacetKey, string[]>> = {
    category: ['pulse_sequence', 'toolbox', 'protocol', 'framework_template', 'test_dataset'],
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

  const facetCounts = {} as Record<FacetKey, FacetOptionCount[]>;
  for (const facet of ALL_FACETS) {
    const globalCounts = allFacetDomain.get(facet) ?? new Map<string, number>();
    const counts = new Map<string, number>();
    for (const val of globalCounts.keys()) counts.set(val, 0);

    for (const entry of queryMatched) {
      if (!matchesFilters(entry, state.filters, facet)) continue;
      for (const v of getEntryFacetValues(entry, facet)) {
        counts.set(v, (counts.get(v) ?? 0) + 1);
      }
    }

    const selectedSet = new Set(state.filters[facet]);
    const canonical = CANONICAL_ORDERS[facet];
    facetCounts[facet] = Array.from(counts.entries())
      .map(([value, count]) => ({
        value,
        label: getFacetOptionLabel(facet, value),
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
}

/** Deduplicate BibTeX entries across a filtered result set */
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
  return blocks.join('\n\n') + '\n';
}

export function countActiveFilters(filters: FacetFilters): number {
  return ALL_FACETS.reduce((sum, key) => sum + filters[key].length, 0);
}

/** Build GitHub Issue links matching CoBrALab/bruker-catalogue conventions */
export function buildIssueUrl(
  kind: 'submit' | 'edit' | 'takedown',
  entry?: CatalogueEntry
): string {
  const base = 'https://github.com/CoBrALab/bruker-catalogue/issues/new';
  const params = new URLSearchParams();
  if (kind === 'submit') {
    params.set('template', 'submit-entry.yml');
    params.set('title', '[Submission] New Bruker ParaVision Catalogue Entry');
  } else if (kind === 'edit' && entry) {
    params.set('template', 'correction.yml');
    params.set('title', `[Edit] ${entry.title} (${entry.id})`);
  } else if (kind === 'takedown' && entry) {
    params.set('template', 'opt-out-takedown.yml');
    params.set('title', `[Opt-out / Takedown] ${entry.title} (${entry.id})`);
  }
  return `${base}?${params.toString()}`;
}
