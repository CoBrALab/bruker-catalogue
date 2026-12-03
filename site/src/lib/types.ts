export type EntryCategory =
  | 'pulse_sequence'
  | 'protocol'
  | 'software'
  | 'framework_template'
  | 'reference_dataset'
  | 'hardware_cad';

export type PvGeneration =
  | 'pv5'
  | 'pv6'
  | 'pv7'
  | 'pv360'
  | 'hardware_independent'
  | 'unspecified';

export type PvStatus = 'tested' | 'partial' | 'experimental' | 'data_reader_only' | 'unknown';

export const PV360_CONCRETE_SUBVERSIONS = [
  'pv360.1',
  'pv360.2',
  'pv360.3.1',
  'pv360.3.2',
  'pv360.3.3',
  'pv360.3.4',
  'pv360.3.5',
  'pv360.3.6',
  'pv360.3.7',
] as const;

export type Pv360ConcreteSubversion = (typeof PV360_CONCRETE_SUBVERSIONS)[number];
export type Pv360Subversion = Pv360ConcreteSubversion | 'pv360.unspecified';

export type AccessMode =
  | 'open_download'
  | 'open_with_agreement'
  | 'request_access'
  | 'login_gated_forum';

export type ContactConsent = 'pending' | 'approved' | 'declined';

export type Platform =
  | 'bruker_paravision'
  | 'pulseq_hardware_independent'
  | 'siemens_reference'
  | 'varian_agilent';

export type Nucleus = '1H' | '2H' | '13C' | '15N' | '19F' | '23Na' | '31P' | '129Xe' | 'multi_nuclear';

export type RelationType =
  | 'supersedes'
  | 'pv_port_of'
  | 'variant_of'
  | 'alternative_to'
  | 'reconstructs'
  | 'processes'
  | 'designs_waveforms_for'
  | 'calibrates_for'
  | 'validates';

export type FacetKey =
  | 'category'
  | 'modality'
  | 'pv'
  | 'field'
  | 'access'
  | 'nucleus'
  | 'readout'
  | 'anatomy'
  | 'platform'
  | 'tag'
  | 'group';

export type SortMode = 'relevance' | 'title' | 'year_desc' | 'verified_desc';

export type FacetFilters = Record<FacetKey, string[]>;

export interface SearchState {
  q: string;
  sort: SortMode;
  filters: FacetFilters;
}

export interface FacetOptionCount {
  value: string;
  label: string;
  count: number;
  selected: boolean;
}

export interface PvSupportRecord {
  generation: PvGeneration;
  status: PvStatus;
  versions?: string[];
  subversions?: Pv360Subversion[];
  os_target?: string;
  notes?: string;
}

export interface FieldStrengthRecord {
  status: 'verified' | 'inferred' | 'universal' | 'unspecified';
  values_tesla?: number[];
  range_tesla?: { min: number; max: number };
  calibration_warning?: string;
  hardware_notes?: string;
  buckets: string[];
}

export interface AccessRecord {
  mode: AccessMode;
  instructions: string;
  request_channels?: string[];
  delivery_method?: string;
  requires_eula?: boolean;
  requires_pci_account?: boolean;
}

export interface LicensingRecord {
  code_license: string;
  sequence_terms: string;
  acknowledgement_text?: string;
  notes?: string;
}

export interface DistributionRecord {
  role: string;
  url: string;
  reachability: 'public' | 'network_restricted_403' | 'login_gated';
  status?: 'active' | 'archived' | 'unavailable';
  notes?: string;
}

export interface RelationRecord {
  target_id: string;
  type: RelationType;
  notes?: string;
}

export interface VerbatimAbstractRecord {
  text: string;
  license_uri: string;
  source_api: string;
  attribution_text: string;
  nlm_courtesy_required: boolean;
}

export interface ResolvedCitation {
  bibkey: string;
  role: string;
  title: string;
  authors_short: string;
  authors_all?: string;
  year: number;
  journal?: string;
  apa: string;
  bibtex: string;
  doi?: string;
  doi_url?: string;
  pmid?: string;
  pubmed_url?: string;
  pmcid?: string;
  pmc_url?: string;
  oa_url?: string;
  mesh_terms: string[];
  verbatim_abstract?: VerbatimAbstractRecord | null;
}

export interface ResolvedContact {
  contact_id: string;
  name: string;
  role?: string;
  affiliation?: string;
  research_group_ids: string[];
  public_urls: string[];
  contact_consent: ContactConsent;
  consent_date?: string;
  /** Published only when consent === 'approved' (and not overridden) OR in Local Preview Build. */
  email?: string;
  /** True only in Local Preview Build when displaying an unapproved local email. */
  local_preview_only_email?: boolean;
}

export interface ResearchGroup {
  id: string;
  name: string;
  short_name?: string;
  institution: string;
  city?: string;
  country: string;
  ror_id?: string;
  homepage_url?: string;
  portal_url?: string;
  notes?: string;
  background_bibkeys?: string[];
}

export interface VocabTerm {
  slug: string;
  label: string;
  short_label?: string;
  aliases?: string[];
  description?: string;
}

export interface Vocabularies {
  modalities: VocabTerm[];
  readouts: VocabTerm[];
  species_anatomy: VocabTerm[];
  tags: VocabTerm[];
}

export interface CatalogueEntry {
  id: string;
  title: string;
  short_name?: string;
  categories: EntryCategory[];
  summary: string;
  research_group_ids: string[];
  included_methods: string[];
  modalities: string[];
  platforms: Platform[];
  nuclei: Nucleus[];
  readouts: string[];
  species_anatomy: string[];
  tags: string[];
  paravision_support: PvSupportRecord[];
  field_strength: FieldStrengthRecord;
  access: AccessRecord;
  licensing: LicensingRecord;
  usage_notes?: string;
  strengths: string[];
  limitations: string[];
  install_notes?: string;
  known_upstream_caveats: string[];
  distributions: DistributionRecord[];
  contact_ids: string[];
  contact_visibility_overrides?: Record<string, { hide_email: boolean; notes?: string }>;
  family_id?: string;
  relations: RelationRecord[];
  citations: ResolvedCitation[];
  last_verified: string;
}

export interface CataloguePayload {
  generated_at: string;
  local_preview: boolean;
  entries: CatalogueEntry[];
  groups: Record<string, ResearchGroup>;
  contacts: Record<string, ResolvedContact>;
  vocab_labels: Record<string, string>;
  vocab_short_labels: Record<string, string>;
  vocab_aliases: Record<string, string[]>;
}
