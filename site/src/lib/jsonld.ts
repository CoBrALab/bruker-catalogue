import type { CatalogueEntry, ResearchGroup } from './types';

function entrySchemaType(entry: CatalogueEntry): string {
  const cats = new Set(entry.categories);
  if (cats.has('pulse_sequence') || cats.has('software') || cats.has('framework_template')) {
    return 'SoftwareSourceCode';
  }
  if (cats.has('reference_dataset')) {
    return 'Dataset';
  }
  return 'CreativeWork';
}

export function buildCatalogJsonLd(baseUrl: string, entryCount: number): Record<string, unknown> {
  const clean = baseUrl.replace(/\/$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'DataCatalog',
    name: 'Bruker ParaVision MRI Sequence Catalogue',
    description:
      'A curated public index of Bruker ParaVision MRI pulse sequences, protocols, software and tools, frameworks and templates, reference datasets, and hardware and CAD designs.',
    url: `${clean}/`,
    license: 'https://creativecommons.org/licenses/by/4.0/',
    numberOfItems: entryCount,
    creator: {
      '@type': 'Organization',
      name: 'CoBrALab',
      url: 'https://github.com/CoBrALab',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${clean}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildEntryJsonLd(
  entry: CatalogueEntry,
  groups: Record<string, ResearchGroup>,
  baseUrl: string
): Record<string, unknown> {
  const clean = baseUrl.replace(/\/$/, '');
  const entryUrl = `${clean}/entries/${entry.id}/`;
  const creators = entry.research_group_ids.map((gid) => {
    const g = groups[gid];
    return {
      '@type': 'Organization',
      name: g ? g.name : gid,
      ...(g?.homepage_url ? { url: g.homepage_url } : {}),
    };
  });
  const primaryDist = entry.distributions.find((d) => d.reachability === 'public')?.url;
  const schemaType = entrySchemaType(entry);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Catalogue', item: `${clean}/` },
          { '@type': 'ListItem', position: 2, name: entry.title, item: entryUrl },
        ],
      },
      {
        '@type': schemaType,
        name: entry.title,
        description: entry.summary,
        url: entryUrl,
        dateModified: entry.last_verified,
        creator: creators,
        keywords: [...entry.categories, ...entry.modalities, ...entry.tags],
        ...(primaryDist
          ? {
              ...(schemaType === 'SoftwareSourceCode' ? { codeRepository: primaryDist } : {}),
              sameAs: primaryDist,
            }
          : {}),
        ...(entry.citations.length > 0
          ? {
              citation: entry.citations.map((c) => c.apa),
            }
          : {}),
      },
    ],
  };
}

export function buildCollectionJsonLd(
  name: string,
  description: string,
  pagePath: string,
  baseUrl: string,
  schemaType: 'CollectionPage' | 'AboutPage'
): Record<string, unknown> {
  const clean = baseUrl.replace(/\/$/, '');
  const url = `${clean}${pagePath}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Catalogue', item: `${clean}/` },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
      {
        '@type': schemaType,
        name,
        description,
        url,
      },
    ],
  };
}
