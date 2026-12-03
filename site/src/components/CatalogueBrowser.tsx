import { useEffect, useMemo, useState } from 'preact/hooks';
import { withBase } from '../lib/paths';
import {
  ALL_FACETS,
  FACET_TITLES,
  PRIMARY_FACETS,
  SECONDARY_FACETS,
  buildFilteredBibtex,
  countActiveFilters,
  createSearchEngine,
  emptyFilters,
  formatModalityBadgeLabel,
  selectCardModalities,
} from '../lib/search';
import { parseSearchParams, serializeSearchParams } from '../lib/urlState';
import type { CataloguePayload, FacetKey, SearchState, SortMode } from '../lib/types';
import { AccessBadge, CategoryBadge, ConsentBadge, ModalityBadge, PvBadge } from './Badges';

const FACET_PREVIEW_LIMIT = 6;
const QUICK_TRY_TOKENS = ['T2*', 'PV360', 'CEST', '2H', 'Pulseq', 'pvraw', 'CAD'];

function FacetGroup({
  facet,
  options,
  onToggle,
}: {
  facet: FacetKey;
  options: Array<{ value: string; label: string; count: number; selected: boolean }>;
  onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const headingId = `facet-heading-${facet}`;
  // Never collapse ParaVision generations or indented PV360 sub-versions behind Show more
  const hasOverflow = facet !== 'pv' && options.length > FACET_PREVIEW_LIMIT + 1;
  const visibleOptions =
    !hasOverflow || expanded
      ? options
      : options.filter((opt, idx) => idx < FACET_PREVIEW_LIMIT || opt.selected);
  const hiddenCount = options.length - visibleOptions.length;

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      class="space-y-1.5 border-b border-border pb-3 last:border-b-0"
    >
      <h3
        id={headingId}
        class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
      >
        {FACET_TITLES[facet]}
      </h3>
      <div class="space-y-1">
        {visibleOptions.map((opt) => {
          const isPvSubversion = facet === 'pv' && opt.value.startsWith('pv360.');
          return (
            <label
              key={opt.value}
              class={`flex items-center justify-between gap-2 rounded px-1.5 py-0.5 text-xs cursor-pointer ${
                isPvSubversion ? 'ml-3 border-l-2 border-border pl-2.5 text-[11px]' : ''
              } ${
                opt.selected
                  ? 'bg-accent-soft/70 text-accent font-medium'
                  : opt.count === 0
                    ? 'text-ink-faint/60'
                    : 'text-ink hover:bg-subtle'
              }`}
            >
              <span class="flex items-center gap-2 min-w-0">
                <input
                  type="checkbox"
                  checked={opt.selected}
                  onChange={() => onToggle(opt.value)}
                  class="rounded border-border-strong accent-accent shrink-0"
                />
                <span class={`truncate ${isPvSubversion ? 'font-mono' : ''}`}>{opt.label}</span>
              </span>
              <span class="font-mono text-[11px] text-ink-faint shrink-0">{opt.count}</span>
            </label>
          );
        })}
      </div>
      {hasOverflow && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          class="px-1.5 pt-0.5 text-[11px] font-medium text-accent hover:underline cursor-pointer"
        >
          {expanded ? 'Show fewer ▴' : `Show ${hiddenCount} more ▾`}
        </button>
      )}
    </div>
  );
}

