/**
 * THROWAWAY UI PROTOTYPE — Variant B: Category Tabs + Popover Filter Bar + Technical Spec Matrix + Split Inspector.
 * Zero left sidebar. Built for MRI physicists comparing ParaVision generation, field strength,
 * calibration warnings, and access modes across many entries at once without leaving the table.
 */
import { useState } from 'preact/hooks';
import { CONTACTS_BY_ID, ENTRIES_BY_ID, GROUPS_BY_ID, VOCAB_LABELS } from '../data/sampleCatalogue';
import {
  ALL_FACETS,
  FACET_TITLES,
  SECONDARY_FACETS,
  buildIssueUrl,
  countActiveFilters,
} from '../lib/searchEngine';
import type { FacetKey, SharedVariantProps, SortMode } from '../types';
import { AccessBadge, CategoryBadge, ConsentBadge, PvBadge } from '../components/Badges';
import {
  AboutCatalogueView,
  CaveatsAndNotes,
  CitationSection,
  ContactBlock,
  DistributionsCard,
  FullEntryDetailPage,
  IssueActionLinks,
  RelatedEntriesCard,
  ResearchGroupsDirectory,
  TechSpecTables,
} from '../components/EntryDetailSections';

const POPOVER_PRIMARY: FacetKey[] = ['modality', 'pv', 'field', 'access', 'nucleus'];

