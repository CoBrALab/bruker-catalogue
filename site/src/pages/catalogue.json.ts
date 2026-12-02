import type { APIRoute } from 'astro';
import { loadCatalogue } from '../lib/catalogue';

export const GET: APIRoute = () => {
  const payload = loadCatalogue();
  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
