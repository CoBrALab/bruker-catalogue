/**
 * THROWAWAY UI PROTOTYPE — Domain detail sections shared by entry detail views,
 * Research Groups page, and About page (not layout containers).
 */
import { useState } from 'preact/hooks';
import {
  CONTACTS_BY_ID,
  ENTRIES_BY_ID,
  GROUPS_BY_ID,
  RESEARCH_GROUPS,
  SAMPLE_ENTRIES,
  VOCAB_LABELS,
} from '../data/sampleCatalogue';
import { buildIssueUrl } from '../lib/searchEngine';
import type { CatalogueEntry, CitationItem } from '../types';
import { AccessBadge, CategoryBadge, ConsentBadge, PvBadge } from './Badges';

export function ContactBlock({
  entry,
  localPreview,
}: {
  entry: CatalogueEntry;
  localPreview: boolean;
}) {
  const contacts = entry.contact_ids
    .map((cid) => CONTACTS_BY_ID[cid])
    .filter(Boolean);
  const groups = entry.research_group_ids
    .map((gid) => GROUPS_BY_ID[gid])
    .filter(Boolean);

  return (
    <div class="rounded-lg border border-border bg-panel p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Contact &amp; Access Channel
        </h3>
        {localPreview && (
          <span class="text-[10px] font-mono uppercase text-rose-700 font-semibold">
            Local view
          </span>
        )}
      </div>

      {contacts.length === 0 ? (
        <p class="text-sm text-ink-muted">
          Use the public repository, forum thread, or corresponding author listed on the linked
          publication to request support or sequence access.
        </p>
      ) : (
        <ul class="space-y-3">
          {contacts.map((contact) => {
            const showApprovedPublicEmail =
              contact.contact_consent === 'approved' && Boolean(contact.email);
            return (
              <li
                key={contact.contact_id}
                class="rounded-md border border-border bg-surface p-3 text-sm space-y-1.5"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="font-semibold text-ink">{contact.name}</span>
                    {contact.role && (
                      <span class="text-xs text-ink-muted"> · {contact.role}</span>
                    )}
                  </div>
                  {localPreview && <ConsentBadge consent={contact.contact_consent} />}
                </div>
                {contact.affiliation && (
                  <p class="text-xs text-ink-muted">{contact.affiliation}</p>
                )}

                {showApprovedPublicEmail ? (
                  <div class="pt-1">
                    <a
                      href={`mailto:${contact.email}`}
                      class="inline-flex items-center gap-1.5 font-mono text-xs text-accent underline decoration-accent/40 hover:decoration-accent"
                    >
                      {contact.email}
                    </a>
                    <span class="ml-2 text-[11px] text-ink-faint">
                      (published with author permission)
                    </span>
                  </div>
                ) : (
                  <p class="text-xs text-ink-muted pt-0.5">
                    Contact via the linked lab webpage, public repository, or the corresponding
                    author details on the cited publication.
                  </p>
                )}

                {localPreview && !showApprovedPublicEmail && contact.local_preview_demo_email && (
                  <div class="mt-1.5 rounded border border-dashed border-rose-300 bg-rose-50 px-2 py-1 text-xs text-rose-900">
                    <span class="font-semibold">Local-only email:</span>{' '}
                    <code class="font-mono">{contact.local_preview_demo_email}</code>
                  </div>
                )}

                {contact.public_urls && contact.public_urls.length > 0 && (
                  <div class="flex flex-wrap gap-2 pt-1">
                    {contact.public_urls.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        class="text-xs text-accent hover:underline break-all"
                      >
                        {url.replace(/^https?:\/\//, '')} ↗
                      </a>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {groups.length > 0 && (
        <div class="border-t border-border pt-2.5 text-xs text-ink-muted">
          <span class="font-medium text-ink">Research Group:</span>{' '}
          {groups.map((g) => `${g.name} (${g.institution})`).join('; ')}
        </div>
      )}
    </div>
  );
}

function SingleCitationCard({
  cite,
  onCopyText,
}: {
  cite: CitationItem;
  onCopyText: (text: string, label: string) => void;
}) {
  const [abstractOpen, setAbstractOpen] = useState(false);

  return (
    <div class="rounded-lg border border-border bg-panel p-4 space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="rounded bg-subtle px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          {cite.role.replace(/_/g, ' ')}
        </span>
        <span
          class={`rounded px-2 py-0.5 text-[11px] font-medium ${
            cite.cc_by_abstract
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          {cite.published_license_label}
        </span>
      </div>

      <p class="text-sm leading-relaxed text-ink">{cite.apa_text}</p>

      <div class="flex flex-wrap items-center gap-2 pt-1">
        {cite.doi && (
          <a
            href={`https://doi.org/${cite.doi}`}
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center rounded border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent"
          >
            DOI ↗
          </a>
        )}
        {cite.pmid && (
          <a
            href={`https://pubmed.ncbi.nlm.nih.gov/${cite.pmid}/`}
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center rounded border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent"
          >
            Read abstract on PubMed ↗
          </a>
        )}
        {cite.pmcid && (
          <a
            href={`https://pmc.ncbi.nlm.nih.gov/articles/${cite.pmcid}/`}
            target="_blank"
            rel="noreferrer"
            class="inline-flex items-center rounded border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent"
          >
            PMC ↗
          </a>
        )}
        <button
          type="button"
          onClick={() => onCopyText(cite.apa_text, 'APA citation')}
          class="inline-flex items-center rounded border border-border bg-panel px-2.5 py-1 text-xs font-medium text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
        >
          Copy Citation
        </button>
        <button
          type="button"
          onClick={() => onCopyText(cite.bibtex, `BibTeX (${cite.bibkey})`)}
          class="inline-flex items-center rounded border border-border bg-panel px-2.5 py-1 text-xs font-medium text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
        >
          Copy BibTeX
        </button>
      </div>

      {cite.cc_by_abstract ? (
        <div class="pt-1 border-t border-border">
          <button
            type="button"
            onClick={() => setAbstractOpen((v) => !v)}
            class="text-xs font-semibold text-accent hover:underline cursor-pointer"
          >
            {abstractOpen
              ? '▾ Hide verbatim abstract (CC-BY 4.0)'
              : '▸ Show verbatim abstract (CC-BY 4.0)'}
          </button>
          {abstractOpen && (
            <div class="mt-2 rounded-md bg-surface border border-border p-3 space-y-2 text-xs leading-relaxed text-ink-muted">
              <p>{cite.cc_by_abstract.text}</p>
              <p class="text-[11px] text-ink-faint border-t border-border pt-2">
                {cite.cc_by_abstract.attribution_text}{' '}
                <a
                  href={cite.cc_by_abstract.license_uri}
                  target="_blank"
                  rel="noreferrer"
                  class="text-accent underline"
                >
                  {cite.cc_by_abstract.license_name}
                </a>
                {cite.cc_by_abstract.nlm_courtesy_required &&
                  ' · Courtesy of the U.S. National Library of Medicine.'}
              </p>
            </div>
          )}
        </div>
      ) : (
        cite.gate_note && (
          <p class="text-[11px] text-ink-faint border-t border-border pt-2">{cite.gate_note}</p>
        )
      )}
    </div>
  );
}

export function CitationSection({
  entry,
  onCopyText,
}: {
  entry: CatalogueEntry;
  onCopyText: (text: string, label: string) => void;
}) {
  if (entry.citations.length === 0) {
    return (
      <div class="rounded-lg border border-dashed border-border-strong bg-surface p-4 text-xs text-ink-muted">
        No peer-reviewed paper is linked to this Catalogue Entry yet. Cite the linked upstream
        Distribution or suggest a publication via GitHub Issues.
      </div>
    );
  }
  return (
    <div class="space-y-3">
      {entry.citations.map((cite) => (
        <SingleCitationCard key={cite.bibkey} cite={cite} onCopyText={onCopyText} />
      ))}
    </div>
  );
}

export function TechSpecTables({ entry }: { entry: CatalogueEntry }) {
  return (
    <div class="space-y-4">
      {entry.field_strength.calibration_warning && (
        <div
          role="note"
          class="rounded-lg border border-amber-border/60 bg-amber-bg p-3.5 text-xs text-amber-ink space-y-1"
        >
          <p class="font-semibold uppercase tracking-wide text-[11px]">
            ⚠ Field-Strength Calibration Warning
          </p>
          <p class="leading-relaxed">{entry.field_strength.calibration_warning}</p>
        </div>
      )}

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-lg border border-border bg-panel p-3.5">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
            ParaVision Support
          </h4>
          <table class="w-full text-xs">
            <thead>
              <tr class="border-b border-border text-left text-ink-faint">
                <th class="pb-1.5 font-medium">Gen</th>
                <th class="pb-1.5 font-medium">Versions</th>
                <th class="pb-1.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border/70">
              {entry.paravision_support.map((pv, i) => (
                <tr key={i}>
                  <td class="py-1.5 pr-2">
                    <PvBadge generation={pv.generation} status={pv.status} />
                  </td>
                  <td class="py-1.5 pr-2 font-mono text-[11px] text-ink">
                    {pv.versions ?? '—'}
                  </td>
                  <td class="py-1.5 text-ink-muted">{pv.status.replace(/_/g, ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div class="rounded-lg border border-border bg-panel p-3.5 space-y-2 text-xs">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Magnetic Field, Nuclei &amp; Licensing
          </h4>
          <dl class="space-y-1.5">
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Field Strength</dt>
              <dd class="font-mono font-medium text-ink text-right">
                {entry.field_strength.buckets.join(', ')} ({entry.field_strength.status})
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Nuclei</dt>
              <dd class="font-mono text-ink text-right">
                {entry.nuclei.map((n) => VOCAB_LABELS[n] ?? n).join(', ')}
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Readout</dt>
              <dd class="text-ink text-right">
                {entry.readouts.map((r) => VOCAB_LABELS[r] ?? r).join(', ') || '—'}
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Code License</dt>
              <dd class="font-mono text-ink text-right">{entry.licensing.code_license}</dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Sequence Terms</dt>
              <dd class="text-ink text-right">
                {entry.licensing.sequence_terms.replace(/_/g, ' ')}
              </dd>
            </div>
            <div class="flex justify-between gap-2">
              <dt class="text-ink-faint">Last Verified</dt>
              <dd class="font-mono text-ink text-right">{entry.last_verified}</dd>
            </div>
          </dl>
          {entry.field_strength.hardware_notes && (
            <p class="pt-1 border-t border-border text-[11px] text-ink-muted">
              {entry.field_strength.hardware_notes}
            </p>
          )}
        </div>
      </div>

      {entry.included_methods && entry.included_methods.length > 0 && (
        <div class="rounded-lg border border-border bg-panel p-3.5 space-y-1.5">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Included Methods
          </h4>
          <div class="flex flex-wrap gap-1.5">
            {entry.included_methods.map((m) => (
              <span
                key={m}
                class="rounded bg-subtle border border-border px-2 py-0.5 font-mono text-xs text-ink"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CaveatsAndNotes({ entry }: { entry: CatalogueEntry }) {
  const hasAnything =
    entry.usage_notes ||
    entry.install_notes ||
    (entry.strengths && entry.strengths.length > 0) ||
    (entry.limitations && entry.limitations.length > 0) ||
    (entry.known_upstream_caveats && entry.known_upstream_caveats.length > 0);

  if (!hasAnything) return null;

  return (
    <div class="space-y-3">
      {entry.known_upstream_caveats && entry.known_upstream_caveats.length > 0 && (
        <div class="rounded-lg border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-950 space-y-1.5">
          <h4 class="font-semibold uppercase tracking-wide text-[11px] text-rose-900">
            Known Upstream Caveats
          </h4>
          <ul class="list-disc pl-4 space-y-1">
            {entry.known_upstream_caveats.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {entry.usage_notes && (
        <div class="rounded-lg border border-border bg-panel p-3.5 text-sm text-ink space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">Usage Notes</h4>
          <p class="leading-relaxed text-ink-muted">{entry.usage_notes}</p>
        </div>
      )}

      {entry.install_notes && (
        <div class="rounded-lg border border-border bg-panel p-3.5 text-sm text-ink space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Installation Notes
          </h4>
          <p class="leading-relaxed text-ink-muted">{entry.install_notes}</p>
        </div>
      )}

      {((entry.strengths && entry.strengths.length > 0) ||
        (entry.limitations && entry.limitations.length > 0)) && (
        <div class="grid gap-3 sm:grid-cols-2">
          {entry.strengths && entry.strengths.length > 0 && (
            <div class="rounded-lg border border-border bg-panel p-3.5 text-xs space-y-1.5">
              <h4 class="font-semibold uppercase tracking-wider text-emerald-800">Strengths</h4>
              <ul class="list-disc pl-4 space-y-1 text-ink-muted">
                {entry.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {entry.limitations && entry.limitations.length > 0 && (
            <div class="rounded-lg border border-border bg-panel p-3.5 text-xs space-y-1.5">
              <h4 class="font-semibold uppercase tracking-wider text-slate-700">Limitations</h4>
              <ul class="list-disc pl-4 space-y-1 text-ink-muted">
                {entry.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function DistributionsCard({ entry }: { entry: CatalogueEntry }) {
  return (
    <div class="rounded-lg border border-border bg-panel p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Access &amp; Public Distributions
        </h3>
        <AccessBadge
          mode={entry.access.mode}
          requiresPciAccount={entry.access.requires_pci_account}
        />
      </div>

      <p class="text-sm text-ink-muted leading-relaxed">{entry.access.instructions}</p>

      {entry.access.requires_eula && (
        <p class="rounded bg-amber-bg border border-amber-border/50 px-2.5 py-1.5 text-xs text-amber-ink">
          Requires institutional or academic user agreement before repository access is granted.
        </p>
      )}

      <ul class="space-y-2">
        {entry.distributions.map((dist, idx) => (
          <li key={idx} class="rounded-md border border-border bg-surface p-2.5 text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold text-ink">{dist.role}</span>
              {dist.reachability === 'login_gated' && (
                <span class="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-900">
                  Login-gated
                </span>
              )}
            </div>
            <a
              href={dist.url}
              target="_blank"
              rel="noreferrer"
              class="block font-mono text-[11px] text-accent hover:underline break-all"
            >
              {dist.url} ↗
            </a>
            {dist.notes && <p class="text-ink-faint">{dist.notes}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RelatedEntriesCard({
  entry,
  onSelectEntry,
}: {
  entry: CatalogueEntry;
  onSelectEntry: (id: string) => void;
}) {
  if (!entry.relations || entry.relations.length === 0) return null;
  return (
    <div class="rounded-lg border border-border bg-panel p-4 space-y-2.5">
      <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
        Related Entries &amp; Companion Toolboxes
      </h3>
      <ul class="space-y-2">
        {entry.relations.map((rel, idx) => {
          const target = ENTRIES_BY_ID[rel.target_id];
          if (!target) return null;
          return (
            <li key={idx} class="rounded-md border border-border bg-surface p-2.5 text-xs space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  {rel.type.replace(/_/g, ' ')}
                </span>
                <CategoryBadge category={target.category} compact />
              </div>
              <button
                type="button"
                onClick={() => onSelectEntry(target.id)}
                class="block text-left font-semibold text-accent hover:underline cursor-pointer"
              >
                {target.title} →
              </button>
              {rel.note && <p class="text-ink-muted">{rel.note}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function IssueActionLinks({ entry }: { entry: CatalogueEntry }) {
  return (
    <div class="rounded-lg border border-border bg-subtle/60 p-3.5 space-y-2 text-xs">
      <h3 class="font-semibold uppercase tracking-wider text-[11px] text-ink-muted">
        Community Maintenance (GitHub Issues)
      </h3>
      <div class="flex flex-wrap gap-2">
        <a
          href={buildIssueUrl('edit', entry)}
          target="_blank"
          rel="noreferrer"
          class="inline-flex items-center rounded border border-border-strong bg-panel px-2.5 py-1.5 font-medium text-ink hover:border-accent hover:text-accent"
        >
          Suggest an edit ↗
        </a>
        <a
          href={buildIssueUrl('takedown', entry)}
          target="_blank"
          rel="noreferrer"
          class="inline-flex items-center rounded border border-rose-300 bg-panel px-2.5 py-1.5 font-medium text-rose-800 hover:bg-rose-50"
        >
          Request opt-out / removal ↗
        </a>
      </div>
      <p class="text-[11px] text-ink-faint">
        Authors can request contact email opt-in, corrections, or entry removal within 7 days.
      </p>
    </div>
  );
}

export function FullEntryDetailPage({
  entry,
  localPreview,
  onBack,
  onSelectEntry,
  onFilterGroup,
  onCopyText,
}: {
  entry: CatalogueEntry;
  localPreview: boolean;
  onBack: () => void;
  onSelectEntry: (id: string) => void;
  onFilterGroup: (groupId: string) => void;
  onCopyText: (text: string, label: string) => void;
}) {
  const groups = entry.research_group_ids.map((id) => GROUPS_BY_ID[id]).filter(Boolean);
  const combinedBib = entry.citations.map((c) => c.bibtex).join('\n\n');

  return (
    <article class="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <button
          type="button"
          onClick={onBack}
          class="inline-flex items-center gap-1.5 rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
        >
          ← Back to Catalogue
        </button>
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-mono text-xs text-ink-faint">/entries/{entry.id}/</span>
          {combinedBib && (
            <button
              type="button"
              onClick={() => onCopyText(combinedBib, `${entry.id}.bib`)}
              class="rounded-md border border-border-strong bg-panel px-2.5 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
            >
              Copy Entry .bib
            </button>
          )}
        </div>
      </div>

      <header class="space-y-3">
        <div class="flex flex-wrap items-center gap-2">
          <CategoryBadge category={entry.category} />
          <AccessBadge
            mode={entry.access.mode}
            requiresPciAccount={entry.access.requires_pci_account}
          />
          {entry.short_name && (
            <span class="rounded bg-subtle px-2 py-0.5 font-mono text-xs text-ink-muted">
              {entry.short_name}
            </span>
          )}
        </div>
        <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-ink">{entry.title}</h1>
        <div class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onFilterGroup(g.id)}
              class="inline-flex items-center gap-1 rounded-full bg-accent-soft/60 px-2.5 py-0.5 text-xs font-medium text-accent hover:bg-accent-soft cursor-pointer"
            >
              {g.short_name ?? g.name} · {g.institution}
            </button>
          ))}
        </div>
      </header>

      <div class="grid gap-6 lg:grid-cols-12">
        <div class="lg:col-span-8 space-y-6">
          <section class="rounded-lg border border-border bg-panel p-5 space-y-3">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Technical Summary
            </h2>
            <p class="text-sm sm:text-base leading-relaxed text-ink">{entry.summary}</p>
            <div class="flex flex-wrap gap-1.5 pt-1">
              {entry.modalities.map((m) => (
                <span
                  key={m}
                  class="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-medium text-ink"
                >
                  {VOCAB_LABELS[m] ?? m}
                </span>
              ))}
              {entry.species_anatomy.map((a) => (
                <span
                  key={a}
                  class="rounded-full border border-border px-2.5 py-0.5 text-xs text-ink-muted"
                >
                  {VOCAB_LABELS[a] ?? a}
                </span>
              ))}
              {entry.tags.map((t) => (
                <span
                  key={t}
                  class="rounded-full border border-dashed border-border-strong px-2 py-0.5 font-mono text-[11px] text-ink-faint"
                >
                  #{t}
                </span>
              ))}
            </div>
          </section>

          <TechSpecTables entry={entry} />
          <CaveatsAndNotes entry={entry} />

          <section class="space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Publications &amp; Abstracts ({entry.citations.length})
              </h2>
              <span class="text-[11px] text-ink-faint">
                Formatted in Imaging Neuroscience / APA style
              </span>
            </div>
            <CitationSection entry={entry} onCopyText={onCopyText} />
          </section>
        </div>

        <aside class="lg:col-span-4 space-y-4">
          <DistributionsCard entry={entry} />
          <ContactBlock entry={entry} localPreview={localPreview} />
          <RelatedEntriesCard entry={entry} onSelectEntry={onSelectEntry} />
          <IssueActionLinks entry={entry} />
        </aside>
      </div>
    </article>
  );
}

export function ResearchGroupsDirectory({
  onFilterByGroup,
  onBack,
}: {
  onFilterByGroup: (groupId: string) => void;
  onBack: () => void;
}) {
  return (
    <section class="mx-auto max-w-6xl px-4 py-6 space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-ink">Research Groups</h1>
          <p class="text-sm text-ink-muted">
            Laboratories, consortia, and community portals contributing Bruker ParaVision resources
            (simulating <code class="font-mono text-xs">/groups/#&lt;group_id&gt;</code>).
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          class="rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
        >
          ← Back to Catalogue
        </button>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        {RESEARCH_GROUPS.map((group) => {
          const groupEntries = SAMPLE_ENTRIES.filter((e) =>
            e.research_group_ids.includes(group.id)
          );
          return (
            <div
              key={group.id}
              id={group.id}
              class="rounded-lg border border-border bg-panel p-4 space-y-2.5 flex flex-col justify-between"
            >
              <div class="space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <h2 class="font-semibold text-ink">{group.name}</h2>
                  <span class="shrink-0 rounded-full bg-subtle px-2 py-0.5 font-mono text-xs text-ink-muted">
                    {groupEntries.length} {groupEntries.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>
                <p class="text-xs text-ink-muted">
                  {group.institution} · {group.city ? `${group.city}, ` : ''}
                  {group.country}
                </p>
                <div class="flex flex-wrap gap-1.5 pt-1">
                  {groupEntries.map((e) => (
                    <span
                      key={e.id}
                      class="rounded bg-surface border border-border px-2 py-0.5 text-[11px] text-ink"
                    >
                      {e.short_name ?? e.title}
                    </span>
                  ))}
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs">
                <div class="flex gap-3">
                  {group.homepage_url && (
                    <a
                      href={group.homepage_url}
                      target="_blank"
                      rel="noreferrer"
                      class="text-accent hover:underline"
                    >
                      Lab page ↗
                    </a>
                  )}
                  {group.portal_url && (
                    <a
                      href={group.portal_url}
                      target="_blank"
                      rel="noreferrer"
                      class="text-accent hover:underline"
                    >
                      Code portal ↗
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onFilterByGroup(group.id)}
                  class="font-semibold text-accent hover:underline cursor-pointer"
                >
                  Filter Catalogue →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AboutCatalogueView({ onBack }: { onBack: () => void }) {
  return (
    <section class="mx-auto max-w-4xl px-4 py-6 space-y-5">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-ink">About the Bruker ParaVision MRI Catalogue</h1>
        <button
          type="button"
          onClick={onBack}
          class="rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent cursor-pointer"
        >
          ← Back to Catalogue
        </button>
      </div>
      <div class="rounded-lg border border-border bg-panel p-5 space-y-4 text-sm text-ink-muted leading-relaxed">
        <p>
          This public Catalogue indexes Bruker ParaVision MRI Pulse Sequences, Reconstruction &amp;
          Analysis Toolboxes, Protocols, Frameworks &amp; Templates, and Test Datasets. No Bruker
          proprietary binaries or unapproved personal email addresses are stored or published here.
        </p>
        <p>
          <strong class="text-ink">Abstract policy (ADR-0001):</strong> Every entry includes an
          original technical summary and direct DOI/PubMed links. Verbatim paper abstracts appear
          only for publications verified under CC-BY or CC0 licenses.
        </p>
        <p>
          <strong class="text-ink">Contact Consent &amp; Takedowns:</strong> Researcher email
          addresses appear only after explicit opt-in permission. Authors can submit additions,
          corrections, or removal requests via GitHub Issues.
        </p>
      </div>
    </section>
  );
}
