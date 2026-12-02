/**
 * THROWAWAY UI PROTOTYPE — Single-route variant switcher for CoBrALab/bruker-catalogue#11.
 * Three variants of the Bruker ParaVision MRI Catalogue UI, switchable via ?variant=A|B|C.
 */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SAMPLE_ENTRIES } from './data/sampleCatalogue';
import {
  ALL_FACETS,
  buildFilteredBibtex,
  emptyFilters,
  runSearchAndFacets,
} from './lib/searchEngine';
import type { FacetFilters, FacetKey, SearchState, SortMode, VariantKey } from './types';
import { LocalPreviewBanner } from './components/Badges';
import { PrototypeSwitcher } from './components/PrototypeSwitcher';
import { VariantA } from './variants/VariantA';
import { VariantB } from './variants/VariantB';
import { VariantC } from './variants/VariantC';

function readInitialUrlState(): {
  variant: VariantKey;
  searchState: SearchState;
  activeView: 'catalogue' | 'groups' | 'about';
  selectedEntryId: string | null;
  localPreview: boolean;
} {
  const params = new URLSearchParams(window.location.search);
  const rawVar = (params.get('variant') ?? 'A').toUpperCase();
  const variant: VariantKey = rawVar === 'B' || rawVar === 'C' ? rawVar : 'A';

  const filters = emptyFilters();
  for (const facet of ALL_FACETS) {
    const vals = params.getAll(facet).filter(Boolean);
    if (vals.length > 0) filters[facet] = Array.from(new Set(vals));
  }

  const q = params.get('q') ?? '';
  const rawSort = params.get('sort') as SortMode | null;
  const sort: SortMode =
    rawSort && ['relevance', 'title', 'year_desc', 'verified_desc'].includes(rawSort)
      ? rawSort
      : q.trim().length > 0
        ? 'relevance'
        : 'title';

  const rawView = params.get('view');
  const activeView: 'catalogue' | 'groups' | 'about' =
    rawView === 'groups' || rawView === 'about' ? rawView : 'catalogue';

  const selectedEntryId = params.get('entry') || null;
  const localPreview = params.get('local') === '1';

  return {
    variant,
    searchState: { q, filters, sort },
    activeView,
    selectedEntryId,
    localPreview,
  };
}

