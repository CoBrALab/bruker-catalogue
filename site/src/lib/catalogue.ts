import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import type { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import yaml from 'js-yaml';
import { assertLocalPreviewAllowed, isLocalPreviewEnv } from './buildMode.mjs';
import { formatApaCitation, parseBibtexMap, type ParsedBibEntry } from './citations';
import { STATIC_LABELS } from './search';
import type {
  CatalogueEntry,
  CataloguePayload,
  ContactConsent,
  FieldStrengthRecord,
  ResearchGroup,
  ResolvedCitation,
  ResolvedContact,
  VerbatimAbstractRecord,
  Vocabularies,
} from './types';

export { assertLocalPreviewAllowed };

interface RawContactRecord {
  contact_id: string;
  name: string;
  role?: string;
  affiliation?: string;
  research_group_ids?: string[];
  public_urls?: string[];
  contact_consent: ContactConsent;
  consent_date?: string;
  email?: string;
}

interface RawPubCacheRecord {
  doi?: string | null;
  pmid?: string | null;
  pmcid?: string | null;
  doi_url?: string | null;
  pubmed_url?: string | null;
  pmc_url?: string | null;
  oa_url?: string | null;
  mesh_terms?: string[];
  verbatim_abstract?: VerbatimAbstractRecord | null;
}

interface SchemaValidators {
  vocab: ValidateFunction;
  groups: ValidateFunction;
  contacts: ValidateFunction;
  entry: ValidateFunction;
}

interface LoadOptions {
  repoRoot?: string;
  localPreview?: boolean;
}

function normalizeDates(value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeDates);
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = normalizeDates(v);
    }
    return out;
  }
  return value;
}

function loadYamlFile(filePath: string): unknown {
  const raw = yaml.load(readFileSync(filePath, 'utf-8'));
  return normalizeDates(raw);
}

function createSchemaValidators(schemaDir: string): SchemaValidators {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);
  const compile = (name: string) =>
    ajv.compile(JSON.parse(readFileSync(path.join(schemaDir, name), 'utf-8')));
  return {
    vocab: compile('vocabularies.schema.json'),
    groups: compile('groups.schema.json'),
    contacts: compile('contacts.schema.json'),
    entry: compile('entry.schema.json'),
  };
}

function assertValid(label: string, validator: ValidateFunction, data: unknown): void {
  if (!validator(data)) {
    const details = (validator.errors ?? [])
      .map((e) => `${e.instancePath || '<root>'}: ${e.message}`)
      .join('; ');
    throw new Error(`Schema validation failed for ${label}: ${details}`);
  }
}

export function computeFieldBuckets(fs: {
  status: 'verified' | 'inferred' | 'universal' | 'unspecified';
  values_tesla?: number[];
  range_tesla?: { min: number; max: number };
}): string[] {
  if (fs.status === 'universal') return ['Universal'];
  if (fs.status === 'unspecified') return ['Unspecified'];

  const buckets = new Set<string>();
  const addTesla = (t: number) => {
    if (t <= 5.5) buckets.add('4.7T');
    else if (t <= 8.0) buckets.add('7T');
    else if (t <= 10.5) buckets.add('9.4T');
    else if (t <= 13.0) buckets.add('11.7T');
    else buckets.add('14T+');
  };

  for (const val of fs.values_tesla ?? []) {
    addTesla(val);
  }
  if (fs.range_tesla) {
    const anchors = [4.7, 7.0, 9.4, 11.7, 14.1];
    for (const anchor of anchors) {
      if (anchor >= fs.range_tesla.min - 0.5 && anchor <= fs.range_tesla.max + 0.5) {
        addTesla(anchor);
      }
    }
    addTesla(fs.range_tesla.min);
    addTesla(fs.range_tesla.max);
  }
  if (buckets.size === 0) return ['Unspecified'];
  const order = ['4.7T', '7T', '9.4T', '11.7T', '14T+'];
  return order.filter((b) => buckets.has(b));
}

function loadPrivateEmailOverlay(repoRoot: string, localPreview: boolean): Map<string, string> {
  const privateEmailById = new Map<string, string>();
  if (!localPreview) {
    return privateEmailById;
  }
  const privatePath = path.join(repoRoot, '.local', 'contacts.private.yaml');
  if (!existsSync(privatePath)) {
    return privateEmailById;
  }
  const privRaw = loadYamlFile(privatePath) as {
    contacts?: Array<{ contact_id?: string; email?: string }>;
  };
  for (const rec of privRaw.contacts ?? []) {
    if (rec.contact_id && rec.email) {
      privateEmailById.set(rec.contact_id, rec.email);
    }
  }
  return privateEmailById;
}

