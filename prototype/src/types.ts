/**
 * THROWAWAY UI PROTOTYPE — Types mirroring the Catalogue schema decisions (#9, #10).
 * Do not promote directly to production.
 */

export type EntryCategory =
  | 'pulse_sequence'
  | 'toolbox'
  | 'protocol'
  | 'framework_template'
  | 'test_dataset';

export type AccessMode =
  | 'open_download'
  | 'open_with_agreement'
  | 'request_access'
  | 'login_gated_forum';

export type PvGeneration =
  | 'pv5'
  | 'pv6'
  | 'pv7'
  | 'pv360'
  | 'hardware_independent'
  | 'unspecified';

export type PvStatus =
  | 'tested'
  | 'partial'
  | 'experimental'
  | 'data_reader_only'
  | 'unknown';

export type FieldStrengthStatus = 'verified' | 'inferred' | 'universal' | 'unspecified';

export type ContactConsent = 'pending' | 'approved' | 'declined';

export type SortMode = 'relevance' | 'title' | 'year_desc' | 'verified_desc';

export type VariantKey = 'A' | 'B' | 'C';

export interface ResearchGroup {
  id: string;
  name: string;
  short_name?: string;
  institution: string;
  country: string;
  city?: string;
  homepage_url?: string;
  portal_url?: string;
}

export interface ContactRecord {
  contact_id: string;
  name: string;
  role?: string;
  affiliation?: string;
  contact_consent: ContactConsent;
  consent_date?: string;
  /** Strictly synthetic @example.invalid demo address — present ONLY when approved. */
  email?: string;
  /** Synthetic @example.invalid address shown ONLY when simulated Local Preview toggle is ON. */
  local_preview_demo_email?: string;
  public_urls?: string[];
}

export interface PvSupportItem {
  generation: PvGeneration;
  /** Normalized sub-version filter keys for PV360, e.g. ['pv360.3.5', 'pv360.3.6']. */
  subversions?: string[];
  versions?: string;
  os_target?: string;
  status: PvStatus;
  notes?: string;
}

export interface FieldStrengthInfo {
  status: FieldStrengthStatus;
  values_tesla?: number[];
  buckets: string[];
  calibration_warning?: string;
  hardware_notes?: string;
}

export interface DistributionItem {
  role: string;
  url: string;
  reachability: 'public' | 'network_restricted_403' | 'login_gated';
  notes?: string;
}

export interface EntryRelation {
  type:
    | 'supersedes'
    | 'pv_port_of'
    | 'variant_of'
    | 'alternative_to'
    | 'reconstructs'
    | 'processes'
    | 'designs_waveforms_for'
    | 'calibrates_for'
    | 'validates';
  target_id: string;
  note?: string;
}

export interface CitationItem {
  bibkey: string;
  role:
    | 'primary_method'
    | 'companion_software'
    | 'application'
    | 'background_methodology'
    | 'dataset';
  year: number;
  authors_short: string;
  title: string;
  journal: string;
  /** Pre-formatted Imaging Neuroscience / NeuroImage APA style citation. */
  apa_text: string;
  bibtex: string;
  doi?: string;
  pmid?: string;
  pmcid?: string;
  published_license_label: string;
  /** Present ONLY when published version is verified CC-BY or CC0 with no cross-API conflict. */
  cc_by_abstract?: {
    text: string;
    license_uri: string;
    license_name: string;
    source_api: string;
    attribution_text: string;
    nlm_courtesy_required?: boolean;
  };
  gate_note?: string;
  mesh_terms: string[];
}

export interface CatalogueEntry {
  id: string;
  title: string;
  short_name?: string;
  category: EntryCategory;
  secondary_roles?: string[];
  summary: string;
  research_group_ids: string[];
  modalities: string[];
  readouts: string[];
  nuclei: string[];
  species_anatomy: string[];
  platforms: string[];
  tags: string[];
  included_methods?: string[];
  paravision_support: PvSupportItem[];
  field_strength: FieldStrengthInfo;
  access: {
    mode: AccessMode;
    instructions: string;
    delivery_method?: string;
    requires_eula?: boolean;
    requires_pci_account?: boolean;
  };
  licensing: {
    code_license: string;
    sequence_terms: string;
    acknowledgement_text?: string;
  };
  distributions: DistributionItem[];
  contact_ids: string[];
  usage_notes?: string;
  strengths?: string[];
  limitations?: string[];
  install_notes?: string;
  known_upstream_caveats?: string[];
  relations?: EntryRelation[];
  citations: CitationItem[];
  last_verified: string;
}

export interface FacetFilters {
  category: string[];
  modality: string[];
  pv: string[];
  field: string[];
  access: string[];
  nucleus: string[];
  readout: string[];
  anatomy: string[];
  platform: string[];
  tag: string[];
  group: string[];
}

export type FacetKey = keyof FacetFilters;

export interface FacetOptionCount {
  value: string;
  label: string;
  count: number;
  selected: boolean;
}

export interface SearchState {
  q: string;
  filters: FacetFilters;
  sort: SortMode;
}

export interface SharedVariantProps {
  entries: CatalogueEntry[];
  filteredEntries: CatalogueEntry[];
  facetCounts: Record<FacetKey, FacetOptionCount[]>;
  searchState: SearchState;
  activeView: 'catalogue' | 'groups' | 'about';
  selectedEntryId: string | null;
  localPreview: boolean;
  onSearchChange: (q: string) => void;
  onToggleFacet: (facet: FacetKey, value: string) => void;
  onClearFacet: (facet: FacetKey) => void;
  onClearAll: () => void;
  onSortChange: (sort: SortMode) => void;
  onSelectEntry: (id: string | null) => void;
  onNavigateView: (view: 'catalogue' | 'groups' | 'about') => void;
  onApplyPreset: (preset: Partial<FacetFilters> & { q?: string }) => void;
  onCopyText: (text: string, label: string) => void;
  onDownloadFilteredBib: () => void;
}