export default function CatalogueBrowser({ baseUrl }: { baseUrl: string }) {
  const [payload, setPayload] = useState<CataloguePayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchState, setSearchState] = useState<SearchState>(() => ({
    q: '',
    sort: 'title',
    filters: emptyFilters(),
  }));
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const initial = parseSearchParams(window.location.search);
    setSearchState(initial);
    if (SECONDARY_FACETS.some((f) => initial.filters[f].length > 0)) {
      setShowMoreFilters(true);
    }

    const onPopState = () => {
      const next = parseSearchParams(window.location.search);
      setSearchState(next);
    };
    window.addEventListener('popstate', onPopState);

    let cancelled = false;
    fetch(withBase('/catalogue.json', baseUrl))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CataloguePayload>;
      })
      .then((data) => {
        if (cancelled) return;
        setPayload(data);
        const fallback = document.getElementById('catalogue-static-fallback');
        if (fallback) fallback.style.display = 'none';
      })
      .catch((err) => {
        if (!cancelled) setLoadError(String(err));
      });

    return () => {
      cancelled = true;
      window.removeEventListener('popstate', onPopState);
    };
  }, [baseUrl]);

  const updateState = (updater: (prev: SearchState) => SearchState) => {
    setSearchState((prev) => {
      const next = updater(prev);
      const qs = serializeSearchParams(next);
      const targetUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
      window.history.replaceState(null, '', targetUrl);
      return next;
    });
  };

  const engine = useMemo(() => (payload ? createSearchEngine(payload) : null), [payload]);
  const searchResult = useMemo(
    () => (engine ? engine.query(searchState) : null),
    [engine, searchState]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  if (loadError) {
    return (
      <div class="mx-auto max-w-7xl px-4 pt-4">
        <p class="rounded-lg border border-amber-border bg-amber-bg px-3 py-2 text-xs text-amber-ink">
          Interactive search index could not load ({loadError}). Showing static HTML catalogue below.
        </p>
      </div>
    );
  }

  if (!payload || !engine || !searchResult) {
    return null;
  }

  const activeCount = countActiveFilters(searchState.filters);

  const handleSearchChange = (q: string) => {
    updateState((prev) => {
      const hadQuery = prev.q.trim().length > 0;
      const hasQuery = q.trim().length > 0;
      let sort = prev.sort;
      if (!hadQuery && hasQuery && prev.sort === 'title') sort = 'relevance';
      else if (hadQuery && !hasQuery && prev.sort === 'relevance') sort = 'title';
      return { ...prev, q, sort };
    });
  };

  const handleToggleFacet = (facet: FacetKey, value: string) => {
    updateState((prev) => {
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

  const handleClearAll = () => {
    updateState(() => ({ q: '', sort: 'title', filters: emptyFilters() }));
  };

  const handleDownloadFilteredBib = () => {
    const bib = buildFilteredBibtex(searchResult.results);
    const blob = new Blob([bib], { type: 'application/x-bibtex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bruker-catalogue-filtered.bib';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded BibTeX for ${searchResult.results.length} entries`);
  };

  const handleCopyBibtex = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied ${label}`);
    } catch {
      showToast('Clipboard copy failed in this browser');
    }
  };

  return (
    <main class="mx-auto max-w-7xl px-4 py-5 space-y-5">
      {/* Search and Bulk Actions Bar */}
      <section class="rounded-xl border border-border bg-panel p-4 shadow-xs space-y-3">
        <div class="flex flex-col md:flex-row gap-2.5">
          <div class="relative flex-1">
            <input
              type="search"
              aria-label="Search Catalogue Entries"
              value={searchState.q}
              onInput={(e) => handleSearchChange((e.target as HTMLInputElement).value)}
              placeholder="Search titles, methods, MRI tokens (T2*, B1+, PV360, CEST, 2H), software, CAD, groups, authors..."
              class="w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:bg-panel focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={mobileSidebarOpen}
              aria-controls="catalogue-facet-sidebar"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              class={`lg:hidden rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer ${
                mobileSidebarOpen
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-border-strong bg-surface text-ink'
              }`}
            >
              Filters {activeCount > 0 ? `(${activeCount}) ` : ''}
              {mobileSidebarOpen ? '▴' : '▾'}
            </button>

            <label class="flex items-center gap-1.5 text-xs text-ink-muted">
              <span class="sr-only">Sort results</span>
              <select
                value={searchState.sort}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    sort: (e.target as HTMLSelectElement).value as SortMode,
                  }))
                }
                class="rounded-lg border border-border-strong bg-surface px-2.5 py-2 text-xs font-medium text-ink"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="title">Sort: Title (A–Z)</option>
                <option value="year_desc">Sort: Latest Paper</option>
                <option value="verified_desc">Sort: Last Verified</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleDownloadFilteredBib}
              class="rounded-lg border border-border-strong bg-panel px-3 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
            >
              Download Filtered .bib ({searchResult.results.length})
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-faint">
          <span>Try MRI tokens:</span>
          {QUICK_TRY_TOKENS.map((tok) => (
            <button
              key={tok}
              type="button"
              onClick={() => handleSearchChange(tok)}
              class="rounded bg-subtle px-2 py-0.5 font-mono text-ink-muted hover:bg-accent-soft hover:text-accent cursor-pointer"
            >
              {tok}
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Sticky Left Sidebar + Card Grid */}
      <div class="flex flex-col lg:flex-row gap-6 items-start">
        <aside
          id="catalogue-facet-sidebar"
          aria-label="Catalogue facet filters"
          class={`w-full lg:w-68 shrink-0 rounded-xl border border-border bg-panel p-4 space-y-4 lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:overscroll-contain ${
            mobileSidebarOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div class="flex items-center justify-between border-b border-border pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-ink">Filters</h2>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                class="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                Clear all ({activeCount})
              </button>
            )}
          </div>

          {PRIMARY_FACETS.map((facet) => (
            <FacetGroup
              key={facet}
              facet={facet}
              options={searchResult.facetCounts[facet]}
              onToggle={(val) => handleToggleFacet(facet, val)}
            />
          ))}

          <div class="pt-1">
            <button
              type="button"
              onClick={() => setShowMoreFilters((v) => !v)}
              class="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-left text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
            >
              {showMoreFilters ? '▾ Hide more filters (4)' : '▸ More filters (4)'}
            </button>
            {showMoreFilters && (
              <div class="mt-3 space-y-3.5">
                {SECONDARY_FACETS.map((facet) => (
                  <FacetGroup
                    key={facet}
                    facet={facet}
                    options={searchResult.facetCounts[facet]}
                    onToggle={(val) => handleToggleFacet(facet, val)}
                  />
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Results Column */}
        <section class="w-full flex-1 min-w-0 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm text-ink-muted">
              Showing <strong class="text-ink">{searchResult.results.length}</strong> of{' '}
              {payload.entries.length} Catalogue Entries
            </p>

            {activeCount > 0 && (
              <div class="flex flex-wrap items-center gap-1.5 max-w-full">
                {ALL_FACETS.flatMap((facet) =>
                  searchState.filters[facet].map((val) => (
                    <button
                      key={`${facet}:${val}`}
                      type="button"
                      onClick={() => handleToggleFacet(facet, val)}
                      class="inline-flex max-w-full items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-left text-xs font-medium text-accent hover:bg-sky-200 cursor-pointer"
                    >
                      <span class="min-w-0 wrap-anywhere">
                        {FACET_TITLES[facet]}: {engine.getOptionLabel(facet, val)}
                      </span>
                      <span class="shrink-0" aria-hidden="true">×</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {searchResult.results.length === 0 ? (
            <div class="rounded-xl border border-dashed border-border-strong bg-panel p-6 sm:p-10 text-center space-y-3">
              <p class="text-sm font-medium text-ink">
                No Catalogue Entries match your current search and filters.
              </p>
              <button
                type="button"
                onClick={handleClearAll}
                class="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
              >
                Reset search and filters
              </button>
            </div>
          ) : (
            <div class="grid gap-4 md:grid-cols-2">
              {searchResult.results.map((entry) => {
                const primaryGroup = payload.groups[entry.research_group_ids[0]];
                const firstCite = entry.citations[0];
                const firstContact = entry.contact_ids[0]
                  ? payload.contacts[entry.contact_ids[0]]
                  : null;
                const entryHref = withBase(`/entries/${entry.id}/`, baseUrl);
                const cardModalities = selectCardModalities(entry.modalities);
                const overflowModalityLabels = cardModalities.overflow.map(
                  (mod) => payload.vocab_labels[mod] ?? mod
                );

                return (
                  <article
                    key={entry.id}
                    class="relative group min-w-0 flex flex-col justify-between rounded-xl border border-border bg-panel p-4 shadow-xs hover:border-accent hover:shadow-md transition space-y-3"
                  >
                    <div class="space-y-2.5">
                      <div class="flex flex-wrap items-center justify-between gap-1.5">
                        <div class="flex flex-wrap items-center gap-1">
                          {entry.categories.slice(0, 2).map((cat) => (
                            <CategoryBadge key={cat} category={cat} compact />
                          ))}
                          {entry.categories.length > 2 && (
                            <span class="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-ink-faint">
                              +{entry.categories.length - 2}
                            </span>
                          )}
                        </div>
                        <AccessBadge
                          mode={entry.access.mode}
                          requiresPciAccount={entry.access.requires_pci_account}
                        />
                      </div>

                      <div>
                        <h3 class="text-base font-bold leading-snug wrap-anywhere">
                          <a
                            href={entryHref}
                            class="text-ink group-hover:text-accent focus-visible:underline after:absolute after:inset-0"
                          >
                            {entry.title}
                          </a>
                        </h3>
                        <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                          {primaryGroup && (
                            <button
                              type="button"
                              onClick={() => handleToggleFacet('group', primaryGroup.id)}
                              class="relative z-10 text-left font-medium text-accent hover:underline cursor-pointer wrap-anywhere"
                            >
                              {primaryGroup.short_name ?? primaryGroup.name}
                            </button>
                          )}
                          {entry.short_name && (
                            <span class="font-mono text-[11px] text-ink-faint wrap-anywhere">
                              · {entry.short_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <p class="text-xs leading-relaxed text-ink-muted line-clamp-3 wrap-anywhere">
                        {entry.summary}
                      </p>

                      <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {cardModalities.visible.map((mod) => (
                          <ModalityBadge
                            key={mod}
                            label={formatModalityBadgeLabel(
                              mod,
                              payload.vocab_short_labels,
                              payload.vocab_labels
                            )}
                            fullLabel={payload.vocab_labels[mod] ?? mod}
                            active={searchState.filters.modality.includes(mod)}
                            onClick={() => handleToggleFacet('modality', mod)}
                          />
                        ))}
                        {cardModalities.overflow.length > 0 && (
                          <a
                            href={entryHref}
                            title={overflowModalityLabels.join(', ')}
                            aria-label={`${cardModalities.overflow.length} more modalities: ${overflowModalityLabels.join(', ')}`}
                            class="relative z-10 rounded border border-sky-200 bg-accent-soft/60 px-1.5 py-0.5 text-[10px] font-medium text-accent hover:bg-sky-200/70"
                          >
                            +{cardModalities.overflow.length}
                          </a>
                        )}
                        {entry.paravision_support.map((pv, idx) => (
                          <PvBadge key={idx} pv={pv} />
                        ))}
                        <span class="rounded bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">
                          {entry.field_strength.buckets.join('/')}
                        </span>
                        {entry.field_strength.calibration_warning && (
                          <span
                            title={entry.field_strength.calibration_warning}
                            class="rounded bg-amber-bg border border-amber-border/60 px-1.5 py-0.5 text-[11px] font-medium text-amber-ink"
                          >
                            ⚠ Field note
                          </span>
                        )}
                        {entry.nuclei.map((n) => (
                          <span
                            key={n}
                            class="rounded border border-border px-1.5 py-0.5 font-mono text-[11px] text-ink-muted"
                          >
                            {n}
                          </span>
                        ))}
                      </div>

                      {payload.local_preview && firstContact && (
                        <div class="pt-1">
                          <ConsentBadge consent={firstContact.contact_consent} />
                        </div>
                      )}
                    </div>

                    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                      <span class="text-[11px] text-ink-faint">
                        {firstCite
                          ? `${firstCite.year} · ${firstCite.verbatim_abstract ? 'CC-BY abstract' : 'DOI / PubMed'}`
                          : `Verified ${entry.last_verified}`}
                      </span>
                      {firstCite && (
                        <button
                          type="button"
                          onClick={() => handleCopyBibtex(firstCite.bibtex, `BibTeX (${firstCite.bibkey})`)}
                          class="relative z-10 rounded border border-border bg-panel px-2 py-1 text-[11px] font-medium text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
                        >
                          Copy BibTeX
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          class="fixed bottom-4 right-4 left-4 sm:left-auto z-50 rounded-lg bg-ink px-3.5 py-2 text-center sm:text-left text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
