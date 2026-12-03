import type { AccessMode, ContactConsent, EntryCategory, PvSupportRecord } from '../lib/types';
import { CATEGORY_LABELS, STATIC_LABELS, formatPvBadgeLabel } from '../lib/search';

const CATEGORY_STYLES: Record<EntryCategory, string> = {
  pulse_sequence: 'bg-sky-50 text-sky-900 border-sky-200',
  protocol: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  software: 'bg-teal-50 text-teal-900 border-teal-200',
  framework_template: 'bg-violet-50 text-violet-900 border-violet-200',
  reference_dataset: 'bg-amber-50 text-amber-900 border-amber-200',
  hardware_cad: 'bg-stone-100 text-stone-900 border-stone-300',
};

const COMPACT_CATEGORY_LABELS: Record<EntryCategory, string> = {
  pulse_sequence: 'Pulse Sequence',
  protocol: 'Protocol',
  software: 'Software',
  framework_template: 'Framework',
  reference_dataset: 'Reference Data',
  hardware_cad: 'Hardware & CAD',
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
  return (
    <span
      class={`inline-flex max-w-full items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_STYLES[category]}`}
    >
      {compact ? COMPACT_CATEGORY_LABELS[category] : CATEGORY_LABELS[category]}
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
  const label = requiresPciAccount
    ? 'Requires Bruker PCI-Community account'
    : (STATIC_LABELS[mode] ?? mode);
  const dot =
    mode === 'open_download'
      ? 'bg-emerald-600'
      : mode === 'open_with_agreement'
        ? 'bg-amber-500'
        : mode === 'login_gated_forum'
          ? 'bg-orange-500'
          : 'bg-slate-500';
  return (
    <span
      class={`inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${ACCESS_STYLES[mode]}`}
    >
      <span class={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      <span>{label}</span>
    </span>
  );
}

export function ModalityBadge({
  label,
  fullLabel,
  active = false,
  onClick,
}: {
  label: string;
  fullLabel: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const baseClasses =
    'inline-flex max-w-full items-center rounded border px-1.5 py-0.5 text-[11px] font-medium';
  if (onClick) {
    const interactiveClasses = active
      ? 'border-accent bg-accent text-white hover:bg-accent/90'
      : 'border-sky-200 bg-accent-soft text-accent hover:bg-sky-200/80 hover:border-accent/40';
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        title={
          active
            ? `${fullLabel} (active filter — click to remove)`
            : `${fullLabel} — click to filter by modality`
        }
        class={`relative z-10 cursor-pointer transition-colors ${baseClasses} ${interactiveClasses}`}
      >
        <span>{label}</span>
      </button>
    );
  }
  return (
    <span title={fullLabel} class={`${baseClasses} border-sky-200 bg-accent-soft text-accent`}>
      <span>{label}</span>
    </span>
  );
}

export function PvBadge({ pv }: { pv: PvSupportRecord }) {
  const dot =
    pv.status === 'tested'
      ? 'bg-emerald-500'
      : pv.status === 'partial'
        ? 'bg-amber-500'
        : pv.status === 'data_reader_only'
          ? 'bg-sky-500'
          : 'bg-slate-400';
  const label = formatPvBadgeLabel(pv);
  return (
    <span
      class="inline-flex max-w-full items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-800 border border-slate-200"
      title={`${STATIC_LABELS[pv.generation] ?? pv.generation} (${pv.status})`}
    >
      <span class={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      <span>{label}</span>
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
