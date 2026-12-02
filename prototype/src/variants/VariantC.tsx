/**
 * THROWAWAY UI PROTOTYPE — Variant C: Editorial Hero Search + Researcher Preset Lenses +
 * Single-Column Bibliography-First Academic Dossiers (expandable inline with tabbed sections).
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
import type { CatalogueEntry, SharedVariantProps, SortMode } from '../types';
import {
  AccessBadge,
  CATEGORY_ACCENT_BORDER,
  CategoryBadge,
  ConsentBadge,
  PvBadge,
} from '../components/Badges';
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

type DossierTab = 'specs' | 'access' | 'papers' | 'related';

function ExpandableDossierRow({
  entry,
  localPreview,
  expanded,
  onToggleExpand,
  onOpenFullPage,
  onSelectEntry,
  onFilterGroup,
  onCopyText,
}: {
  entry: CatalogueEntry;
  localPreview: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onOpenFullPage: () => void;
  onSelectEntry: (id: string) => void;
  onFilterGroup: (gid: string) => void;
  onCopyText: (text: string, label: string) => void;
}) {
  const [tab, setTab] = useState<DossierTab>('specs');
  const group = GROUPS_BY_ID[entry.research_group_ids[0]];
  const primaryCite = entry.citations[0];
  const firstContact = entry.contact_ids[0] ? CONTACTS_BY_ID[entry.contact_ids[0]] : null;
  const relCount = entry.relations?.length ?? 0;

  return (
    <article
      class={`rounded-xl border border-border border-l-4 ${CATEGORY_ACCENT_BORDER[entry.category]} bg-panel shadow-xs overflow-hidden`}
    >
      <div class="p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <CategoryBadge category={entry.category} />
            <AccessBadge
              mode={entry.access.mode}
              requiresPciAccount={entry.access.requires_pci_account}
            />
            {entry.field_strength.calibration_warning && (
              <span class="rounded bg-amber-bg border border-amber-border/60 px-2 py-0.5 text-[11px] font-medium text-amber-ink">
                ⚠ Field-strength note
              </span>
            )}
            {localPreview && firstContact && (
              <ConsentBadge consent={firstContact.contact_consent} />
            )}
          </div>
          <span class="font-mono text-[11px] text-ink-faint">Verified {entry.last_verified}</span>
        </div>

        <div>
          <h2 class="font-serif text-xl font-semibold text-ink leading-snug">
            <button
              type="button"
              onClick={onOpenFullPage}
              class="text-left hover:text-accent cursor-pointer"
            >
              {entry.title}
            </button>
            {entry.short_name && (
              <span class="ml-2 font-mono text-xs font-normal text-ink-faint">
                [{entry.short_name}]
              </span>
            )}
          </h2>
          {group && (
            <div class="mt-1 text-xs text-ink-muted">
              <button
                type="button"
                onClick={() => onFilterGroup(group.id)}
                class="font-medium text-accent hover:underline cursor-pointer"
              >
                {group.name}
              </button>{' '}
              · {group.institution} ({group.country})
            </div>
          )}
        </div>

        <p class="text-sm leading-relaxed text-ink-muted">{entry.summary}</p>

        {/* Compact Technical Spec Strip */}
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg bg-surface px-3 py-2 text-xs border border-border/80">
          <div class="flex items-center gap-1.5">
            <span class="text-ink-faint">PV:</span>
            {entry.paravision_support.map((pv, i) => (
              <PvBadge key={i} generation={pv.generation} status={pv.status} />
            ))}
          </div>
          <span class="text-border-strong">|</span>
          <div>
            <span class="text-ink-faint">Field:</span>{' '}
            <span class="font-mono font-medium text-ink">
              {entry.field_strength.buckets.join(', ')}
            </span>
          </div>
          <span class="text-border-strong">|</span>
          <div>
            <span class="text-ink-faint">Nuclei:</span>{' '}
            <span class="font-mono text-ink">{entry.nuclei.join(', ')}</span>
          </div>
          <span class="text-border-strong">|</span>
          <div class="flex flex-wrap gap-1">
            {entry.modalities.map((m) => (
              <span key={m} class="text-ink-muted">
                {VOCAB_LABELS[m] ?? m}
              </span>
            ))}
          </div>
        </div>

        {/* Inline Imaging Neuroscience / APA Citation Preview */}
        {primaryCite && (
          <div class="rounded-lg border border-border/80 bg-subtle/40 px-3.5 py-2.5 text-xs space-y-1.5">
            <p class="text-ink leading-relaxed">{primaryCite.apa_text}</p>
            <div class="flex flex-wrap items-center gap-2">
              {primaryCite.doi && (
                <a
                  href={`https://doi.org/${primaryCite.doi}`}
                  target="_blank"
                  rel="noreferrer"
                  class="font-medium text-accent hover:underline"
                >
                  DOI ↗
                </a>
              )}
              {primaryCite.pmid && (
                <a
                  href={`https://pubmed.ncbi.nlm.nih.gov/${primaryCite.pmid}/`}
                  target="_blank"
                  rel="noreferrer"
                  class="font-medium text-accent hover:underline"
                >
                  PubMed ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => onCopyText(primaryCite.apa_text, 'APA citation')}
                class="text-ink-muted hover:text-ink underline decoration-dotted cursor-pointer"
              >
                Copy Citation
              </button>
              <button
                type="button"
                onClick={() =>
                  onCopyText(primaryCite.bibtex, `BibTeX (${primaryCite.bibkey})`)
                }
                class="text-ink-muted hover:text-ink underline decoration-dotted cursor-pointer"
              >
                Copy BibTeX
              </button>
              {primaryCite.cc_by_abstract && (
                <span class="ml-auto rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                  CC-BY Abstract Available
                </span>
              )}
            </div>
          </div>
        )}

        {/* Row Footer Affordances */}
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleExpand}
            class={`rounded-md border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              expanded
                ? 'border-accent bg-accent text-white'
                : 'border-border-strong bg-surface text-ink hover:border-accent hover:text-accent'
            }`}
          >
            {expanded ? '▴ Collapse Inline Dossier' : '▾ Expand Inline Dossier'}
          </button>

          <button
            type="button"
            onClick={onOpenFullPage}
            class="text-xs font-semibold text-accent hover:underline cursor-pointer"
          >
            Open Full Entry Page (/entries/{entry.id}/) →
          </button>
        </div>
      </div>

      {/* Inline Tabbed Dossier Panel */}
      {expanded && (
        <div class="border-t border-border bg-surface/80 p-5 space-y-4">
          <div class="flex flex-wrap items-center gap-1 border-b border-border pb-2">
            {(
              [
                ['specs', 'Specs & Caveats'],
                ['access', 'Access & Contact'],
                ['papers', `Papers & Abstract (${entry.citations.length})`],
                ['related', `Related (${relCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                class={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  tab === key
                    ? 'bg-panel border border-border-strong text-accent font-semibold shadow-2xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'specs' && (
            <div class="space-y-4">
              <TechSpecTables entry={entry} />
              <CaveatsAndNotes entry={entry} />
            </div>
          )}

          {tab === 'access' && (
            <div class="grid gap-4 md:grid-cols-2">
              <DistributionsCard entry={entry} />
              <div class="space-y-4">
                <ContactBlock entry={entry} localPreview={localPreview} />
                <IssueActionLinks entry={entry} />
              </div>
            </div>
          )}

          {tab === 'papers' && <CitationSection entry={entry} onCopyText={onCopyText} />}

          {tab === 'related' &&
            (relCount > 0 ? (
              <RelatedEntriesCard entry={entry} onSelectEntry={onSelectEntry} />
            ) : (
              <p class="text-xs text-ink-muted">
                No linked companion entries recorded for this Catalogue Entry yet.
              </p>
            ))}
        </div>
      )}
    </article>
  );
}

export function VariantC(props: SharedVariantProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(['crmbm-qmt-ihmt']);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const selectedEntry = props.selectedEntryId ? ENTRIES_BY_ID[props.selectedEntryId] : null;
  const activeCount = countActiveFilters(props.searchState.filters);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div class="min-h-screen bg-[#fafaf8]">
      {/* Editorial Top Nav */}
      <header class="border-b border-border bg-panel">
        <div class="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => {
              props.onSelectEntry(null);
              props.onNavigateView('catalogue');
            }}
            class="font-serif text-base font-bold text-ink cursor-pointer"
          >
            Bruker ParaVision MRI Catalogue
          </button>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('catalogue');
              }}
              class={`cursor-pointer ${
                props.activeView === 'catalogue' && !selectedEntry
                  ? 'font-semibold text-accent underline underline-offset-4'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Index
            </button>
            <button
              type="button"
              onClick={() => {
                props.onSelectEntry(null);
                props.onNavigateView('groups');
              }}
              class={`cursor-pointer ${
                props.activeView === 'groups'
                  ? 'font-semibold text-accent underline underline-offset-4'
                  : 'text-ink-muted hover:text-ink'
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
              class={`cursor-pointer ${
                props.activeView === 'about'
                  ? 'font-semibold text-accent underline underline-offset-4'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Policy &amp; About
            </button>
            <a
              href={buildIssueUrl('submit')}
              target="_blank"
              rel="noreferrer"
              class="rounded-full border border-accent px-3 py-1 font-semibold text-accent hover:bg-accent hover:text-white transition"
            >
              Submit Entry ↗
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
        <main class="mx-auto max-w-5xl px-4 py-8 space-y-6">
          {/* Editorial Hero & Centered Search */}
          <section class="text-center space-y-4 pb-2">
            <h1 class="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Preclinical Bruker ParaVision MRI Resources
            </h1>
            <p class="mx-auto max-w-2xl text-sm text-ink-muted">
              Search Pulse Sequences, Reconstruction &amp; Analysis Toolboxes, Protocols,
              Frameworks, and Test Datasets with verified literature links, ParaVision support, and
              author-approved contact paths.
            </p>

            <div class="mx-auto max-w-2xl">
              <input
                type="search"
                value={props.searchState.q}
                onInput={(e) => props.onSearchChange((e.target as HTMLInputElement).value)}
                placeholder="Search by contrast, sequence, acronym (T2*, B1+, CEST, 2H, PV360), or author..."
                class="w-full rounded-full border border-border-strong bg-panel px-5 py-3 text-sm text-ink shadow-sm placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {/* One-Click Researcher Preset Lenses */}
            <div class="flex flex-wrap items-center justify-center gap-2 text-xs">
              <span class="text-ink-faint">Quick lenses:</span>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ pv: ['pv360'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                Ready on PV360
              </button>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ access: ['open_download'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                Open Download
              </button>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ nucleus: ['2H', '19F', '31P'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                X-Nuclei (2H / 19F / 31P)
              </button>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ modality: ['cest', 'mt_ihmt'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                CEST &amp; MT
              </button>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ category: ['toolbox'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                Toolboxes
              </button>
              <button
                type="button"
                onClick={() => props.onApplyPreset({ category: ['framework_template'] })}
                class="rounded-full border border-border-strong bg-panel px-3 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
              >
                Pulseq &amp; Frameworks
              </button>
            </div>
          </section>

          {/* Compact Inline Filter Controls + Expandable All-Filters Tray */}
          <section class="rounded-xl border border-border bg-panel p-3.5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                {props.facetCounts.category.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => props.onToggleFacet('category', cat.value)}
                    class={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      cat.selected
                        ? 'bg-accent text-white'
                        : 'bg-subtle text-ink-muted hover:text-ink'
                    }`}
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </div>

              <div class="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen((v) => !v)}
                  class={`rounded-md border px-3 py-1 font-semibold cursor-pointer ${
                    filterDrawerOpen || activeCount > 0
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-border-strong bg-surface text-ink'
                  }`}
                >
                  {filterDrawerOpen ? '▴ Hide All Filters' : '▾ All Filters (10 facets)'}
                  {activeCount > 0 ? ` · ${activeCount}` : ''}
                </button>

                <select
                  value={props.searchState.sort}
                  onChange={(e) =>
                    props.onSortChange((e.target as HTMLSelectElement).value as SortMode)
                  }
                  class="rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                >
                  <option value="relevance">Relevance</option>
                  <option value="title">Title A–Z</option>
                  <option value="year_desc">Newest Paper</option>
                  <option value="verified_desc">Recently Verified</option>
                </select>

                <button
                  type="button"
                  onClick={props.onDownloadFilteredBib}
                  class="rounded-md border border-border-strong bg-panel px-2.5 py-1 font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
                >
                  Export .bib ({props.filteredEntries.length})
                </button>
              </div>
            </div>

            {filterDrawerOpen && (
              <div class="border-t border-border pt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[...PRIMARY_FACETS.filter((f) => f !== 'category'), ...SECONDARY_FACETS].map(
                  (facet) => (
                    <div key={facet} class="space-y-1.5">
                      <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        {FACET_TITLES[facet]}
                      </div>
                      <div class="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {props.facetCounts[facet].map((opt) => (
                          <label
                            key={opt.value}
                            class="flex items-center justify-between gap-2 text-xs cursor-pointer hover:text-accent"
                          >
                            <span class="flex items-center gap-1.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={opt.selected}
                                onChange={() => props.onToggleFacet(facet, opt.value)}
                                class="accent-accent"
                              />
                              <span class="truncate">{opt.label}</span>
                            </span>
                            <span class="font-mono text-[10px] text-ink-faint">{opt.count}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {activeCount > 0 && (
              <div class="flex flex-wrap items-center gap-1.5 border-t border-border pt-2.5">
                {ALL_FACETS.flatMap((facet) =>
                  props.searchState.filters[facet].map((val) => (
                    <button
                      key={`${facet}:${val}`}
                      type="button"
                      onClick={() => props.onToggleFacet(facet, val)}
                      class="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent cursor-pointer"
                    >
                      {FACET_TITLES[facet]}:{' '}
                      {facet === 'group'
                        ? (GROUPS_BY_ID[val]?.short_name ?? val)
                        : (VOCAB_LABELS[val] ?? val)}{' '}
                      ×
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={props.onClearAll}
                  class="ml-auto text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </section>

          {/* Stream Status Line */}
          <div class="flex items-center justify-between text-xs text-ink-muted">
            <span>
              <strong class="text-ink">{props.filteredEntries.length}</strong> of{' '}
              {props.entries.length} Catalogue Entries
            </span>
            <span>
              Tip: Expand multiple dossiers inline to compare specs, caveats, and abstracts
            </span>
          </div>

          {/* Single-Column Academic Dossier Stream */}
          <section class="space-y-4">
            {props.filteredEntries.length === 0 ? (
              <div class="rounded-xl border border-dashed border-border-strong bg-panel p-10 text-center space-y-3">
                <p class="text-sm text-ink">No matching Catalogue Entries.</p>
                <button
                  type="button"
                  onClick={props.onClearAll}
                  class="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              props.filteredEntries.map((entry) => (
                <ExpandableDossierRow
                  key={entry.id}
                  entry={entry}
                  localPreview={props.localPreview}
                  expanded={expandedIds.includes(entry.id)}
                  onToggleExpand={() => toggleExpand(entry.id)}
                  onOpenFullPage={() => props.onSelectEntry(entry.id)}
                  onSelectEntry={(id) => {
                    if (!expandedIds.includes(id)) {
                      setExpandedIds((prev) => [...prev, id]);
                    }
                    props.onSelectEntry(id);
                  }}
                  onFilterGroup={(gid) => {
                    props.onClearAll();
                    props.onToggleFacet('group', gid);
                  }}
                  onCopyText={props.onCopyText}
                />
              ))
            )}
          </section>
        </main>
      )}
    </div>
  );
}
