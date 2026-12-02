export const SITE_ORIGIN = 'https://cobralab.github.io';
export const DEFAULT_BASE = '/bruker-catalogue';
export const REPO_URL = 'https://github.com/CoBrALab/bruker-catalogue';

export function withBase(path: string, base: string = import.meta.env.BASE_URL || DEFAULT_BASE): string {
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
  if (!path || path === '/') {
    return `${cleanBase}/`;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export function canonicalUrl(path: string): string {
  return `${SITE_ORIGIN}${withBase(path, DEFAULT_BASE)}`;
}

export function buildIssueUrl(
  kind: 'submit' | 'edit' | 'opt-out' | 'bug',
  entry?: { id: string; title: string }
): string {
  const params = new URLSearchParams();
  if (kind === 'submit') {
    params.set('template', 'submit-entry.yml');
  } else if (kind === 'edit') {
    params.set('template', 'correction.yml');
    if (entry) {
      params.set('entry-id', entry.id);
      params.set('title', entry.title);
    }
  } else if (kind === 'opt-out') {
    params.set('template', 'contact-opt-out.yml');
    if (entry) {
      params.set('entry-id', entry.id);
      params.set('title', entry.title);
    }
  } else {
    params.set('template', 'site-bug.yml');
  }
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
