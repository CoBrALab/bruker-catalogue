import type { APIRoute } from 'astro';
import { loadCatalogue } from '../lib/catalogue';

export const GET: APIRoute = () => {
  const full = loadCatalogue();

  // Project to the exact client-side search, facet, card, and filtered-BibTeX fields.
  // Full detail metadata (distributions, APA citations, full abstracts/attributions,
  // install notes, relations, and group pages) is statically rendered into /entries/<id>/.
  const slimPayload = {
    generated_at: full.generated_at,
    local_preview: full.local_preview,
    vocab_labels: full.vocab_labels,
    vocab_short_labels: full.vocab_short_labels,
    vocab_aliases: full.vocab_aliases,
    groups: Object.fromEntries(
      Object.entries(full.groups).map(([id, g]) => [
        id,
        {
          id: g.id,
          name: g.name,
          ...(g.short_name ? { short_name: g.short_name } : {}),
          institution: g.institution,
          country: g.country,
        },
      ])
    ),
    contacts: full.local_preview
      ? Object.fromEntries(
          Object.entries(full.contacts).map(([id, c]) => [
            id,
            {
              contact_id: c.contact_id,
              name: c.name,
              contact_consent: c.contact_consent,
              research_group_ids: [],
              public_urls: [],
            },
          ])
        )
      : {},
    entries: full.entries.map((e) => ({
      id: e.id,
      title: e.title,
      ...(e.short_name ? { short_name: e.short_name } : {}),
      categories: e.categories,
      summary: e.summary,
      research_group_ids: e.research_group_ids,
      included_methods: e.included_methods,
      modalities: e.modalities,
      platforms: e.platforms,
      nuclei: e.nuclei,
      readouts: e.readouts,
      species_anatomy: e.species_anatomy,
      tags: e.tags,
      paravision_support: e.paravision_support.map((p) => ({
        generation: p.generation,
        status: p.status,
        ...(p.versions ? { versions: p.versions } : {}),
        ...(p.subversions ? { subversions: p.subversions } : {}),
      })),
      field_strength: {
        status: e.field_strength.status,
        ...(e.field_strength.values_tesla ? { values_tesla: e.field_strength.values_tesla } : {}),
        ...(e.field_strength.calibration_warning
          ? { calibration_warning: e.field_strength.calibration_warning }
          : {}),
        buckets: e.field_strength.buckets,
      },
      access: {
        mode: e.access.mode,
        instructions: '',
        ...(e.access.requires_pci_account ? { requires_pci_account: true } : {}),
      },
      licensing: {
        code_license: e.licensing.code_license,
        sequence_terms: e.licensing.sequence_terms,
      },
      ...(e.usage_notes ? { usage_notes: e.usage_notes } : {}),
      strengths: [],
      limitations: [],
      known_upstream_caveats: e.known_upstream_caveats,
      distributions: [],
      contact_ids: full.local_preview ? e.contact_ids : [],
      relations: [],
      citations: e.citations.map((c) => ({
        bibkey: c.bibkey,
        role: c.role,
        title: c.title,
        authors_short: c.authors_short,
        ...(c.authors_all ? { authors_all: c.authors_all } : {}),
        year: c.year,
        apa: '',
        bibtex: c.bibtex,
        mesh_terms: c.mesh_terms,
        verbatim_abstract: c.verbatim_abstract
          ? {
              text: c.verbatim_abstract.text,
              license_uri: c.verbatim_abstract.license_uri,
              source_api: '',
              attribution_text: '',
              nlm_courtesy_required: false,
            }
          : null,
      })),
      last_verified: e.last_verified,
    })),
  };

  return new Response(JSON.stringify(slimPayload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
