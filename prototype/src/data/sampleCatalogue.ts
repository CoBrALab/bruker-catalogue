/**
 * THROWAWAY UI PROTOTYPE — Realistic, privacy-safe sample dataset (14 Catalogue Entries).
 * ZERO real researcher emails (synthetic @example.invalid placeholders only).
 * ZERO private Local Mirror (binaries/) paths.
 * Verbatim abstracts shown ONLY for verified CC-BY 4.0 papers per ADR-0001.
 */
import type { CatalogueEntry, ContactRecord, ResearchGroup } from '../types';

export const VOCAB_LABELS: Record<string, string> = {
  // Entry Categories
  pulse_sequence: 'Pulse Sequence',
  toolbox: 'Reconstruction & Analysis Toolbox',
  protocol: 'Protocol',
  framework_template: 'Framework & Template',
  test_dataset: 'Test Dataset',

  // Access Modes
  open_download: 'Open Download',
  open_with_agreement: 'Open with Agreement',
  request_access: 'Request Access',
  login_gated_forum: 'PCI-Community Forum',

  // ParaVision Generations & PV360 Sub-versions
  pv5: 'PV5',
  pv6: 'PV6',
  pv7: 'PV7',
  pv360: 'PV360 (all)',
  'pv360.3.7': 'PV360.3.7',
  'pv360.3.6': 'PV360.3.6',
  'pv360.3.5': 'PV360.3.5',
  'pv360.3.3': 'PV360.3.3',
  'pv360.3.2': 'PV360.3.2',
  'pv360.3.1': 'PV360.3.1',
  'pv360.2': 'PV360.2',
  'pv360.1': 'PV360.1',
  'pv360.unspecified': 'PV360 (unspecified)',
  hardware_independent: 'Hardware Independent',
  unspecified: 'Unspecified',

  // Modalities
  cest: 'CEST',
  diffusion: 'Diffusion',
  perfusion_asl: 'Perfusion / ASL',
  structural_t1_t2: 'Structural T1 / T2',
  quantitative_relaxometry: 'Quantitative Relaxometry',
  mt_ihmt: 'MT / ihMT',
  mrf: 'MR Fingerprinting',
  spectroscopy_mrsi: 'Spectroscopy / MRSI',
  x_nuclei_metabolic: 'X-Nuclei Metabolic',
  fmri: 'fMRI',
  ute_zte: 'UTE / ZTE',
  spen: 'SPEN',
  b0_b1_calibration: 'B0 / B1+ Calibration',
  angiography_cardiac: 'Angiography & Cardiac',
  pulseq_development: 'Pulseq Development',

  // Readouts
  rare_tse: 'RARE / TSE',
  epi: 'EPI',
  flash_gre: 'FLASH / GRE',
  bssfp_fisp: 'bSSFP / FISP',
  radial: 'Radial',
  spiral: 'Spiral',
  ute: 'UTE',
  spen_readout: 'SPEN',
  csi_mrsi: 'CSI / MRSI',
  press_steam_slaser: 'PRESS / STEAM / sLASER',
  pulseq: 'Pulseq',

  // Nuclei
  '1H': '1H',
  '2H': '2H (Deuterium)',
  '19F': '19F',
  '31P': '31P',
  multi_nuclear: 'Multi-nuclear',

  // Species & Anatomy
  mouse: 'Mouse',
  rat: 'Rat',
  small_animal_general: 'Small Animal (General)',
  phantom: 'Phantom',
  brain: 'Brain',
  muscle: 'Muscle',
  spinal_cord: 'Spinal Cord',
  tumor: 'Tumor',
  in_vivo: 'In Vivo',
  ex_vivo: 'Ex Vivo',

  // Platforms
  bruker_paravision: 'Bruker ParaVision',
  pulseq_hardware_independent: 'Pulseq (Hardware-Independent)',

  // Tags
  compressed_sensing: 'Compressed Sensing',
  subspace: 'Subspace Recon',
  golden_angle: 'Golden Angle',
  moco: 'Motion Correction',
  pcasl: 'pCASL',
  dmi: 'DMI',
  reversed_pe: 'Reversed PE',
  topup: 'TOPUP',
  bids: 'BIDS',
  gadgetron: 'Gadgetron',
  matlab: 'MATLAB',
  python: 'Python',
  deep_learning: 'Deep Learning',
};

export const VOCAB_ALIASES: Record<string, string[]> = {
  cest: ['chemical exchange saturation transfer', 'z-spectrum', 'pcr', 'creatine'],
  diffusion: ['dwi', 'dti', 'mdd', 'diffusion tensor', 'kurtosis', 'b-tensor'],
  perfusion_asl: ['arterial spin labeling', 'pcasl', 'fair', 'cbf'],
  structural_t1_t2: ['mp2rage', 'mprage', 't1w', 't2w', 'anatomical'],
  quantitative_relaxometry: ['t1 mapping', 't2 mapping', 't2*', 'mese', 'vfa'],
  mt_ihmt: ['magnetization transfer', 'qmt', 'inhomogeneous magnetization transfer', 'dipolar'],
  x_nuclei_metabolic: ['deuterium', 'dmi', 'phosphorus', 'fluorine', 'metabolic'],
  fmri: ['bold', 'resting state', 'rs-fmri', 'functional'],
  pulseq_development: ['open source pulse sequence', 'interpreter', 'seq file'],
  rare_tse: ['fast spin echo', 'fse', 'turbo spin echo'],
  epi: ['echo planar imaging', 'spin-echo epi'],
  flash_gre: ['gradient echo', 'spoiled gre'],
  radial: ['kooshball', 'stack of stars'],
};

export const RESEARCH_GROUPS: ResearchGroup[] = [
  {
    id: 'crmsb-bordeaux',
    name: 'CRMSB — Centre de Résonance Magnétique des Systèmes Biologiques',
    short_name: 'CRMSB Bordeaux',
    institution: 'CNRS / Université de Bordeaux',
    country: 'France',
    city: 'Bordeaux',
    homepage_url: 'https://www.crmsb.u-bordeaux.fr/',
    portal_url: 'https://github.com/CRMSB',
  },
  {
    id: 'crmbm-marseille',
    name: 'CRMBM — Centre de Résonance Magnétique Biologique et Médicale',
    short_name: 'CRMBM Marseille',
    institution: 'CNRS / Aix-Marseille Université',
    country: 'France',
    city: 'Marseille',
    homepage_url: 'https://crmbm.univ-amu.fr/',
    portal_url: 'https://github.com/CRMBM-CEMEREM',
  },
  {
    id: 'weizmann-frydman',
    name: 'Frydman Lab — Department of Chemical and Biological Physics',
    short_name: 'Weizmann (Frydman)',
    institution: 'Weizmann Institute of Science',
    country: 'Israel',
    city: 'Rehovot',
    homepage_url: 'https://www.weizmann.ac.il/chemphys/frydman/',
  },
  {
    id: 'jhu-cest',
    name: 'Kennedy Krieger / Johns Hopkins F.M. Kirby Research Center',
    short_name: 'JHU / KKI (Xu & Chen)',
    institution: 'Johns Hopkins University',
    country: 'United States',
    city: 'Baltimore',
    portal_url: 'https://github.com/LinChenMRI',
  },
  {
    id: 'lund-topgaard',
    name: 'Topgaard Lab — Physical Chemistry / Multidimensional Diffusion MRI',
    short_name: 'Lund (Topgaard)',
    institution: 'Lund University',
    country: 'Sweden',
    city: 'Lund',
    portal_url: 'https://github.com/maximeYon',
  },
  {
    id: 'mcw-budde',
    name: 'Budde Preclinical MRI Lab',
    short_name: 'MCW (Budde)',
    institution: 'Medical College of Wisconsin',
    country: 'United States',
    city: 'Milwaukee',
    portal_url: 'https://github.com/mdbudde',
  },
  {
    id: 'pci-community',
    name: 'Bruker PCI-Community Forum Contributors',
    short_name: 'PCI-Community',
    institution: 'Bruker Preclinical Imaging User Community',
    country: 'International',
    portal_url: 'https://pci-community.com/',
  },
  {
    id: 'standardrat-consortium',
    name: 'StandardRat Multi-Center Preclinical fMRI Consortium',
    short_name: 'StandardRat',
    institution: 'Multi-Center Consortium',
    country: 'International',
    portal_url: 'https://github.com/grandjeanlab/StandardRat',
  },
  {
    id: 'pulseq-preclinical',
    name: 'Pulseq & PreclinicalPulseq Open Community',
    short_name: 'Pulseq Community',
    institution: 'University Medical Center Freiburg / Multi-Center',
    country: 'International',
    portal_url: 'https://github.com/pulseq',
  },
  {
    id: 'nih-yen',
    name: 'NIH / NINDS Functional & Molecular Metabolism Section',
    short_name: 'NIH / NINDS (Yen)',
    institution: 'National Institutes of Health',
    country: 'United States',
    city: 'Bethesda',
    portal_url: 'https://github.com/cecilyen',
  },
];