export function VariantB(props: SharedVariantProps) {
  const [openMenu, setOpenMenu] = useState<FacetKey | 'more' | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>('crmbm-qmt-ihmt');

  const fullPageEntry = props.selectedEntryId ? ENTRIES_BY_ID[props.selectedEntryId] : null;
  const inspectedEntry = inspectedId ? ENTRIES_BY_ID[inspectedId] : null;
  const activeCount = countActiveFilters(props.searchState.filters);
  const categoryOptions = props.facetCounts.category;
  const selectedCategories = props.searchState.filters.category;

  const secondaryActiveCount = SECONDARY_FACETS.reduce(
    (n, k) => n + props.searchState.filters[k].length,
    0
  );

  return (
    <div class="min-h-screen bg-surface">
      {/* Compact Dark Technical Command Header */}
      <header class="sticky top-0 z-30 bg-slate-900 text-slate-100 border-b border-slate-800">
        <div class="mx-auto max-w-[94rem] px-4 h-12 flex items-center justify-between gap-4">
          <div class="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('catalogue');
              }}
              class="flex items-center gap-2 font-mono text-xs font-bold tracking-wide text-white cursor-pointer"
            >
              <span class="h-2 w-2 rounded-full bg-sky-400" />
              BRUKER // PARAVISION CATALOGUE
            </button>
            <nav class="hidden sm:flex items-center gap-1 text-xs">
              {(['catalogue', 'groups', 'about'] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => {
                    props.onSelectEntry(null);
                    props.onNavigateView(view);
                  }}
                  class={`rounded px-2.5 py-1 capitalize cursor-pointer ${
                    props.activeView === view
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {view === 'groups' ? 'Research Groups' : view}
                </button>
              ))}
            </nav>
          </div>

          <div class="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={props.onDownloadFilteredBib}
              class="rounded border border-slate-600 bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-sky-400 hover:text-white cursor-pointer"
            >
              ↓ Filtered .bib ({props.filteredEntries.length})
            </button>
            <a
              href={buildIssueUrl('submit')}
              target="_blank"
              rel="noreferrer"
              class="rounded bg-sky-500 px-2.5 py-1 font-semibold text-slate-950 hover:bg-sky-400"
            >
              + Submit Entry ↗
            </a>
          </div>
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
      ) : fullPageEntry ? (
        <FullEntryDetailPage
          entry={fullPageEntry}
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
        <div class="mx-auto max-w-[94rem] px-4 py-4 space-y-3">
          {/* Top Segmented Entry Category Tabs */}
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <div class="flex flex-wrap items-center gap-1" role="tablist">
              <button
                type="button"
                onClick={() => props.onClearFacet('category')}
                class={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCategories.length === 0
                    ? 'bg-accent text-white shadow-xs'
                    : 'bg-panel border border-border text-ink-muted hover:text-ink'
                }`}
              >
                All Entries{' '}
                <span class="ml-1 font-mono opacity-80">
                  {categoryOptions.reduce((sum, o) => sum + o.count, 0)}
                </span>
              </button>
              {categoryOptions.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => props.onToggleFacet('category', cat.value)}
                  class={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    cat.selected
                      ? 'bg-accent text-white shadow-xs'
                      : 'bg-panel border border-border text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat.label}{' '}
                  <span class="ml-1 font-mono opacity-80">{cat.count}</span>
                </button>
              ))}
            </div>

            <div class="text-xs font-mono text-ink-faint">
              {props.filteredEntries.length} / {props.entries.length} visible
            </div>
          </div>

          {/* Horizontal Search + Popover Facets Strip */}
          <div class="relative flex flex-wrap items-center gap-2 rounded-lg border border-border bg-panel p-2.5 shadow-xs">
            <input
              type="search"
              value={props.searchState.q}
              onInput={(e) => props.onSearchChange((e.target as HTMLInputElement).value)}
              placeholder="Filter matrix by keyword, acronym (T1, T2*, B1+, 2H, PV360), method, lab..."
              class="min-w-[16rem] flex-1 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:bg-panel focus:outline-none"
            />

            {POPOVER_PRIMARY.map((facet) => {
              const selectedLen = props.searchState.filters[facet].length;
              const isOpen = openMenu === facet;
              return (
                <div key={facet} class="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu(isOpen ? null : facet)}
                    class={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      selectedLen > 0
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-border-strong bg-surface text-ink hover:bg-subtle'
                    }`}
                  >
                    <span>{FACET_TITLES[facet]}</span>
                    {selectedLen > 0 && (
                      <span class="rounded-full bg-accent px-1.5 text-[10px] font-bold text-white">
                        {selectedLen}
                      </span>
                    )}
                    <span class="text-[10px] opacity-70">▾</span>
                  </button>

                  {isOpen && (
                    <div class="absolute left-0 top-full mt-1.5 z-40 w-60 rounded-lg border border-border-strong bg-panel p-2.5 shadow-xl space-y-1 max-h-72 overflow-y-auto">
                      <div class="flex items-center justify-between pb-1 border-b border-border text-[11px]">
                        <span class="font-semibold text-ink-muted">{FACET_TITLES[facet]}</span>
                        <button
                          type="button"
                          onClick={() => setOpenMenu(null)}
                          class="text-accent hover:underline cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                      {props.facetCounts[facet].map((opt) => (
                        <label
                          key={opt.value}
                          class="flex items-center justify-between gap-2 rounded px-1.5 py-1 text-xs hover:bg-subtle cursor-pointer"
                        >
                          <span class="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={opt.selected}
                              onChange={() => props.onToggleFacet(facet, opt.value)}
                              class="accent-accent"
                            />
                            <span class="truncate">{opt.label}</span>
                          </span>
                          <span class="font-mono text-[11px] text-ink-faint">{opt.count}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Secondary Popover ("More Filters") */}
            <div class="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'more' ? null : 'more')}
                class={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  secondaryActiveCount > 0
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-dashed border-border-strong bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                + More {secondaryActiveCount > 0 ? `(${secondaryActiveCount})` : ''} ▾
              </button>

              {openMenu === 'more' && (
                <div class="absolute right-0 top-full mt-1.5 z-40 w-[min(36rem,92vw)] rounded-lg border border-border-strong bg-panel p-3.5 shadow-xl space-y-3">
                  <div class="flex items-center justify-between border-b border-border pb-1.5 text-xs">
                    <span class="font-semibold text-ink">Secondary Filters</span>
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      class="text-accent hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div class="grid gap-3 sm:grid-cols-2 max-h-80 overflow-y-auto pr-1">
                    {SECONDARY_FACETS.map((facet) => (
                      <div key={facet} class="space-y-1">
                        <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                          {FACET_TITLES[facet]}
                        </div>
                        {props.facetCounts[facet].map((opt) => (
                          <label
                            key={opt.value}
                            class="flex items-center justify-between gap-2 rounded px-1.5 py-0.5 text-xs hover:bg-subtle cursor-pointer"
                          >
                            <span class="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={opt.selected}
                                onChange={() => props.onToggleFacet(facet, opt.value)}
                                class="accent-accent"
                              />
                              <span class="truncate">{opt.label}</span>
                            </span>
                            <span class="font-mono text-[11px] text-ink-faint">{opt.count}</span>
                          </label>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <select
              value={props.searchState.sort}
              onChange={(e) =>
                props.onSortChange((e.target as HTMLSelectElement).value as SortMode)
              }
              class="rounded-md border border-border-strong bg-surface px-2 py-1.5 text-xs font-medium text-ink"
            >
              <option value="relevance">Relevance</option>
              <option value="title">Title A–Z</option>
              <option value="year_desc">Paper Year ↓</option>
              <option value="verified_desc">Verified ↓</option>
            </select>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={props.onClearAll}
                class="text-xs font-semibold text-rose-700 hover:underline px-1 cursor-pointer"
              >
                Clear ({activeCount})
              </button>
            )}
          </div>

          {/* Active Chips */}
          {activeCount > 0 && (
            <div class="flex flex-wrap items-center gap-1.5">
              {ALL_FACETS.flatMap((facet) =>
                props.searchState.filters[facet].map((val) => (
                  <button
                    key={`${facet}:${val}`}
                    type="button"
                    onClick={() => props.onToggleFacet(facet, val)}
                    class="inline-flex items-center gap-1 rounded bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent cursor-pointer"
                  >
                    {FACET_TITLES[facet]}:{' '}
                    {facet === 'group'
                      ? (GROUPS_BY_ID[val]?.short_name ?? val)
                      : (VOCAB_LABELS[val] ?? val)}{' '}
                    ×
                  </button>
                ))
              )}
            </div>
          )}

          {/* Split Workspace: Dense Technical Spec Matrix + Live Right Inspector */}
          <div class="flex flex-col xl:flex-row gap-4 items-start">
            <div class="w-full flex-1 min-w-0 overflow-x-auto rounded-lg border border-border bg-panel shadow-xs">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-border bg-subtle/80 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th class="py-2.5 pl-3.5 pr-3">Entry &amp; Research Group</th>
                    <th class="py-2.5 px-2">Category</th>
                    <th class={`py-2.5 px-2 ${inspectedEntry ? 'hidden 2xl:table-cell' : ''}`}>
                      Modality / Nuclei
                    </th>
                    <th class="py-2.5 px-2">ParaVision</th>
                    <th class="py-2.5 px-2">Field</th>
                    <th class="py-2.5 px-2">Access</th>
                    <th
                      class={`py-2.5 pl-2 pr-3.5 text-right ${inspectedEntry ? 'hidden 2xl:table-cell' : ''}`}
                    >
                      Paper / Bib
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  {props.filteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} class="py-12 text-center text-ink-muted">
                        No matching Catalogue Entries.{' '}
                        <button
                          type="button"
                          onClick={props.onClearAll}
                          class="text-accent underline cursor-pointer"
                        >
                          Clear filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    props.filteredEntries.map((entry) => {
                      const isSelected = inspectedId === entry.id;
                      const group = GROUPS_BY_ID[entry.research_group_ids[0]];
                      const cite = entry.citations[0];
                      const firstContact = entry.contact_ids[0]
                        ? CONTACTS_BY_ID[entry.contact_ids[0]]
                        : null;

                      return (
                        <tr
                          key={entry.id}
                          onClick={() => setInspectedId(entry.id)}
                          class={`cursor-pointer transition ${
                            isSelected ? 'bg-accent-soft/60' : 'hover:bg-surface'
                          }`}
                        >
                          <td class="py-2.5 pl-3.5 pr-3 max-w-xs">
                            <div class="font-semibold text-ink leading-snug">
                              {entry.title}
                              {entry.short_name && (
                                <span class="ml-1.5 font-mono text-[10px] font-normal text-ink-faint">
                                  ({entry.short_name})
                                </span>
                              )}
                            </div>
                            <div class="text-[11px] text-ink-muted truncate mt-0.5">
                              {group ? (group.short_name ?? group.name) : ''}
                              {props.localPreview && firstContact && (
                                <span class="ml-2 inline-block">
                                  <ConsentBadge consent={firstContact.contact_consent} />
                                </span>
                              )}
                            </div>
                          </td>
                          <td class="py-2.5 px-2 whitespace-nowrap">
                            <CategoryBadge category={entry.category} compact />
                          </td>
                          <td
                            class={`py-2.5 px-2 ${inspectedEntry ? 'hidden 2xl:table-cell' : ''}`}
                          >
                            <div class="flex flex-wrap gap-1 max-w-[11rem]">
                              {entry.modalities.slice(0, 2).map((m) => (
                                <span
                                  key={m}
                                  class="rounded bg-subtle px-1.5 py-0.5 text-[11px] text-ink"
                                >
                                  {VOCAB_LABELS[m] ?? m}
                                </span>
                              ))}
                              <span class="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                                {entry.nuclei.join(', ')}
                              </span>
                            </div>
                          </td>
                          <td class="py-2.5 px-2">
                            <div class="flex flex-wrap gap-1">
                              {entry.paravision_support.map((pv, i) => (
                                <PvBadge key={i} generation={pv.generation} status={pv.status} />
                              ))}
                            </div>
                          </td>
                          <td class="py-2.5 px-2 whitespace-nowrap font-mono text-[11px]">
                            <div class="flex items-center gap-1">
                              <span>{entry.field_strength.buckets.join(', ')}</span>
                              {entry.field_strength.calibration_warning && (
                                <span
                                  title={entry.field_strength.calibration_warning}
                                  class="text-amber-600 font-bold"
                                >
                                  ⚠
                                </span>
                              )}
                            </div>
                          </td>
                          <td class="py-2.5 px-2 whitespace-nowrap">
                            <AccessBadge
                              mode={entry.access.mode}
                              requiresPciAccount={entry.access.requires_pci_account}
                            />
                          </td>
                          <td
                            class={`py-2.5 pl-2 pr-3.5 text-right whitespace-nowrap ${inspectedEntry ? 'hidden 2xl:table-cell' : ''}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {cite ? (
                              <div class="inline-flex items-center gap-1.5">
                                <span class="font-mono text-[11px] text-ink-muted">
                                  {cite.year}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    props.onCopyText(cite.bibtex, `BibTeX (${cite.bibkey})`)
                                  }
                                  class="rounded border border-border px-1.5 py-0.5 text-[10px] font-mono text-ink-muted hover:border-accent hover:text-accent cursor-pointer"
                                >
                                  .bib
                                </button>
                              </div>
                            ) : (
                              <span class="text-ink-faint">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Sticky Split-Pane Detail Inspector */}
            {inspectedEntry && (
              <aside class="w-full xl:w-[27rem] shrink-0 xl:sticky xl:top-16 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto rounded-lg border border-border bg-panel shadow-sm">
                <div class="p-4 space-y-4">
                  <div class="flex items-start justify-between gap-2 border-b border-border pb-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <CategoryBadge category={inspectedEntry.category} compact />
                        <span class="font-mono text-[10px] text-ink-faint">
                          /entries/{inspectedEntry.id}/
                        </span>
                      </div>
                      <h2 class="text-base font-bold text-ink leading-snug">
                        {inspectedEntry.title}
                      </h2>
                    </div>
                    <div class="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => props.onSelectEntry(inspectedEntry.id)}
                        class="rounded border border-border-strong bg-surface px-2 py-1 text-[11px] font-medium text-accent hover:bg-accent-soft cursor-pointer"
                      >
                        Full Page ↗
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedId(null)}
                        aria-label="Close inspector"
                        class="rounded border border-border px-2 py-1 text-xs text-ink-muted hover:text-ink cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  <p class="text-xs leading-relaxed text-ink">{inspectedEntry.summary}</p>
                  <DistributionsCard entry={inspectedEntry} />
                  <TechSpecTables entry={inspectedEntry} />
                  <ContactBlock entry={inspectedEntry} localPreview={props.localPreview} />
                  <CaveatsAndNotes entry={inspectedEntry} />
                  <RelatedEntriesCard
                    entry={inspectedEntry}
                    onSelectEntry={(id) => setInspectedId(id)}
                  />
                  <div class="space-y-2">
                    <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Publications &amp; Abstracts ({inspectedEntry.citations.length})
                    </h3>
                    <CitationSection entry={inspectedEntry} onCopyText={props.onCopyText} />
                  </div>
                  <IssueActionLinks entry={inspectedEntry} />
                </div>
              </aside>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
