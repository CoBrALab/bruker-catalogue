/**
 * THROWAWAY UI PROTOTYPE — Shared semantic badges and Local Preview warning banner.
 */
import type { AccessMode, ContactConsent, EntryCategory, PvGeneration, PvStatus } from '../types';
import { VOCAB_LABELS } from '../data/sampleCatalogue';

const CATEGORY_STYLES: Record<EntryCategory, string> = {
  pulse_sequence: 'bg-sky-50 text-sky-900 border-sky-200',
  toolbox: 'bg-teal-50 text-teal-900 border-teal-200',
  protocol: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  framework_template: 'bg-violet-50 text-violet-900 border-violet-200',
  test_dataset: 'bg-amber-50 text-amber-900 border-amber-200',
};

export const CATEGORY_ACCENT_BORDER: Record<EntryCategory, string> = {
  pulse_sequence: 'border-l-sky-600',
  toolbox: 'border-l-teal-600',
  protocol: 'border-l-indigo-600',
  framework_template: 'border-l-violet-600',
  test_dataset: 'border-l-amber-500',
};

const ACCESS_STYLES: Record<AccessMode, string> = {
  open_download: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  open_with_agreement: 'bg-amber-50 text-amber-900 border-amber-200',
  request_access: 'bg-slate-100 text-slate-800 border-slate-300',
  login_gated_forum: 'bg-orange-50 text-orange-900 border-orange-200',
};

export function CategoryBadge({
  category,
  compact = false,
}: {
  category: EntryCategory;
  compact?: boolean;
}) {
  const shortLabel: Record<EntryCategory, string> = {
    pulse_sequence: 'Pulse Sequence',
    toolbox: 'Toolbox',
    protocol: 'Protocol',
    framework_template: 'Framework',
    test_dataset: 'Test Dataset',
  };
  return (
    <span
      class={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_STYLES[category]}`}
    >
      {compact ? shortLabel[category] : VOCAB_LABELS[category]}
    </span>
  );
}

export function AccessBadge({
  mode,
  requiresPciAccount,
}: {
  mode: AccessMode;
  requiresPciAccount?: boolean;
}) {
  const label =
    mode === 'login_gated_forum' && requiresPciAccount
      ? 'Requires Bruker PCI-Community account'
      : VOCAB_LABELS[mode];
  return (
    <span
      class={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${ACCESS_STYLES[mode]}`}
    >
      {mode === 'open_download' && <span class="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
      {mode === 'open_with_agreement' && <span class="h-1.5 w-1.5 rounded-full bg-amber-500" />}
      {mode === 'request_access' && <span class="h-1.5 w-1.5 rounded-full bg-slate-500" />}
      {mode === 'login_gated_forum' && <span class="h-1.5 w-1.5 rounded-full bg-orange-500" />}
      {label}
    </span>
  );
}

export function PvBadge({
  generation,
  status,
  versions,
}: {
  generation: PvGeneration;
  status?: PvStatus;
  versions?: string;
}) {
  const dot =
    status === 'tested'
      ? 'bg-emerald-500'
      : status === 'partial'
        ? 'bg-amber-500'
        : status === 'data_reader_only'
          ? 'bg-sky-500'
          : 'bg-slate-400';
  const label =
    generation === 'pv360'
      ? versions
        ? versions.replace(/\s*–\s*PV360\./, '–')
        : 'PV360'
      : (VOCAB_LABELS[generation] ?? generation);
  return (
    <span
      class="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-800 border border-slate-200"
      title={status ? `${VOCAB_LABELS[generation] ?? generation} (${status})` : undefined}
    >
      {status && <span class={`h-1.5 w-1.5 rounded-full ${dot}`} />}
      {label}
    </span>
  );
}

export function ConsentBadge({ consent }: { consent: ContactConsent }) {
  const styles: Record<ContactConsent, string> = {
    approved: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    pending: 'bg-amber-100 text-amber-900 border-amber-300',
    declined: 'bg-rose-100 text-rose-900 border-rose-300',
  };
  return (
    <span
      class={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${styles[consent]}`}
    >
      Consent: {consent}
    </span>
  );
}

export function LocalPreviewBanner() {
  return (
    <div
      role="alert"
      class="bg-rose-700 text-white border-b-2 border-rose-900 px-4 py-2 text-xs font-medium flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
    >
      <span class="rounded bg-white/20 px-1.5 py-0.5 font-mono font-bold tracking-wider uppercase">
        LOCAL PREVIEW ONLY
      </span>
      <span>
        Simulated maintainer build (<code class="font-mono">INCLUDE_LOCAL_CONTACTS=1</code>) —
        never deploy to GitHub Pages. Synthetic <code class="font-mono">@example.invalid</code>{' '}
        placeholders shown for consent review.
      </span>
    </div>
  );
}