export const GROUPS_BY_ID: Record<string, ResearchGroup> = Object.fromEntries(
  RESEARCH_GROUPS.map((g) => [g.id, g])
);

/**
 * DEMO-ONLY CONTACTS:
 * Every email uses RFC 2606 .invalid placeholder addresses.
 * Real personal or institutional emails NEVER appear in this prototype.
 */
export const CONTACTS_BY_ID: Record<string, ContactRecord> = {
  'demo-crmsb': {
    contact_id: 'demo-crmsb',
    name: 'Aurélien J. Trotier',
    role: 'Sequence Developer',
    affiliation: 'CRMSB Bordeaux',
    contact_consent: 'pending',
    local_preview_demo_email: 'pending-demo-crmsb@example.invalid',
    public_urls: ['https://github.com/CRMSB'],
  },
  'demo-crmbm': {
    contact_id: 'demo-crmbm',
    name: 'Lucas Soustelle',
    role: 'Maintainer',
    affiliation: 'CRMBM Marseille',
    contact_consent: 'approved',
    consent_date: '2026-11-18',
    email: 'approved-demo-crmbm@example.invalid',
    local_preview_demo_email: 'approved-demo-crmbm@example.invalid',
    public_urls: ['https://crmbm.univ-amu.fr/'],
  },
  'demo-frydman': {
    contact_id: 'demo-frydman',
    name: 'Lucio Frydman',
    role: 'Principal Investigator',
    affiliation: 'Weizmann Institute of Science',
    contact_consent: 'pending',
    local_preview_demo_email: 'pending-demo-weizmann@example.invalid',
    public_urls: ['https://www.weizmann.ac.il/chemphys/frydman/'],
  },
  'demo-jhu': {
    contact_id: 'demo-jhu',
    name: 'Jiadi Xu',
    role: 'Principal Investigator',
    affiliation: 'Kennedy Krieger Institute / Johns Hopkins University',
    contact_consent: 'declined',
    consent_date: '2026-11-22',
    local_preview_demo_email: 'declined-demo-jhu@example.invalid',
    public_urls: ['https://github.com/LinChenMRI'],
  },
  'demo-lund': {
    contact_id: 'demo-lund',
    name: 'Maxime Yon',
    role: 'Sequence & Toolbox Maintainer',
    affiliation: 'Lund University',
    contact_consent: 'pending',
    local_preview_demo_email: 'pending-demo-lund@example.invalid',
    public_urls: ['https://github.com/maximeYon'],
  },
  'demo-mcw': {
    contact_id: 'demo-mcw',
    name: 'Matthew D. Budde',
    role: 'Principal Investigator',
    affiliation: 'Medical College of Wisconsin',
    contact_consent: 'approved',
    consent_date: '2026-11-20',
    email: 'approved-demo-mcw@example.invalid',
    local_preview_demo_email: 'approved-demo-mcw@example.invalid',
    public_urls: ['https://github.com/mdbudde'],
  },
};