function buildVocabMaps(vocabRaw: Vocabularies): {
  vocab_labels: Record<string, string>;
  vocab_short_labels: Record<string, string>;
  vocab_aliases: Record<string, string[]>;
} {
  const vocab_labels: Record<string, string> = { ...STATIC_LABELS };
  const vocab_short_labels: Record<string, string> = {};
  const vocab_aliases: Record<string, string[]> = {};
  for (const list of [
    vocabRaw.modalities,
    vocabRaw.readouts,
    vocabRaw.species_anatomy,
    vocabRaw.tags,
  ]) {
    for (const term of list) {
      vocab_labels[term.slug] = term.label;
      if (term.short_label) {
        vocab_short_labels[term.slug] = term.short_label;
      }
      if (term.aliases && term.aliases.length > 0) {
        vocab_aliases[term.slug] = term.aliases;
      }
    }
  }
  return { vocab_labels, vocab_short_labels, vocab_aliases };
}

function resolveContacts(
  rawContacts: RawContactRecord[],
  privateEmailById: Map<string, string>,
  localPreview: boolean
): Record<string, ResolvedContact> {
  const contacts: Record<string, ResolvedContact> = {};
  for (const c of rawContacts) {
    let email: string | undefined;
    let localPreviewOnlyEmail = false;
    if (c.contact_consent === 'approved' && c.email) {
      email = c.email;
    } else if (localPreview && privateEmailById.has(c.contact_id)) {
      email = privateEmailById.get(c.contact_id);
      localPreviewOnlyEmail = true;
    }
    contacts[c.contact_id] = {
      contact_id: c.contact_id,
      name: c.name,
      role: c.role,
      affiliation: c.affiliation,
      research_group_ids: c.research_group_ids ?? [],
      public_urls: c.public_urls ?? [],
      contact_consent: c.contact_consent,
      consent_date: c.consent_date,
      ...(email ? { email } : {}),
      ...(localPreviewOnlyEmail ? { local_preview_only_email: true } : {}),
    };
  }
  return contacts;
}

function resolveEntryCitations(
  file: string,
  rawCitations: Array<{ bibkey: string; role: string }>,
  bibMap: Map<string, ParsedBibEntry>,
  pubCache: Record<string, RawPubCacheRecord>
): ResolvedCitation[] {
  return rawCitations.map((c) => {
    const parsed = bibMap.get(c.bibkey);
    if (!parsed) {
      throw new Error(`entries/${file}: citation bibkey '${c.bibkey}' missing from references.bib`);
    }
    const cached = pubCache[c.bibkey] ?? {};
    const doi = parsed.doi ?? cached.doi ?? undefined;
    const pmid = parsed.pmid ?? cached.pmid ?? undefined;
    const pmcid = cached.pmcid ?? undefined;
    return {
      bibkey: c.bibkey,
      role: c.role,
      title: parsed.title,
      authors_short: parsed.authorsShort,
      authors_all: parsed.authorsAll || parsed.authorsShort,
      year: parsed.year,
      journal: parsed.journal,
      apa: formatApaCitation(parsed.raw, parsed),
      bibtex: parsed.raw,
      doi,
      doi_url: doi ? `https://doi.org/${doi}` : cached.doi_url ?? undefined,
      pmid,
      pubmed_url: pmid ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/` : cached.pubmed_url ?? undefined,
      pmcid,
      pmc_url: pmcid ? `https://pmc.ncbi.nlm.nih.gov/articles/${pmcid}/` : cached.pmc_url ?? undefined,
      oa_url: cached.oa_url ?? undefined,
      mesh_terms: cached.mesh_terms ?? [],
      verbatim_abstract: cached.verbatim_abstract ?? null,
    };
  });
}

function buildCatalogueEntry(
  file: string,
  raw: Record<string, unknown>,
  bibMap: Map<string, ParsedBibEntry>,
  pubCache: Record<string, RawPubCacheRecord>
): CatalogueEntry {
  const stem = file.replace(/\.yaml$/, '');
  if (raw.id !== stem) {
    throw new Error(`entries/${file}: id '${String(raw.id)}' does not match filename stem '${stem}'`);
  }

  const rawFs = raw.field_strength as Omit<FieldStrengthRecord, 'buckets'>;
  const fieldStrength: FieldStrengthRecord = {
    ...rawFs,
    buckets: computeFieldBuckets(rawFs),
  };

  const rawCitations = (raw.citations as Array<{ bibkey: string; role: string }> | undefined) ?? [];
  const citations = resolveEntryCitations(file, rawCitations, bibMap, pubCache);

  return {
    id: raw.id as string,
    title: raw.title as string,
    short_name: raw.short_name as string | undefined,
    categories: raw.categories as CatalogueEntry['categories'],
    summary: raw.summary as string,
    research_group_ids: raw.research_group_ids as string[],
    included_methods: (raw.included_methods as string[] | undefined) ?? [],
    modalities: raw.modalities as string[],
    platforms: raw.platforms as CatalogueEntry['platforms'],
    nuclei: (raw.nuclei as CatalogueEntry['nuclei'] | undefined) ?? [],
    readouts: (raw.readouts as string[] | undefined) ?? [],
    species_anatomy: (raw.species_anatomy as string[] | undefined) ?? [],
    tags: (raw.tags as string[] | undefined) ?? [],
    paravision_support: raw.paravision_support as CatalogueEntry['paravision_support'],
    field_strength: fieldStrength,
    access: raw.access as CatalogueEntry['access'],
    licensing: raw.licensing as CatalogueEntry['licensing'],
    usage_notes: raw.usage_notes as string | undefined,
    strengths: (raw.strengths as string[] | undefined) ?? [],
    limitations: (raw.limitations as string[] | undefined) ?? [],
    install_notes: raw.install_notes as string | undefined,
    known_upstream_caveats: (raw.known_upstream_caveats as string[] | undefined) ?? [],
    distributions: (raw.distributions as CatalogueEntry['distributions'] | undefined) ?? [],
    contact_ids: (raw.contact_ids as string[] | undefined) ?? [],
    contact_visibility_overrides: raw.contact_visibility_overrides as
      | CatalogueEntry['contact_visibility_overrides']
      | undefined,
    family_id: raw.family_id as string | undefined,
    relations: (raw.relations as CatalogueEntry['relations'] | undefined) ?? [],
    citations,
    last_verified: raw.last_verified as string,
  };
}

