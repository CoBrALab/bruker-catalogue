import type { APIRoute } from 'astro';
import { loadCatalogue } from '../../lib/catalogue';
import { buildFilteredBibtex } from '../../lib/search';

export function getStaticPaths() {
  const payload = loadCatalogue();
  return payload.entries.map((entry) => ({
    params: { id: entry.id },
    props: { entry },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const entry = props.entry;
  const bib = buildFilteredBibtex([entry]);
  return new Response(bib, {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
};