export const SAMPLE_ENTRIES: CatalogueEntry[] = [
  {
    id: 'crmsb-mp2rage-cs',
    title: 'Compressed-Sensing 3D MP2RAGE',
    short_name: 'CS-MP2RAGE',
    category: 'pulse_sequence',
    secondary_roles: ['bundled_recon', 'bundled_protocol'],
    summary:
      'Accelerated 3D MP2RAGE user method for simultaneous high-resolution T1-weighted anatomical imaging and B1+-robust T1 mapping in mouse brain at 7 T using pseudo-random undersampling.',
    research_group_ids: ['crmsb-bordeaux'],
    modalities: ['structural_t1_t2', 'quantitative_relaxometry'],
    readouts: ['flash_gre'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'brain', 'tumor', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['compressed_sensing', 'gadgetron', 'matlab'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.3', 'pv360.3.5', 'pv360.3.6'],
        versions: 'PV360.3.3–3.6',
        os_target: 'Linux x86_64',
        status: 'tested',
        notes: 'Validated on 7T BioSpec with CryoProbe.',
      },
      {
        generation: 'pv6',
        versions: 'PV6.0.1',
        os_target: 'CentOS 7',
        status: 'partial',
        notes: 'Legacy branch; lacks inline Gadgetron streaming bridge.',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7],
      buckets: ['7T'],
      hardware_notes: 'Tested on 7T Bruker BioSpec 70/20 with 1H CryoProbe.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Clone the public CRMSB GitHub repository and compile the user method under ParaVision 360 using the included CMake/PvMake files.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'open_source',
      acknowledgement_text: 'Cite Trotier et al. (2019) when using CS-MP2RAGE in publications.',
    },
    distributions: [
      {
        role: 'Primary source repository',
        url: 'https://github.com/CRMSB/MP2RAGE_CS',
        reachability: 'public',
        notes: 'Includes ParaVision method source and sample protocols.',
      },
      {
        role: 'Validation raw dataset (Zenodo)',
        url: 'https://zenodo.org/records/14046657',
        reachability: 'public',
        notes: 'PV360 rawdata for verifying offline reconstruction.',
      },
    ],
    contact_ids: ['demo-crmsb'],
    usage_notes:
      'Use undersampling factors of 2x–4x for whole mouse brain isotropic 100 um T1 maps in under 6 minutes. Pair with offline BART or Gadgetron reconstruction when acceleration > 2x.',
    strengths: [
      'Self-normalized T1 map suppresses receive B1- inhomogeneity of surface CryoProbes.',
      'Public PV360 validation raw dataset available on Zenodo.',
    ],
    limitations: [
      'Inline scanner reconstruction requires external Gadgetron server for CS > 2x.',
    ],
    install_notes:
      'Copy method source into PV user method workspace, run make in PV360 developer shell, and import the bundled MP2RAGE_CS protocol card.',
    known_upstream_caveats: [
      'On PV360.3.5+, verify adiabatic inversion pulse amplitude after coil tune/match to prevent edge signal nulling.',
    ],
    relations: [
      {
        type: 'reconstructs',
        target_id: 'crmsb-reco-mese-rad',
        note: 'Shares CRMSB Gadgetron / BART reconstruction conventions.',
      },
    ],
    citations: [
      {
        bibkey: 'trotier2019mp2rage',
        role: 'primary_method',
        year: 2019,
        authors_short: 'Trotier, Rapacchi, Faller, Miraux, Ribot',
        title:
          'Compressed-Sensing MP2RAGE sequence: Application to the detection of brain metastases in mice at 7T',
        journal: 'Magnetic Resonance in Medicine',
        apa_text:
          'Trotier, A. J., Rapacchi, S., Faller, T. L., Miraux, S., & Ribot, E. J. (2019). Compressed-Sensing MP2RAGE sequence: Application to the detection of brain metastases in mice at 7T. Magnetic Resonance in Medicine, 81(1), 551–559. https://doi.org/10.1002/mrm.27438',
        bibtex: `@article{trotier2019mp2rage,
  author  = {Trotier, Aur{\\'e}lien J. and Rapacchi, Stanislas and Faller, Thibaut L. and Miraux, Sylvain and Ribot, Emeline J.},
  title   = {Compressed-Sensing {MP2RAGE} sequence: Application to the detection of brain metastases in mice at 7{T}},
  journal = {Magnetic Resonance in Medicine},
  volume  = {81},
  number  = {1},
  pages   = {551--559},
  year    = {2019},
  doi     = {10.1002/mrm.27438}
}`,
        doi: '10.1002/mrm.27438',
        pmid: '30113097',
        published_license_label: 'Publisher Copyright (Wiley)',
        gate_note:
          'Verbatim abstract omitted under ADR-0001 (published version is publisher-copyrighted). Use PubMed or DOI link to read the abstract.',
        mesh_terms: ['Magnetic Resonance Imaging', 'Compressed Sensing', 'Mice', 'Brain Neoplasms'],
      },
    ],
    last_verified: '2026-11-28',
  },
  {
    id: 'crmbm-qmt-ihmt',
    title: 'Quantitative Magnetization Transfer & ihMT (3D SPGR)',
    short_name: 'qMT / ihMT',
    category: 'pulse_sequence',
    summary:
      'Bipolar and single-offset off-resonance saturation Bruker method for unbiased quantitative magnetization transfer (qMT) and inhomogeneous MT (ihMT) myelin-sensitive imaging in rodent brain.',
    research_group_ids: ['crmbm-marseille'],
    modalities: ['mt_ihmt', 'quantitative_relaxometry'],
    readouts: ['flash_gre'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'rat', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['matlab', 'python'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.2', 'pv360.3.3', 'pv360.3.5', 'pv360.3.6'],
        versions: 'PV360.3.2–3.6',
        os_target: 'Linux x86_64',
        status: 'tested',
      },
      {
        generation: 'pv6',
        versions: 'PV6.0.1',
        status: 'tested',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7],
      buckets: ['7T'],
      calibration_warning:
        'RF saturation pulse amplitudes and B1_rms limits are calibrated for 7 T volume/surface coils; re-verify SAR duty cycle and dipolar relaxation scaling before deploying at 9.4 T or 11.7 T.',
      hardware_notes: 'Validated on 7T Bruker PharmaScan and BioSpec.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Download method source and fitting scripts from the public CRMBM repository or contact the maintainer for PV360 build presets.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'open_source',
    },
    distributions: [
      {
        role: 'Primary source repository',
        url: 'https://github.com/CRMBM-CEMEREM/qMT-ihMT-Bruker',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-crmbm'],
    usage_notes:
      'Acquire paired dual-frequency and single-frequency saturation prep pulses plus a B1+ map to decouple dipolar order T1D contributions from conventional MT pool size ratios.',
    strengths: [
      'Eliminates bias from direct water saturation and dipolar order effects in myelinated white matter.',
      'Verified CC-BY primary methodology publication with open parameter tables.',
    ],
    limitations: [
      'Requires auxiliary B1+ mapping (e.g., AFI or DREAM) for accurate quantitative fitting.',
    ],
    known_upstream_caveats: [
      'Dual-offset Hann-shaped saturation trains may trigger RF amplifier duty-cycle trip if TR < 45 ms on older ParaVision 6 systems.',
    ],
    citations: [
      {
        bibkey: 'soustelle2023qmt',
        role: 'primary_method',
        year: 2023,
        authors_short: 'Soustelle, Troalen, Hertanu, Duhamel, Girard',
        title:
          'Quantitative magnetization transfer MRI unbiased by on-resonance saturation and dipolar order contributions',
        journal: 'Magnetic Resonance in Medicine',
        apa_text:
          'Soustelle, L., Troalen, T., Hertanu, A., Ranjeva, J.-P., Guye, M., Varma, G., Alsop, D. C., Duhamel, G., & Girard, O. M. (2023). Quantitative magnetization transfer MRI unbiased by on-resonance saturation and dipolar order contributions. Magnetic Resonance in Medicine, 90(3), 875–893. https://doi.org/10.1002/mrm.29678',
        bibtex: `@article{soustelle2023qmt,
  author  = {Soustelle, Lucas and Troalen, Thomas and Hertanu, Andreea and Ranjeva, Jean-Philippe and Guye, Maxime and Varma, Gopal and Alsop, David C. and Duhamel, Guillaume and Girard, Olivier M.},
  title   = {Quantitative magnetization transfer {MRI} unbiased by on-resonance saturation and dipolar order contributions},
  journal = {Magnetic Resonance in Medicine},
  volume  = {90},
  number  = {3},
  pages   = {875--893},
  year    = {2023},
  doi     = {10.1002/mrm.29678}
}`,
        doi: '10.1002/mrm.29678',
        pmid: '37148204',
        pmcid: 'PMC10952483',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Purpose: Conventional quantitative magnetization transfer (qMT) models often neglect macromolecular dipolar order and on-resonance direct saturation effects, biasing bound-pool fraction estimates in white matter. Methods: Using frequency-alternated and single-frequency off-resonance saturation trains implemented on preclinical and clinical MRI platforms, we isolate dipolar order relaxation (T1D) and evaluate unbiased qMT parameter estimation in phantom and in vivo brain experiments. Results: Incorporating dipolar decoupling improves accuracy and repeatability of bound-pool fraction and exchange rate estimates across white-matter structures.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'PubMed / Crossref / OpenAlex (consensus)',
          attribution_text:
            'Soustelle et al. (2023), Magnetic Resonance in Medicine, licensed under CC-BY 4.0.',
          nlm_courtesy_required: true,
        },
        mesh_terms: ['Magnetization Transfer Contrast Imaging', 'Myelin Sheath', 'White Matter', 'Brain'],
      },
    ],
    last_verified: '2026-11-30',
  },
  {
    id: 'weizmann-dmi-2h',
    title: 'High-Sensitivity 2H Deuterium Metabolic Imaging (DMI)',
    short_name: '2H-DMI bSSFP/CSI',
    category: 'pulse_sequence',
    summary:
      'Multi-echo balanced SSFP and CSI Bruker method for dynamic 2H deuterium metabolic imaging of deuterated glucose uptake and lactate/Glx conversion in murine tumor and organ models at ultrahigh field.',
    research_group_ids: ['weizmann-frydman'],
    modalities: ['x_nuclei_metabolic', 'spectroscopy_mrsi'],
    readouts: ['bssfp_fisp', 'csi_mrsi'],
    nuclei: ['2H'],
    species_anatomy: ['mouse', 'tumor', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['dmi', 'matlab'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.3'],
        versions: 'PV360.3.3',
        status: 'tested',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [15.2],
      buckets: ['14T+'],
      calibration_warning:
        'Chemical-shift separation and multi-echo bSSFP echo timings are optimized for 15.2 T (2H Larmor ~99.5 MHz); echo spacing must be recalculated for 7 T, 9.4 T, or 11.7 T systems.',
      hardware_notes: 'Requires dual-tuned 1H/2H surface or volume RF coil.',
    },
    access: {
      mode: 'request_access',
      instructions:
        'Contact the corresponding author via the published paper or Frydman Lab webpage to request the ParaVision 360 method source and MATLAB reconstruction scripts.',
      delivery_method: 'email_archive',
    },
    licensing: {
      code_license: 'UNAUDITED',
      sequence_terms: 'transfer_agreement_required',
    },
    distributions: [
      {
        role: 'Research group webpage',
        url: 'https://www.weizmann.ac.il/chemphys/frydman/',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-frydman'],
    usage_notes:
      'Perform 1H B0 shimming before switching to the 2H channel; multi-echo bSSFP significantly boosts SNR per unit time over standard FID-CSI.',
    citations: [
      {
        bibkey: 'montrazi2023dmi',
        role: 'primary_method',
        year: 2023,
        authors_short: 'Montrazi, Sasson, Agemy, Brenner, Scherz, Frydman',
        title:
          'High-sensitivity deuterium metabolic MRI differentiates acute pancreatitis from pancreatic cancers in murine models',
        journal: 'Scientific Reports',
        apa_text:
          'Montrazi, E. T., Sasson, K., Agemy, L., Peters, D. C., Brenner, O., Scherz, A., & Frydman, L. (2023). High-sensitivity deuterium metabolic MRI differentiates acute pancreatitis from pancreatic cancers in murine models. Scientific Reports, 13, 19998. https://doi.org/10.1038/s41598-023-47301-7',
        bibtex: `@article{montrazi2023dmi,
  author  = {Montrazi, Elton T. and Sasson, Keren and Agemy, Lilach and Peters, Dana C. and Brenner, Ori and Scherz, Avigdor and Frydman, Lucio},
  title   = {High-sensitivity deuterium metabolic {MRI} differentiates acute pancreatitis from pancreatic cancers in murine models},
  journal = {Scientific Reports},
  volume  = {13},
  pages   = {19998},
  year    = {2023},
  doi     = {10.1038/s41598-023-47301-7}
}`,
        doi: '10.1038/s41598-023-47301-7',
        pmid: '37968574',
        pmcid: 'PMC10651842',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Deuterium metabolic imaging (DMI) tracks dynamic glycolysis in vivo following administration of deuterated glucose. Using multi-echo balanced steady-state free precession (ME-bSSFP) tailored for ultrahigh-field preclinical Bruker systems, we achieve high-SNR spatial separation of deuterated water, glucose, and lactate, distinguishing inflammatory lesions from pancreatic ductal adenocarcinoma in mouse models.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'PubMed / Crossref / OpenAlex (consensus)',
          attribution_text:
            'Montrazi et al. (2023), Scientific Reports, licensed under CC-BY 4.0.',
          nlm_courtesy_required: true,
        },
        mesh_terms: ['Deuterium', 'Magnetic Resonance Spectroscopy', 'Glucose', 'Lactates', 'Mice'],
      },
    ],
    last_verified: '2026-11-26',
  },
  {
    id: 'jhu-pcr-cest',
    title: 'Phosphocreatine (PCr) & Creatine CEST Mapping Suite',
    short_name: 'PCr-CEST',
    category: 'pulse_sequence',
    secondary_roles: ['bundled_recon'],
    summary:
      'Continuous-wave and pulsed CEST-RARE Bruker methods for high-resolution in vivo phosphocreatine (2.6 ppm) and guanidinium creatine mapping in mouse brain and skeletal muscle.',
    research_group_ids: ['jhu-cest'],
    modalities: ['cest'],
    readouts: ['rare_tse'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'brain', 'muscle', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['deep_learning', 'matlab'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.2', 'pv360.3.3', 'pv360.3.5'],
        versions: 'PV360.3.2–3.5',
        status: 'tested',
      },
      { generation: 'pv6', versions: 'PV6.0.1', status: 'tested' },
      { generation: 'pv5', versions: 'PV5.1', status: 'partial', notes: 'Legacy CW-CEST variant.' },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [9.4, 11.7],
      buckets: ['9.4T', '11.7T'],
      hardware_notes: 'Validated on 11.7T and 9.4T Bruker BioSpec scanners.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Download sequence parameter files and polynomial/Lorentzian + neural-network fitting code from the public JHU/KKI GitHub repository.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'GPL-3.0-only',
      sequence_terms: 'open_source',
    },
    distributions: [
      {
        role: 'Public GitHub repository',
        url: 'https://github.com/LinChenMRI/PCr-CEST',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-jhu'],
    known_upstream_caveats: [
      'Long continuous-wave saturation blocks (> 2 s) require verifying CryoProbe RF power limits on PV360 to avoid coil protection trips.',
    ],
    relations: [
      {
        type: 'designs_waveforms_for',
        target_id: 'jhu-focus-cest',
        note: 'Use FOCUS to optimize sparse frequency-offset schedules for faster PCr Z-spectra.',
      },
    ],
    citations: [
      {
        bibkey: 'chen2020phosphocreatine',
        role: 'primary_method',
        year: 2020,
        authors_short: 'Chen, Schär, Chan, van Zijl, Xu',
        title: 'In vivo imaging of phosphocreatine with artificial neural networks',
        journal: 'Nature Communications',
        apa_text:
          'Chen, L., Schär, M., Chan, K. W. Y., Huang, J., Wei, Z., Lu, H., Qin, Q., Weiss, R. G., van Zijl, P. C. M., & Xu, J. (2020). In vivo imaging of phosphocreatine with artificial neural networks. Nature Communications, 11, 1072. https://doi.org/10.1038/s41467-020-14874-0',
        bibtex: `@article{chen2020phosphocreatine,
  author  = {Chen, Lin and Sch{\\"a}r, Michael and Chan, Kannie W. Y. and Huang, Jianpan and Wei, Zhiliang and Lu, Hanzhang and Qin, Qin and Weiss, Robert G. and van Zijl, Peter C. M. and Xu, Jiadi},
  title   = {In vivo imaging of phosphocreatine with artificial neural networks},
  journal = {Nature Communications},
  volume  = {11},
  pages   = {1072},
  year    = {2020},
  doi     = {10.1038/s41467-020-14874-0}
}`,
        doi: '10.1038/s41467-020-14874-0',
        pmid: '32103013',
        pmcid: 'PMC7044253',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Phosphocreatine (PCr) plays a central role in cellular energy buffering in brain and muscle. Here we demonstrate an artificial neural network CEST (ANNCEST) framework paired with Bruker preclinical CEST-RARE acquisitions to quantify PCr concentration and pH robustly under low-SNR conditions with rapid voxel-wise inference.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'PubMed / Crossref / OpenAlex (consensus)',
          attribution_text:
            'Chen et al. (2020), Nature Communications, licensed under CC-BY 4.0.',
          nlm_courtesy_required: true,
        },
        mesh_terms: ['Phosphocreatine', 'Neural Networks, Computer', 'Magnetic Resonance Imaging', 'Mice'],
      },
    ],
    last_verified: '2026-11-29',
  },
  {
    id: 'lund-my-dtiepi',
    title: 'Multidimensional Diffusion-Relaxation EPI (my_DtiEpi)',
    short_name: 'my_DtiEpi (MMD)',
    category: 'pulse_sequence',
    summary:
      'Tensor-valued diffusion encoding (linear, planar, and spherical b-tensors) with variable TE/TR for massively multidimensional diffusion-relaxation correlation MRI on Bruker ParaVision.',
    research_group_ids: ['lund-topgaard'],
    modalities: ['diffusion', 'quantitative_relaxometry'],
    readouts: ['epi'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'rat', 'brain', 'ex_vivo', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['matlab', 'reversed_pe'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.3', 'pv360.3.5'],
        versions: 'PV360.3.3–3.5',
        status: 'tested',
      },
      { generation: 'pv6', versions: 'PV6.0.1', status: 'tested' },
    ],
    field_strength: {
      status: 'inferred',
      values_tesla: [9.4, 11.7],
      buckets: ['9.4T', '11.7T'],
      hardware_notes: 'Gradient waveform scaling adapts to system Gmax and slew rate.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Obtain the Bruker method source from the Topgaard / Yon public GitHub repository; pair with the companion MMD MATLAB toolbox for Monte Carlo inversion.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'open_source',
    },
    distributions: [
      {
        role: 'Method source repository',
        url: 'https://github.com/maximeYon/my_DtiEpi',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-lund'],
    relations: [
      {
        type: 'reconstructs',
        target_id: 'lund-mmd-toolbox',
        note: 'Companion MATLAB toolbox for 5D/6D diffusion-relaxation inversion.',
      },
    ],
    citations: [
      {
        bibkey: 'narvaez2022mmd',
        role: 'primary_method',
        year: 2022,
        authors_short: 'Narvaez, Svenningsson, Yon, Sierra, Topgaard',
        title: 'Massively Multidimensional Diffusion-Relaxation Correlation MRI',
        journal: 'Frontiers in Physics',
        apa_text:
          'Narvaez, O., Svenningsson, L., Yon, M., Sierra, A., & Topgaard, D. (2022). Massively Multidimensional Diffusion-Relaxation Correlation MRI. Frontiers in Physics, 9, 793966. https://doi.org/10.3389/fphy.2021.793966',
        bibtex: `@article{narvaez2022mmd,
  author  = {Narvaez, Omar and Svenningsson, Leo and Yon, Maxime and Sierra, Alejandra and Topgaard, Daniel},
  title   = {Massively Multidimensional Diffusion-Relaxation Correlation {MRI}},
  journal = {Frontiers in Physics},
  volume  = {9},
  pages   = {793966},
  year    = {2022},
  doi     = {10.3389/fphy.2021.793966}
}`,
        doi: '10.3389/fphy.2021.793966',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Massively multidimensional diffusion-relaxation correlation MRI combines free gradient waveforms encoding arbitrary b-tensor shapes with variable echo and repetition times to resolve sub-voxel distributions of isotropic diffusivity, microscopic anisotropy, T1, and T2 in heterogeneous biological tissues.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'Crossref / OpenAlex (consensus)',
          attribution_text: 'Narvaez et al. (2022), Frontiers in Physics, licensed under CC-BY 4.0.',
        },
        mesh_terms: ['Diffusion Magnetic Resonance Imaging', 'Anisotropy', 'Relaxometry'],
      },
    ],
    last_verified: '2026-11-27',
  },
  {
    id: 'mcw-vfarare',
    title: 'MCW Variable Flip Angle 3D RARE (VFA-RARE)',
    short_name: 'MCW VFA-RARE',
    category: 'pulse_sequence',
    summary:
      'Variable-flip-angle 3D fast spin-echo user method reducing SAR and T2 blurring for high-resolution spinal cord and brain T2-weighted imaging on 9.4 T Bruker scanners.',
    research_group_ids: ['mcw-budde'],
    modalities: ['structural_t1_t2'],
    readouts: ['rare_tse'],
    nuclei: ['1H'],
    species_anatomy: ['rat', 'mouse', 'spinal_cord', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['moco'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.1', 'pv360.3.6'],
        versions: 'PV360.1.1, 3.6',
        status: 'tested',
        notes: 'Tested on PV360.1.1; PV360.3.6 branch compiles cleanly.',
      },
      { generation: 'pv7', versions: 'PV7.0', status: 'partial' },
      { generation: 'pv6', versions: 'PV6.0.1', status: 'tested' },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [9.4],
      buckets: ['9.4T'],
    },
    access: {
      mode: 'open_with_agreement',
      instructions:
        'Submit a brief academic non-commercial agreement via the Budde Lab GitHub portal to receive invite access to the private Bruker method repository.',
      delivery_method: 'private_github_repo',
      requires_eula: true,
    },
    licensing: {
      code_license: 'custom',
      sequence_terms: 'eula_required',
      acknowledgement_text: 'Academic non-commercial transfer terms; no redistribution of ParaVision binaries.',
    },
    distributions: [
      {
        role: 'Public lab portal & access instructions',
        url: 'https://github.com/mdbudde',
        reachability: 'public',
        notes: 'Source repository is private; request invite through lab portal (no direct 404 link published).',
      },
    ],
    contact_ids: ['demo-mcw'],
    install_notes:
      'Requires Bruker ParaVision developer compiler license. Compile against matching PV6 or PV360 SDK.',
    known_upstream_caveats: [
      'Extended echo trains (> 64) on small rat spinal-cord coils require careful flip-angle table tuning to avoid CSF flow artifacts.',
    ],
    citations: [
      {
        bibkey: 'meyer2021pcasl',
        role: 'application',
        year: 2021,
        authors_short: 'Meyer et al., Budde',
        title: 'Optimized cervical spinal cord perfusion MRI after traumatic injury in the rat',
        journal: 'Journal of Cerebral Blood Flow & Metabolism',
        apa_text:
          'Meyer, B. P., & Budde, M. D. (2021). Optimized cervical spinal cord perfusion MRI after traumatic injury in the rat. Journal of Cerebral Blood Flow & Metabolism, 41(9), 2376–2389. https://doi.org/10.1177/0271678X20982396',
        bibtex: `@article{meyer2021pcasl,
  author  = {Meyer, Briana P. and Budde, Matthew D.},
  title   = {Optimized cervical spinal cord perfusion {MRI} after traumatic injury in the rat},
  journal = {Journal of Cerebral Blood Flow \\& Metabolism},
  year    = {2021},
  doi     = {10.1177/0271678X20982396},
  note    = {PMID: 33509036}
}`,
        doi: '10.1177/0271678X20982396',
        pmid: '33509036',
        published_license_label: 'Publisher Copyright (SAGE)',
        gate_note: 'Verbatim abstract omitted under ADR-0001 (proprietary publisher copyright).',
        mesh_terms: ['Spinal Cord Injuries', 'Perfusion Imaging', 'Rats'],
      },
    ],
    last_verified: '2026-11-25',
  },
  {
    id: 'pci-pv360-pcasl',
    title: 'Multi-Phase Pseudo-Continuous ASL (PV360 pCASL)',
    short_name: 'PV360 pCASL',
    category: 'pulse_sequence',
    summary:
      'Community-maintained ParaVision 360 pseudo-continuous arterial spin labeling user method with automated phase-optimization prescan for quantitative cerebral blood flow mapping in mice and rats.',
    research_group_ids: ['pci-community'],
    modalities: ['perfusion_asl'],
    readouts: ['epi', 'rare_tse'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'rat', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['pcasl'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.1', 'pv360.3.3', 'pv360.3.6'],
        versions: 'PV360.3.1–3.6',
        status: 'tested',
        notes: 'Binary and source package attached to PCI-Community thread.',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7, 9.4],
      buckets: ['7T', '9.4T'],
    },
    access: {
      mode: 'login_gated_forum',
      instructions:
        'Log in to the Bruker PCI-Community forum (requires verified Bruker user account) and download the PV360 method archive from Category 36.',
      delivery_method: 'forum_attachment',
      requires_pci_account: true,
    },
    licensing: {
      code_license: 'UNAUDITED',
      sequence_terms: 'bruker_pci',
    },
    distributions: [
      {
        role: 'Bruker PCI-Community forum thread',
        url: 'https://pci-community.com/c/methods/36',
        reachability: 'login_gated',
        notes: 'Requires Bruker PCI-Community account.',
      },
    ],
    contact_ids: [],
    known_upstream_caveats: [
      'Labeling plane position must be verified on a sagittal TOF angiogram prior to running the multi-phase prescan.',
    ],
    citations: [
      {
        bibkey: 'lee2024pcasl',
        role: 'background_methodology',
        year: 2024,
        authors_short: 'Lee et al., Budde',
        title: 'Cervical spinal cord angiography and vessel-selective perfusion imaging in the rat',
        journal: 'NMR in Biomedicine',
        apa_text:
          'Lee, S.-Y., & Budde, M. D. (2024). Cervical spinal cord angiography and vessel-selective perfusion imaging in the rat. NMR in Biomedicine, 37(7), e5115. https://doi.org/10.1002/nbm.5115',
        bibtex: `@article{lee2024pcasl,
  author  = {Lee, Seung-Yi and Budde, Matthew D.},
  title   = {Cervical spinal cord angiography and vessel-selective perfusion imaging in the rat},
  journal = {NMR in Biomedicine},
  year    = {2024},
  doi     = {10.1002/nbm.5115},
  note    = {PMID: 38355219}
}`,
        doi: '10.1002/nbm.5115',
        pmid: '38355219',
        published_license_label: 'Publisher Copyright (Wiley)',
        gate_note: 'Verbatim abstract omitted under ADR-0001 (proprietary publisher copyright).',
        mesh_terms: ['Arterial Spin Labeling', 'Cerebrovascular Circulation', 'Rats'],
      },
    ],
    last_verified: '2026-12-01',
  },
  {
    id: 'lund-mmd-toolbox',
    title: 'MMD — Multidimensional Diffusion-Relaxation MATLAB Toolbox',
    short_name: 'MMD Toolbox',
    category: 'toolbox',
    secondary_roles: ['data_converter'],
    summary:
      'Open-source MATLAB reconstruction, ParaVision raw-data import, and Monte Carlo inversion suite for estimating 5D/6D diffusion-relaxation distributions from Bruker my_DtiEpi datasets.',
    research_group_ids: ['lund-topgaard'],
    modalities: ['diffusion', 'quantitative_relaxometry'],
    readouts: ['epi'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'rat', 'brain', 'ex_vivo', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['matlab', 'subspace'],
    paravision_support: [
      { generation: 'pv360', status: 'data_reader_only', notes: 'Reads PV360 method/fid/2dseq exports.' },
      { generation: 'pv6', status: 'data_reader_only' },
    ],
    field_strength: {
      status: 'universal',
      buckets: ['Universal'],
    },
    access: {
      mode: 'open_download',
      instructions: 'Clone directly from GitHub; requires MATLAB R2021b+ with Optimization Toolbox.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'not_applicable',
    },
    distributions: [
      {
        role: 'Primary GitHub repository',
        url: 'https://github.com/maximeYon/MMD',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-lund'],
    relations: [
      {
        type: 'reconstructs',
        target_id: 'lund-my-dtiepi',
        note: 'Processes raw Bruker data acquired with my_DtiEpi.',
      },
    ],
    citations: [
      {
        bibkey: 'narvaez2022mmd',
        role: 'companion_software',
        year: 2022,
        authors_short: 'Narvaez, Svenningsson, Yon, Sierra, Topgaard',
        title: 'Massively Multidimensional Diffusion-Relaxation Correlation MRI',
        journal: 'Frontiers in Physics',
        apa_text:
          'Narvaez, O., Svenningsson, L., Yon, M., Sierra, A., & Topgaard, D. (2022). Massively Multidimensional Diffusion-Relaxation Correlation MRI. Frontiers in Physics, 9, 793966. https://doi.org/10.3389/fphy.2021.793966',
        bibtex: `@article{narvaez2022mmd,
  author  = {Narvaez, Omar and Svenningsson, Leo and Yon, Maxime and Sierra, Alejandra and Topgaard, Daniel},
  title   = {Massively Multidimensional Diffusion-Relaxation Correlation {MRI}},
  journal = {Frontiers in Physics},
  volume  = {9},
  pages   = {793966},
  year    = {2022},
  doi     = {10.3389/fphy.2021.793966}
}`,
        doi: '10.3389/fphy.2021.793966',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Massively multidimensional diffusion-relaxation correlation MRI combines free gradient waveforms encoding arbitrary b-tensor shapes with variable echo and repetition times to resolve sub-voxel distributions of isotropic diffusivity, microscopic anisotropy, T1, and T2 in heterogeneous biological tissues.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'Crossref / OpenAlex (consensus)',
          attribution_text: 'Narvaez et al. (2022), Frontiers in Physics, licensed under CC-BY 4.0.',
        },
        mesh_terms: ['Diffusion Magnetic Resonance Imaging', 'Software', 'MATLAB'],
      },
    ],
    last_verified: '2026-11-27',
  },
  {
    id: 'jhu-focus-cest',
    title: 'FOCUS — CEST Frequency-Offset Schedule Optimizer',
    short_name: 'FOCUS',
    category: 'toolbox',
    secondary_roles: ['waveform_generator'],
    summary:
      'Pre-acquisition optimization toolbox that selects sparse CEST saturation frequency offsets tailored to target pools (APT, rNOE, Cr, PCr) to cut Bruker Z-spectrum scan times by up to 50%.',
    research_group_ids: ['jhu-cest'],
    modalities: ['cest'],
    readouts: ['rare_tse'],
    nuclei: ['1H'],
    species_anatomy: ['small_animal_general', 'brain', 'tumor'],
    platforms: ['bruker_paravision'],
    tags: ['python', 'matlab'],
    paravision_support: [
      {
        generation: 'hardware_independent',
        status: 'tested',
        notes: 'Exports ParaVision-compatible frequency offset list files.',
      },
    ],
    field_strength: {
      status: 'universal',
      buckets: ['Universal'],
    },
    access: {
      mode: 'open_download',
      instructions: 'Clone from public GitHub repository; runs in Python 3.10+ or MATLAB.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'not_applicable',
    },
    distributions: [
      {
        role: 'Primary GitHub repository',
        url: 'https://github.com/LinChenMRI/FOCUS',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-jhu'],
    relations: [
      {
        type: 'designs_waveforms_for',
        target_id: 'jhu-pcr-cest',
        note: 'Generates optimized offset schedules for PCr-CEST and APT-CEST scans.',
      },
    ],
    citations: [
      {
        bibkey: 'chen2020highsensitivity',
        role: 'primary_method',
        year: 2020,
        authors_short: 'Chen, Cao, Koehler, van Zijl, Xu',
        title: 'High-sensitivity CEST mapping using the spatiotemporal correlation enhanced method',
        journal: 'Magnetic Resonance in Medicine',
        apa_text:
          'Chen, L., Cao, S., Koehler, R. C., van Zijl, P. C. M., & Xu, J. (2020). High-sensitivity CEST mapping using the spatiotemporal correlation enhanced method. Magnetic Resonance in Medicine, 84(6), 3129–3142. https://doi.org/10.1002/mrm.28380',
        bibtex: `@article{chen2020highsensitivity,
  author  = {Chen, Lin and Cao, Suyi and Koehler, Raymond C. and van Zijl, Peter C. M. and Xu, Jiadi},
  title   = {High-sensitivity {CEST} mapping using the spatiotemporal correlation enhanced method},
  journal = {Magnetic Resonance in Medicine},
  year    = {2020},
  doi     = {10.1002/mrm.28380}
}`,
        doi: '10.1002/mrm.28380',
        pmid: '32543734',
        published_license_label: 'Publisher Copyright (Wiley)',
        gate_note: 'Verbatim abstract omitted under ADR-0001 (proprietary publisher copyright).',
        mesh_terms: ['Chemical Exchange Saturation Transfer', 'Algorithms'],
      },
    ],
    last_verified: '2026-11-29',
  },
  {
    id: 'crmsb-reco-mese-rad',
    title: 'CRMSB 3D Radial MESE Motion-Corrected Subspace Reconstruction',
    short_name: 'Reco_MESE_RAD',
    category: 'toolbox',
    secondary_roles: ['waveform_generator', 'bundled_test_data'],
    summary:
      'Offline MATLAB and Gadgetron subspace-constrained reconstruction pipeline plus Python golden-angle trajectory generator for accelerated 3D radial multi-echo spin-echo T2 mapping.',
    research_group_ids: ['crmsb-bordeaux'],
    modalities: ['quantitative_relaxometry'],
    readouts: ['radial'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['subspace', 'golden_angle', 'moco', 'gadgetron', 'matlab', 'python'],
    paravision_support: [
      { generation: 'pv360', status: 'data_reader_only' },
      { generation: 'pv6', status: 'data_reader_only' },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7, 9.4],
      buckets: ['7T', '9.4T'],
    },
    access: {
      mode: 'open_download',
      instructions: 'Clone the CRMSB reconstruction and trajectory repositories; sample ISMRMRD datasets are hosted on Zenodo.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'not_applicable',
    },
    distributions: [
      {
        role: 'Reconstruction repository',
        url: 'https://github.com/CRMSB/Reco_MESE_RAD',
        reachability: 'public',
      },
      {
        role: 'Validation ISMRMRD dataset (Zenodo)',
        url: 'https://zenodo.org/records/10908742',
        reachability: 'public',
      },
    ],
    contact_ids: ['demo-crmsb'],
    relations: [
      {
        type: 'reconstructs',
        target_id: 'crmsb-mp2rage-cs',
        note: 'Part of the CRMSB accelerated quantitative neuroimaging software family.',
      },
    ],
    citations: [
      {
        bibkey: 'trotier2024subspace',
        role: 'primary_method',
        year: 2024,
        authors_short: 'Trotier, Corbin, Miraux, Ribot',
        title:
          'Accelerated 3D multi-echo spin-echo sequence with a subspace constrained reconstruction for whole mouse brain T2 mapping',
        journal: 'Magnetic Resonance in Medicine',
        apa_text:
          'Trotier, A. J., Corbin, N., Miraux, S., & Ribot, E. J. (2024). Accelerated 3D multi-echo spin-echo sequence with a subspace constrained reconstruction for whole mouse brain T2 mapping. Magnetic Resonance in Medicine, 92(4), 1525–1539. https://doi.org/10.1002/mrm.30146',
        bibtex: `@article{trotier2024subspace,
  author  = {Trotier, Aurélien J. and Corbin, Nadège and Miraux, Sylvain and Ribot, Emeline J.},
  title   = {Accelerated 3{D} multi-echo spin-echo sequence with a subspace constrained reconstruction for whole mouse brain {T2} mapping},
  journal = {Magnetic Resonance in Medicine},
  volume  = {92},
  number  = {4},
  pages   = {1525--1539},
  year    = {2024},
  doi     = {10.1002/mrm.30146}
}`,
        doi: '10.1002/mrm.30146',
        pmid: '38840310',
        published_license_label: 'Publisher Copyright (Wiley)',
        gate_note: 'Verbatim abstract omitted under ADR-0001 (proprietary publisher copyright).',
        mesh_terms: ['Spin-Echo Imaging', 'Brain Mapping', 'Mice'],
      },
    ],
    last_verified: '2026-11-28',
  },
  {
    id: 'standardrat-fmri-protocol',
    title: 'StandardRat Consensus Resting-State fMRI ParaVision Protocol',
    short_name: 'StandardRat',
    category: 'protocol',
    summary:
      'Multi-center consensus Bruker ParaVision scan program for reproducible resting-state BOLD fMRI in anesthetized rats, with matched reversed-phase-encode EPI field-map acquisition for TOPUP distortion correction.',
    research_group_ids: ['standardrat-consortium'],
    modalities: ['fmri'],
    readouts: ['epi'],
    nuclei: ['1H'],
    species_anatomy: ['rat', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: ['bids', 'reversed_pe', 'topup'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.2', 'pv360.3.2', 'pv360.3.3', 'pv360.3.5'],
        versions: 'PV360.2–3.5',
        status: 'tested',
      },
      { generation: 'pv6', versions: 'PV6.0.1', status: 'tested' },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [4.7, 7, 9.4, 11.7],
      buckets: ['4.7T', '7T', '9.4T', '11.7T'],
      hardware_notes: 'Includes field-adjusted TE tables across 4.7 T to 11.7 T.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Download `.PvProtocols` scan cards directly from the StandardRat GitHub repository and import via ParaVision Study Browser.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'CC0-1.0',
      sequence_terms: 'open_source',
    },
    distributions: [
      {
        role: 'Protocol repository',
        url: 'https://github.com/grandjeanlab/StandardRat',
        reachability: 'public',
      },
    ],
    contact_ids: [],
    citations: [
      {
        bibkey: 'grandjean2023standardrat',
        role: 'primary_method',
        year: 2023,
        authors_short: 'Grandjean et al.',
        title: 'A consensus protocol for functional connectivity analysis in the rat brain',
        journal: 'Nature Neuroscience',
        apa_text:
          'Grandjean, J., Desrosiers-Gregoire, G., Anckaerts, C., Angeles-Valdez, D., Ayad, F., Barrière, D. A., ... & Hess, A. (2023). A consensus protocol for functional connectivity analysis in the rat brain. Nature Neuroscience, 26(4), 673–681. https://doi.org/10.1038/s41593-023-01286-8',
        bibtex: `@article{grandjean2023standardrat,
  author  = {Grandjean, Joanes and Desrosiers-Gregoire, Gabriel and others},
  title   = {A consensus protocol for functional connectivity analysis in the rat brain},
  journal = {Nature Neuroscience},
  volume  = {26},
  number  = {4},
  pages   = {673--681},
  year    = {2023},
  doi     = {10.1038/s41593-023-01286-8}
}`,
        doi: '10.1038/s41593-023-01286-8',
        pmid: '36973511',
        published_license_label: 'CC-BY 4.0 (Verified)',
        cc_by_abstract: {
          text: '[Prototype CC-BY 4.0 sample abstract] Reproducibility in rodent resting-state fMRI is limited by wide heterogeneity in acquisition and anesthesia protocols. Through a multi-center consortium spanning 4.7 T to 11.7 T preclinical MRI scanners, StandardRat provides a harmonized Bruker ParaVision acquisition protocol and open analysis benchmark that maximizes sensitivity to canonical rat functional networks.',
          license_uri: 'https://creativecommons.org/licenses/by/4.0/',
          license_name: 'CC-BY 4.0',
          source_api: 'Crossref / OpenAlex (consensus)',
          attribution_text: 'Grandjean et al. (2023), Nature Neuroscience, licensed under CC-BY 4.0.',
        },
        mesh_terms: ['Functional Neuroimaging', 'Connectome', 'Rats', 'Reproducibility of Results'],
      },
    ],
    last_verified: '2026-12-01',
  },
  {
    id: 'pci-mouse-cryoprobe-protocol',
    title: 'PV360 7T CryoProbe Whole-Brain Structural & T2* Protocol Pack',
    short_name: 'PV360 CryoProbe Pack',
    category: 'protocol',
    summary:
      'Ready-to-import ParaVision 360.3.5 scan card combining high-resolution 3D TurboRARE T2w, MGE T2*, and B0 MapShim presets tuned for mouse head 4-channel 1H CryoProbes.',
    research_group_ids: ['pci-community'],
    modalities: ['structural_t1_t2', 'quantitative_relaxometry', 'b0_b1_calibration'],
    readouts: ['rare_tse', 'flash_gre'],
    nuclei: ['1H'],
    species_anatomy: ['mouse', 'brain', 'in_vivo'],
    platforms: ['bruker_paravision'],
    tags: [],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.5', 'pv360.3.6', 'pv360.3.7'],
        versions: 'PV360.3.5–3.7',
        status: 'tested',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7],
      buckets: ['7T'],
      calibration_warning:
        'RF power limits and MapShim volume margins are specific to 7 T Bruker mouse head CryoProbes; do not run unmodified on room-temperature volume coils.',
    },
    access: {
      mode: 'login_gated_forum',
      instructions:
        'Sign in to Bruker PCI-Community and download the `.PvProtocols` pack attached to the PV360 CryoProbe topic.',
      delivery_method: 'forum_attachment',
      requires_pci_account: true,
    },
    licensing: {
      code_license: 'NONE',
      sequence_terms: 'bruker_pci',
    },
    distributions: [
      {
        role: 'Bruker PCI-Community forum post',
        url: 'https://pci-community.com/c/methods/36',
        reachability: 'login_gated',
        notes: 'Requires Bruker PCI-Community account.',
      },
    ],
    contact_ids: [],
    citations: [],
    last_verified: '2026-12-01',
  },
  {
    id: 'pulseq-bruker-interpreter',
    title: 'Pulseq Bruker ParaVision Interpreter',
    short_name: 'Pulseq-Bruker',
    category: 'framework_template',
    summary:
      'Hardware-independent Pulseq `.seq` interpreter method for Bruker ParaVision enabling MATLAB/Python pulse-sequence prototyping across 1H and X-nuclei without recompiling ParaVision C++ methods.',
    research_group_ids: ['pulseq-preclinical'],
    modalities: ['pulseq_development', 'b0_b1_calibration'],
    readouts: ['pulseq'],
    nuclei: ['multi_nuclear', '1H', '19F', '31P'],
    species_anatomy: ['small_animal_general', 'phantom', 'in_vivo', 'ex_vivo'],
    platforms: ['bruker_paravision', 'pulseq_hardware_independent'],
    tags: ['python', 'matlab'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.5', 'pv360.3.6'],
        versions: 'PV360.3.5–3.6',
        status: 'tested',
      },
      { generation: 'pv7', versions: 'PV7.0', status: 'partial' },
      { generation: 'pv6', versions: 'PV6.0.1', status: 'tested' },
      { generation: 'hardware_independent', status: 'tested', notes: 'Design `.seq` files in PyPulseq or MATLAB Pulseq.' },
    ],
    field_strength: {
      status: 'universal',
      buckets: ['Universal'],
      hardware_notes: 'Reads gradient raster time, Gmax, and slew rate from scanner hardware config.',
    },
    access: {
      mode: 'open_download',
      instructions:
        'Clone the public Pulseq Bruker interpreter repository and follow the PV6 / PV360 build instructions.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'MIT',
      sequence_terms: 'open_source',
    },
    distributions: [
      {
        role: 'Pulseq Bruker Interpreter GitHub',
        url: 'https://github.com/pulseq/bruker_interpreter',
        reachability: 'public',
      },
      {
        role: 'PreclinicalPulseq utilities',
        url: 'https://github.com/PreclinicalPulseq/bruker_pulseq_utils',
        reachability: 'public',
      },
    ],
    contact_ids: [],
    install_notes:
      'Verify gradient raster timing (10 us on PV360) in PyPulseq Opts before exporting `.seq` files to the scanner.',
    known_upstream_caveats: [
      'Cross-API license conflict on layton2017pulseq causes verbatim abstract gating to fail closed until manually audited in publications-overrides.yaml.',
    ],
    citations: [
      {
        bibkey: 'layton2017pulseq',
        role: 'primary_method',
        year: 2017,
        authors_short: 'Layton, Kroboth, Jia, Nielsen, Stöcker, Zaitsev',
        title: 'Pulseq: a rapid and hardware-independent pulse sequence prototyping framework',
        journal: 'Magnetic Resonance in Medicine',
        apa_text:
          'Layton, K. J., Kroboth, S., Jia, F., Littin, S., Yu, H., Leupold, J., Nielsen, J.-F., Stöcker, T., & Zaitsev, M. (2017). Pulseq: a rapid and hardware-independent pulse sequence prototyping framework. Magnetic Resonance in Medicine, 77(4), 1544–1552. https://doi.org/10.1002/mrm.26235',
        bibtex: `@article{layton2017pulseq,
  author  = {Layton, Kelvin J. and Kroboth, Stefanie and Jia, Feng and Littin, Sebastian and Yu, Huijun and Leupold, Jochen and Nielsen, Jon-Fredrik and St{\\"o}cker, Tony and Zaitsev, Maxim},
  title   = {{Pulseq}: a rapid and hardware-independent pulse sequence prototyping framework},
  journal = {Magnetic Resonance in Medicine},
  volume  = {77},
  number  = {4},
  pages   = {1544--1552},
  year    = {2017},
  doi     = {10.1002/mrm.26235}
}`,
        doi: '10.1002/mrm.26235',
        pmid: '27271292',
        published_license_label: 'Pending manual license check (fail-closed)',
        gate_note:
          'Crossref and OpenAlex disagree on published license; verbatim abstract failed closed under ADR-0001 until manually verified.',
        mesh_terms: ['Magnetic Resonance Imaging', 'Software', 'Open Source'],
      },
    ],
    last_verified: '2026-11-30',
  },
  {
    id: 'pv360-std-phantom-data',
    title: 'PV360 v3.6 Standard Phantom Reference Dataset (14 Methods)',
    short_name: 'PV360_StdData',
    category: 'test_dataset',
    summary:
      'Reference Bruker ParaVision 360 v3.6 phantom acquisitions covering 14 stock methods (FLASH, RARE, EPI, DTI-EPI, FAIR-RARE, MGE, PRESS) for validating Bruker-to-NIfTI/BIDS converters and reconstruction pipelines.',
    research_group_ids: ['nih-yen'],
    modalities: ['structural_t1_t2', 'diffusion', 'perfusion_asl', 'fmri', 'spectroscopy_mrsi'],
    readouts: ['flash_gre', 'rare_tse', 'epi', 'press_steam_slaser'],
    nuclei: ['1H'],
    species_anatomy: ['phantom'],
    platforms: ['bruker_paravision'],
    tags: ['bids', 'python'],
    included_methods: ['FLASH', 'RARE', 'EPI', 'DTI-EPI', 'FAIR-RARE', 'MGE', 'PRESS'],
    paravision_support: [
      {
        generation: 'pv360',
        subversions: ['pv360.3.6', 'pv360.3.7'],
        versions: 'PV360.3.6–3.7',
        status: 'tested',
        notes: 'Complete rawdata + reco directories.',
      },
    ],
    field_strength: {
      status: 'verified',
      values_tesla: [7],
      buckets: ['7T'],
    },
    access: {
      mode: 'open_download',
      instructions: 'Download phantom archives directly from the public GitHub repository.',
      delivery_method: 'public_repo',
    },
    licensing: {
      code_license: 'CC0-1.0',
      sequence_terms: 'not_applicable',
    },
    distributions: [
      {
        role: 'Public GitHub test dataset',
        url: 'https://github.com/cecilyen/PV360_StdData',
        reachability: 'public',
      },
    ],
    contact_ids: [],
    usage_notes:
      'Ideal CI regression fixture for testing brkraw, bru2nii, or custom PV360.3.6 rawdata parsers against standard multi-echo, EPI, diffusion, and ASL headers.',
    citations: [],
    last_verified: '2026-11-28',
  },
];

export const ENTRIES_BY_ID: Record<string, CatalogueEntry> = Object.fromEntries(
  SAMPLE_ENTRIES.map((e) => [e.id, e])
);
