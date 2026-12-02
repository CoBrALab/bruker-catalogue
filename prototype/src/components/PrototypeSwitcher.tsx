/**
 * THROWAWAY UI PROTOTYPE — Floating Bottom Switcher Bar (prototype/UI.md).
 * Visually distinct high-contrast pill with ← / → variant cycling, keyboard navigation,
 * simulated Public vs Local Preview toggle, and live state readout (SKILL.md Rule 5).
 */
import { useEffect, useState } from 'preact/hooks';
import type { SearchState, VariantKey } from '../types';
import { countActiveFilters } from '../lib/searchEngine';

export const VARIANT_META: Array<{ key: VariantKey; name: string; summary: string }> = [
  {
    key: 'A',
    name: 'Sidebar + Cards',
    summary: 'Left disjunctive facet sidebar, readable cards, full dedicated entry page',
  },
  {
    key: 'B',
    name: 'Spec Matrix + Split Inspector',
    summary: 'Category tabs, popover facet dropdowns, dense spec table + live right drawer',
  },
  {
    key: 'C',
    name: 'Editorial + Expandable Dossiers',
    summary: 'Centered hero search, researcher preset lenses, bibliography-first inline dossiers',
  },
];

interface PrototypeSwitcherProps {
  current: VariantKey;
  onChange: (next: VariantKey) => void;
  localPreview: boolean;
  onToggleLocalPreview: () => void;
  searchState: SearchState;
  activeView: string;
  selectedEntryId: string | null;
  resultCount: number;
  totalCount: number;
}

export function PrototypeSwitcher({
  current,
  onChange,
  localPreview,
  onToggleLocalPreview,
  searchState,
  activeView,
  selectedEntryId,
  resultCount,
  totalCount,
}: PrototypeSwitcherProps) {
  const [showState, setShowState] = useState(false);

  // Gate on non-production mode per prototype/UI.md Rule 4.
  if (import.meta.env.MODE === 'production') return null;

  const idx = VARIANT_META.findIndex((v) => v.key === current);
  const meta = VARIANT_META[idx] ?? VARIANT_META[0];

  const cycle = (delta: number) => {
    const nextIdx = (idx + delta + VARIANT_META.length) % VARIANT_META.length;
    onChange(VARIANT_META[nextIdx].key);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cycle(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycle(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [idx]);

  const activeFilterCount = countActiveFilters(searchState.filters);

  return (
    <div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 max-w-[96vw]">
      {showState && (
        <div class="w-[min(42rem,94vw)] rounded-xl bg-slate-950/95 text-slate-100 border border-slate-700 shadow-2xl p-3 font-mono text-[11px] space-y-1.5 backdrop-blur">
          <div class="flex items-center justify-between text-slate-400">
            <span class="uppercase tracking-wider font-semibold text-sky-300">
              Prototype State Inspector
            </span>
            <span>
              URL: <code class="text-emerald-300">{window.location.search || '?variant=A'}</code>
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div>
              <span class="text-slate-400">variant:</span>{' '}
              <strong class="text-white">{current}</strong>
            </div>
            <div>
              <span class="text-slate-400">view:</span>{' '}
              <strong class="text-white">{activeView}</strong>
            </div>
            <div>
              <span class="text-slate-400">matches:</span>{' '}
              <strong class="text-emerald-300">
                {resultCount}/{totalCount}
              </strong>
            </div>
            <div>
              <span class="text-slate-400">buildMode:</span>{' '}
              <strong class={localPreview ? 'text-rose-300' : 'text-sky-300'}>
                {localPreview ? 'LOCAL_PREVIEW' : 'PUBLIC'}
              </strong>
            </div>
          </div>
          <div class="text-slate-300 truncate">
            <span class="text-slate-400">q:</span> "{searchState.q}" ·{' '}
            <span class="text-slate-400">sort:</span> {searchState.sort} ·{' '}
            <span class="text-slate-400">entry:</span> {selectedEntryId ?? 'none'} ·{' '}
            <span class="text-slate-400">activeFilters:</span> {activeFilterCount}
          </div>
          <p class="text-slate-400 italic">{meta.summary}</p>
        </div>
      )}

      <div
        role="region"
        aria-label="Prototype Variant Switcher"
        class="flex flex-nowrap items-center justify-center gap-1 rounded-full bg-slate-900/95 text-white px-2.5 py-1.5 shadow-2xl ring-1 ring-white/20 backdrop-blur whitespace-nowrap"
      >
        <span class="hidden md:inline-block rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
          Prototype
        </span>

        <button
          type="button"
          onClick={() => cycle(-1)}
          aria-label="Previous variant"
          title="Previous variant (←)"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold cursor-pointer"
        >
          ←
        </button>

        <div class="px-1.5 text-xs font-medium whitespace-nowrap">
          <span class="font-mono font-bold text-sky-300">{meta.key}</span>{' '}
          <span class="text-slate-100">({meta.name})</span>
        </div>

        <button
          type="button"
          onClick={() => cycle(1)}
          aria-label="Next variant"
          title="Next variant (→)"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold cursor-pointer"
        >
          →
        </button>

        <span class="mx-0.5 h-4 w-px bg-white/20 shrink-0" />

        <button
          type="button"
          onClick={onToggleLocalPreview}
          title="Simulate local maintainer build (INCLUDE_LOCAL_CONTACTS=1)"
          class={`shrink-0 rounded-full px-2 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
            localPreview
              ? 'bg-rose-600 text-white hover:bg-rose-500'
              : 'bg-white/10 text-slate-200 hover:bg-white/20'
          }`}
        >
          {localPreview ? 'Local: ON' : 'Public'}
        </button>

        <button
          type="button"
          onClick={() => setShowState((s) => !s)}
          class={`shrink-0 rounded-full px-2 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
            showState
              ? 'bg-sky-500 text-slate-950'
              : 'bg-white/10 text-slate-200 hover:bg-white/20'
          }`}
        >
          State ({resultCount}/{totalCount})
        </button>
      </div>
    </div>
  );
}
