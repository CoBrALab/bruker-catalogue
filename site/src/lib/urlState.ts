import type { FacetFilters, FacetKey, SearchState, SortMode } from './types';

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

const VALID_SORTS = new Set<SortMode>(['relevance', 'title', 'year_desc', 'verified_desc']);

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

export function parseSearchParams(search: string): SearchState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const q = params.get('q') ?? '';
  const rawSort = params.get('sort') as SortMode | null;
  const sort: SortMode =
    rawSort && VALID_SORTS.has(rawSort) ? rawSort : q.trim().length > 0 ? 'relevance' : 'title';

  const filters = emptyFilters();
  for (const facet of ALL_FACETS) {
    const vals = params
      .getAll(facet)
      .map((v) => v.trim())
      .filter(Boolean);
    filters[facet] = Array.from(new Set(vals));
  }

  return { q, sort, filters };
}

export function serializeSearchParams(state: SearchState): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q.length > 0) {
    params.set('q', q);
  }
  for (const facet of ALL_FACETS) {
    for (const val of state.filters[facet]) {
      params.append(facet, val);
    }
  }
  const defaultSort: SortMode = q.length > 0 ? 'relevance' : 'title';
  if (state.sort !== defaultSort) {
    params.set('sort', state.sort);
  }
  return params.toString();
}
