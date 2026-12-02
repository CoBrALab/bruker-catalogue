import type { APIRoute } from 'astro';
import { loadCatalogue } from '../lib/catalogue';
import { buildFilteredBibtex } from '../lib/search';

export const GET: APIRoute = () => {
  const payload = loadCatalogue();
  const bib = buildFilteredBibtex(payload.entries);
  return new Response(bib, {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
};