let cachedPayload: { key: string; payload: CataloguePayload } | null = null;

export function loadCatalogue(options: LoadOptions = {}): CataloguePayload {
  const env = process.env;
  const localPreview = options.localPreview ?? isLocalPreviewEnv(env);
  if (options.localPreview === undefined) {
    assertLocalPreviewAllowed(env);
  }

  const repoRoot = path.resolve(options.repoRoot ?? path.resolve(process.cwd(), '..'));
  const cacheKey = `${repoRoot}::${localPreview}`;
  if (options.repoRoot === undefined && cachedPayload?.key === cacheKey) {
    return cachedPayload.payload;
  }

  const dataDir = path.join(repoRoot, 'data');
  const validators = createSchemaValidators(path.join(dataDir, 'schema'));

  const vocabRaw = loadYamlFile(path.join(dataDir, 'vocabularies.yaml')) as Vocabularies;
  assertValid('vocabularies.yaml', validators.vocab, vocabRaw);

  const groupsRaw = loadYamlFile(path.join(dataDir, 'groups.yaml')) as { groups: ResearchGroup[] };
  assertValid('groups.yaml', validators.groups, groupsRaw);

  const contactsRaw = loadYamlFile(path.join(dataDir, 'contacts.yaml')) as {
    contacts: RawContactRecord[];
  };
  assertValid('contacts.yaml', validators.contacts, contactsRaw);

  const privateEmailById = loadPrivateEmailOverlay(repoRoot, localPreview);
  const { vocab_labels, vocab_short_labels, vocab_aliases } = buildVocabMaps(vocabRaw);
  const groups = Object.fromEntries(groupsRaw.groups.map((g) => [g.id, g]));
  const contacts = resolveContacts(contactsRaw.contacts, privateEmailById, localPreview);

  const bibPath = path.join(dataDir, 'references.bib');
  const bibMap = existsSync(bibPath)
    ? parseBibtexMap(readFileSync(bibPath, 'utf-8'))
    : new Map<string, ParsedBibEntry>();

  const cachePath = path.join(dataDir, 'publications-cache.json');
  const pubCache: Record<string, RawPubCacheRecord> = existsSync(cachePath)
    ? (JSON.parse(readFileSync(cachePath, 'utf-8')).publications ?? {})
    : {};

  const entriesDir = path.join(dataDir, 'entries');
  const entryFiles = existsSync(entriesDir)
    ? readdirSync(entriesDir)
        .filter((f) => f.endsWith('.yaml'))
        .sort()
    : [];

  const entries: CatalogueEntry[] = entryFiles.map((file) => {
    const raw = loadYamlFile(path.join(entriesDir, file)) as Record<string, unknown>;
    assertValid(`entries/${file}`, validators.entry, raw);
    return buildCatalogueEntry(file, raw, bibMap, pubCache);
  });
  entries.sort((a, b) => a.title.localeCompare(b.title));

  const payload: CataloguePayload = {
    generated_at: new Date().toISOString().slice(0, 10),
    local_preview: localPreview,
    entries,
    groups,
    contacts,
    vocab_labels,
    vocab_short_labels,
    vocab_aliases,
  };

  if (options.repoRoot === undefined) {
    cachedPayload = { key: cacheKey, payload };
  }
  return payload;
}

export function resolveVisibleContactEmail(
  entry: CatalogueEntry,
  contact: ResolvedContact,
  localPreview: boolean
): { email?: string; suppressedByOverride: boolean; previewOnly: boolean } {
  const override = entry.contact_visibility_overrides?.[contact.contact_id];
  if (override?.hide_email) {
    return {
      email: localPreview ? contact.email : undefined,
      suppressedByOverride: true,
      previewOnly: Boolean(localPreview && contact.email),
    };
  }
  return {
    email: contact.email,
    suppressedByOverride: false,
    previewOnly: Boolean(contact.local_preview_only_email),
  };
}