export function App() {
  const initial = useMemo(() => readInitialUrlState(), []);
  const [variant, setVariant] = useState<VariantKey>(initial.variant);
  const [searchState, setSearchState] = useState<SearchState>(initial.searchState);
  const [activeView, setActiveView] = useState<'catalogue' | 'groups' | 'about'>(
    initial.activeView
  );
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(initial.selectedEntryId);
  const [localPreview, setLocalPreview] = useState<boolean>(initial.localPreview);
  const [toast, setToast] = useState<string | null>(null);
  const navModeRef = useRef<'push' | 'replace' | 'pop'>('replace');

  // Restore full UI state when the user clicks the browser Back or Forward button
  useEffect(() => {
    const onPopState = () => {
      const next = readInitialUrlState();
      navModeRef.current = 'pop';
      setVariant(next.variant);
      setSearchState(next.searchState);
      setActiveView(next.activeView);
      setSelectedEntryId(next.selectedEntryId);
      setLocalPreview(next.localPreview);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Push history entries on page navigation (entry detail / groups / about),
  // and replaceState on search, facet, sort, or variant updates (#10 + prototype/UI.md)
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('variant', variant);
    if (searchState.q.trim()) params.set('q', searchState.q.trim());
    for (const facet of ALL_FACETS) {
      for (const val of searchState.filters[facet]) {
        params.append(facet, val);
      }
    }
    const defaultSort: SortMode = searchState.q.trim() ? 'relevance' : 'title';
    if (searchState.sort !== defaultSort) params.set('sort', searchState.sort);
    if (activeView !== 'catalogue') params.set('view', activeView);
    if (selectedEntryId) params.set('entry', selectedEntryId);
    if (localPreview) params.set('local', '1');

    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    if (navModeRef.current === 'pop') {
      navModeRef.current = 'replace';
      return;
    }
    if (navModeRef.current === 'push' && nextUrl !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', nextUrl);
    } else {
      window.history.replaceState(null, '', nextUrl);
    }
    navModeRef.current = 'replace';
  }, [variant, searchState, activeView, selectedEntryId, localPreview]);

  const { results, facetCounts } = useMemo(
    () => runSearchAndFacets(SAMPLE_ENTRIES, searchState),
    [searchState]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleSearchChange = (q: string) => {
    setSearchState((prev) => {
      const hadQ = prev.q.trim().length > 0;
      const hasQ = q.trim().length > 0;
      let nextSort = prev.sort;
      if (!hadQ && hasQ) nextSort = 'relevance';
      if (hadQ && !hasQ && prev.sort === 'relevance') nextSort = 'title';
      return { ...prev, q, sort: nextSort };
    });
  };

  const handleToggleFacet = (facet: FacetKey, value: string) => {
    setSearchState((prev) => {
      const current = prev.filters[facet];
      const nextVals = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return {
        ...prev,
        filters: { ...prev.filters, [facet]: nextVals },
      };
    });
  };

  const handleClearFacet = (facet: FacetKey) => {
    setSearchState((prev) => ({
      ...prev,
      filters: { ...prev.filters, [facet]: [] },
    }));
  };

  const handleClearAll = () => {
    setSearchState({ q: '', filters: emptyFilters(), sort: 'title' });
  };

  const handleApplyPreset = (preset: Partial<FacetFilters> & { q?: string }) => {
    const nextFilters = emptyFilters();
    for (const facet of ALL_FACETS) {
      if (preset[facet]) nextFilters[facet] = [...(preset[facet] ?? [])];
    }
    const nextQ = preset.q ?? '';
    setSearchState({
      q: nextQ,
      filters: nextFilters,
      sort: nextQ ? 'relevance' : 'title',
    });
  };

  const handleCopyText = (text: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(`Copied ${label}`))
        .catch(() => showToast(`Copied ${label} (fallback)`));
    } else {
      showToast(`Prepared ${label}`);
    }
  };

  const handleDownloadFilteredBib = () => {
    const bib = buildFilteredBibtex(results);
    const blob = new Blob([bib], { type: 'application/x-bibtex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bruker-catalogue-filtered.bib';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded bruker-catalogue-filtered.bib (${results.length} entries)`);
  };

  const sharedProps = {
    entries: SAMPLE_ENTRIES,
    filteredEntries: results,
    facetCounts,
    searchState,
    activeView,
    selectedEntryId,
    localPreview,
    onSearchChange: handleSearchChange,
    onToggleFacet: handleToggleFacet,
    onClearFacet: handleClearFacet,
    onClearAll: handleClearAll,
    onSortChange: (sort: SortMode) => setSearchState((prev) => ({ ...prev, sort })),
    onSelectEntry: (id: string | null) => {
      if (id === selectedEntryId && (!id || activeView === 'catalogue')) return;
      navModeRef.current = 'push';
      setSelectedEntryId(id);
      if (id && activeView !== 'catalogue') setActiveView('catalogue');
      window.scrollTo({ top: 0 });
    },
    onNavigateView: (view: 'catalogue' | 'groups' | 'about') => {
      if (view === activeView && selectedEntryId === null) return;
      navModeRef.current = 'push';
      setActiveView(view);
      window.scrollTo({ top: 0 });
    },
    onApplyPreset: handleApplyPreset,
    onCopyText: handleCopyText,
    onDownloadFilteredBib: handleDownloadFilteredBib,
  };

  return (
    <>
      {localPreview && <LocalPreviewBanner />}

      {variant === 'A' && <VariantA {...sharedProps} />}
      {variant === 'B' && <VariantB {...sharedProps} />}
      {variant === 'C' && <VariantC {...sharedProps} />}

      {toast && (
        <div
          role="status"
          class="fixed top-4 right-4 z-50 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-lg ring-1 ring-white/15"
        >
          {toast}
        </div>
      )}

      <PrototypeSwitcher
        current={variant}
        onChange={setVariant}
        localPreview={localPreview}
        onToggleLocalPreview={() => setLocalPreview((v) => !v)}
        searchState={searchState}
        activeView={activeView}
        selectedEntryId={selectedEntryId}
        resultCount={results.length}
        totalCount={SAMPLE_ENTRIES.length}
      />
    </>
  );
}
