/**
 * THROWAWAY UI PROTOTYPE — Variant A: Faceted Sidebar + Readable Cards + Dedicated Entry Page.
 * Classic scientific repository explorer layout (left persistent facet sidebar, card grid,
 * full-page entry detail navigation).
 */
import { useState } from 'preact/hooks';
import { CONTACTS_BY_ID, ENTRIES_BY_ID, GROUPS_BY_ID, VOCAB_LABELS } from '../data/sampleCatalogue';
import {
  ALL_FACETS,
  FACET_TITLES,
  PRIMARY_FACETS,
  SECONDARY_FACETS,
  buildIssueUrl,
  countActiveFilters,
} from '../lib/searchEngine';
import type { FacetKey, SharedVariantProps, SortMode } from '../types';
import { AccessBadge, CategoryBadge, ConsentBadge, PvBadge } from '../components/Badges';
import {
  AboutCatalogueView,
  FullEntryDetailPage,
  ResearchGroupsDirectory,
} from '../components/EntryDetailSections';

const FACET_PREVIEW_LIMIT = 6;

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
  // Never collapse ParaVision generations or nested PV360 sub-versions behind a preview cap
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

export function VariantA(props: SharedVariantProps) {
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const selectedEntry = props.selectedEntryId ? ENTRIES_BY_ID[props.selectedEntryId] : null;
  const activeCount = countActiveFilters(props.searchState.filters);

  return (
    <div class="min-h-screen bg-surface">
      {/* Compact Top Navigation Bar */}
      <header class="sticky top-0 z-30 border-b border-border bg-panel/95 backdrop-blur">
        <div class="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              props.onSelectEntry(null);
              props.onNavigateView('catalogue');
            }}
            class="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white font-mono text-xs font-bold">
              PV
            </span>
            <div class="leading-tight">
              <div class="text-sm font-bold text-ink">Bruker ParaVision MRI Catalogue</div>
              <div class="text-[11px] text-ink-faint hidden sm:block">
                CoBrALab Community Sequence, Toolbox &amp; Protocol Index
              </div>
            </div>
          </button>

          <nav class="flex items-center gap-1 sm:gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('catalogue');
              }}
              class={`rounded-md px-2.5 py-1.5 cursor-pointer ${
                props.activeView === 'catalogue' && !selectedEntry
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-ink-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('groups');
              }}
              class={`rounded-md px-2.5 py-1.5 cursor-pointer ${
                props.activeView === 'groups'
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-ink-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              Research Groups
            </button>
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('about');
              }}
              class={`rounded-md px-2.5 py-1.5 cursor-pointer ${
                props.activeView === 'about'
                  ? 'bg-accent-soft text-accent font-semibold'
                  : 'text-ink-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              About
            </button>
            <a
              href={buildIssueUrl('submit')}
              target="_blank"
              rel="noreferrer"
              class="ml-1 rounded-md bg-accent px-3 py-1.5 text-white hover:bg-accent/90"
            >
              Submit Entry ↗
            </a>
          </nav>
        </div>
      </header>

      {props.activeView === 'groups' ? (
        <ResearchGroupsDirectory
          onFilterByGroup={(gid) => {
            props.onClearAll();
            props.onToggleFacet('group', gid);
            props.onNavigateView('catalogue');
          }}
          onBack={() => props.onNavigateView('catalogue')}
        />
      ) : props.activeView === 'about' ? (
        <AboutCatalogueView onBack={() => props.onNavigateView('catalogue')} />
      ) : selectedEntry ? (
        <FullEntryDetailPage
          entry={selectedEntry}
          localPreview={props.localPreview}
          onBack={() => props.onSelectEntry(null)}
          onSelectEntry={(id) => props.onSelectEntry(id)}
          onFilterGroup={(gid) => {
            props.onSelectEntry(null);
            props.onClearAll();
            props.onToggleFacet('group', gid);
          }}
          onCopyText={props.onCopyText}
        />
      ) : (
        <main class="mx-auto max-w-7xl px-4 py-5 space-y-5">
          {/* Prominent Search Band */}
          <section class="rounded-xl border border-border bg-panel p-4 shadow-xs space-y-3">
            <div class="flex flex-col md:flex-row gap-2.5">
              <div class="relative flex-1">
                <input
                  type="search"
                  value={props.searchState.q}
                  onInput={(e) => props.onSearchChange((e.target as HTMLInputElement).value)}
                  placeholder="Search MRI sequences, methods, acronyms (T2*, B1+, PV360, CEST, 2H, Pulseq, authors)..."
                  class="w-full rounded-lg border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:bg-panel focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen((v) => !v)}
                  class="lg:hidden rounded-lg border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-ink cursor-pointer"
                >
                  Filters {activeCount > 0 ? `(${activeCount})` : ''}
                </button>

                <label class="flex items-center gap-1.5 text-xs text-ink-muted">
                  <span class="sr-only">Sort by</span>
                  <select
                    value={props.searchState.sort}
                    onChange={(e) =>
                      props.onSortChange((e.target as HTMLSelectElement).value as SortMode)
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
                  onClick={props.onDownloadFilteredBib}
                  class="rounded-lg border border-border-strong bg-panel px-3 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
                >
                  Download Filtered .bib ({props.filteredEntries.length})
                </button>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-faint">
              <span>Try MRI tokens:</span>
              {['T2*', 'PV360', 'CEST', '2H', 'Pulseq', 'FLASH'].map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => props.onSearchChange(tok)}
                  class="rounded bg-subtle px-2 py-0.5 font-mono text-ink-muted hover:bg-accent-soft hover:text-accent cursor-pointer"
                >
                  {tok}
                </button>
              ))}
            </div>
          </section>

          {/* Two-Column Sidebar + Card Grid */}
          <div class="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Faceted Sidebar */}
            <aside
              class={`w-full lg:w-68 shrink-0 rounded-xl border border-border bg-panel p-4 space-y-4 ${
                mobileSidebarOpen ? 'block' : 'hidden lg:block'
              }`}
            >
              <div class="flex items-center justify-between border-b border-border pb-2">
                <h2 class="text-xs font-bold uppercase tracking-wider text-ink">
                  Filters (Disjunctive)
                </h2>
                {activeCount > 0 && (
                  <button
                    type="button"
                    onClick={props.onClearAll}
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
                  options={props.facetCounts[facet]}
                  onToggle={(val) => props.onToggleFacet(facet, val)}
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
                        options={props.facetCounts[facet]}
                        onToggle={(val) => props.onToggleFacet(facet, val)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </aside>

            {/* Right Results Column */}
            <section class="flex-1 min-w-0 space-y-3.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-sm text-ink-muted">
                  Showing <strong class="text-ink">{props.filteredEntries.length}</strong> of{' '}
                  {props.entries.length} Catalogue Entries
                </p>

                {activeCount > 0 && (
                  <div class="flex flex-wrap items-center gap-1.5">
                    {ALL_FACETS.flatMap((facet) =>
                      props.searchState.filters[facet].map((val) => (
                        <button
                          key={`${facet}:${val}`}
                          type="button"
                          onClick={() => props.onToggleFacet(facet, val)}
                          class="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent hover:bg-sky-200 cursor-pointer"
                        >
                          <span>
                            {FACET_TITLES[facet]}:{' '}
                            {facet === 'group'
                              ? (GROUPS_BY_ID[val]?.short_name ?? val)
                              : (VOCAB_LABELS[val] ?? val)}
                          </span>
                          <span aria-hidden="true">×</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {props.filteredEntries.length === 0 ? (
                <div class="rounded-xl border border-dashed border-border-strong bg-panel p-10 text-center space-y-3">
                  <p class="text-sm font-medium text-ink">
                    No Catalogue Entries match your current search and filters.
                  </p>
                  <button
                    type="button"
                    onClick={props.onClearAll}
                    class="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                  >
                    Reset search and filters
                  </button>
                </div>
              ) : (
                <div class="grid gap-4 md:grid-cols-2">
                  {props.filteredEntries.map((entry) => {
                    const primaryGroup = GROUPS_BY_ID[entry.research_group_ids[0]];
                    const firstCite = entry.citations[0];
                    const firstContact = entry.contact_ids[0]
                      ? CONTACTS_BY_ID[entry.contact_ids[0]]
                      : null;

                    return (
                      <article
                        key={entry.id}
                        onClick={() => {
                          if (window.getSelection()?.toString()) return;
                          props.onSelectEntry(entry.id);
                        }}
                        class="group cursor-pointer flex flex-col justify-between rounded-xl border border-border bg-panel p-4 shadow-xs hover:border-accent hover:shadow-md transition space-y-3"
                      >
                        <div class="space-y-2.5">
                          <div class="flex flex-wrap items-center justify-between gap-1.5">
                            <CategoryBadge category={entry.category} compact />
                            <AccessBadge
                              mode={entry.access.mode}
                              requiresPciAccount={entry.access.requires_pci_account}
                            />
                          </div>

                          <div>
                            <h3 class="text-base font-bold leading-snug">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  props.onSelectEntry(entry.id);
                                }}
                                class="text-left text-ink group-hover:text-accent focus-visible:underline cursor-pointer"
                              >
                                {entry.title}
                              </button>
                            </h3>
                            <div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                              {primaryGroup && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    props.onToggleFacet('group', primaryGroup.id);
                                  }}
                                  class="font-medium text-accent hover:underline cursor-pointer"
                                >
                                  {primaryGroup.short_name ?? primaryGroup.name}
                                </button>
                              )}
                              {entry.short_name && (
                                <span class="font-mono text-[11px] text-ink-faint">
                                  · {entry.short_name}
                                </span>
                              )}
                            </div>
                          </div>

                          <p class="text-xs leading-relaxed text-ink-muted line-clamp-3">
                            {entry.summary}
                          </p>

                          <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {entry.paravision_support.map((pv, i) => (
                              <PvBadge
                                key={i}
                                generation={pv.generation}
                                status={pv.status}
                                versions={pv.versions}
                              />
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

                          {props.localPreview && firstContact && (
                            <div class="pt-1">
                              <ConsentBadge consent={firstContact.contact_consent} />
                            </div>
                          )}
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                          <span class="text-[11px] text-ink-faint">
                            {firstCite
                              ? `${firstCite.year} · ${firstCite.cc_by_abstract ? 'CC-BY abstract' : 'DOI / PubMed'}`
                              : `Verified ${entry.last_verified}`}
                          </span>
                          {firstCite && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                props.onCopyText(firstCite.bibtex, `BibTeX (${firstCite.bibkey})`);
                              }}
                              class="rounded border border-border px-2 py-1 text-[11px] font-medium text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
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
        </main>
      )}
    </div>
  );
}
