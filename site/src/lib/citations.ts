import { Cite } from '@citation-js/core';
import '@citation-js/plugin-bibtex';
import '@citation-js/plugin-csl';

export interface ParsedBibEntry {
  bibkey: string;
  raw: string;
  title: string;
  authorsShort: string;
  authorsAll: string;
  year: number;
  journal?: string;
  doi?: string;
  pmid?: string;
}

const HEADER_RE = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
const PMID_RE = /PMID:\s*(\d+)/i;

function cleanBibValue(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\\['"`~^Hcu=.]\{?([A-Za-z])\}?/g, '$1')
    .replace(/\\c\{([A-Za-z])\}/g, '$1')
    .replace(/[{}]/g, '');
}

function parseFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {};
  let pos = 0;
  const len = body.length;
  const keyRe = /\s*([A-Za-z_][A-Za-z0-9_-]*)\s*=\s*/y;

  while (pos < len) {
    while (pos < len && /[\s,]/.test(body[pos])) pos += 1;
    keyRe.lastIndex = pos;
    const match = keyRe.exec(body);
    if (!match) break;
    const key = match[1].toLowerCase();
    let cur = keyRe.lastIndex;
    let rawVal = '';
    if (body[cur] === '{') {
      let depth = 1;
      const start = cur + 1;
      cur += 1;
      while (cur < len && depth > 0) {
        if (body[cur] === '{') depth += 1;
        else if (body[cur] === '}') depth -= 1;
        cur += 1;
      }
      rawVal = body.slice(start, cur - 1);
    } else if (body[cur] === '"') {
      const start = cur + 1;
      cur += 1;
      while (cur < len && body[cur] !== '"') {
        if (body[cur] === '\\' && cur + 1 < len) cur += 2;
        else cur += 1;
      }
      rawVal = body.slice(start, cur);
      cur += 1;
    } else {
      const comma = body.indexOf(',', cur);
      if (comma === -1) {
        rawVal = body.slice(cur);
        cur = len;
      } else {
        rawVal = body.slice(cur, comma);
        cur = comma + 1;
      }
    }
    fields[key] = rawVal.trim();
    pos = cur;
  }
  return fields;
}

function formatAuthorsAll(authorField: string): string {
  if (!authorField) return '';
  return authorField
    .split(/\s+and\s+/i)
    .map((p) => cleanBibValue(p))
    .filter((p) => p.length > 0 && p.toLowerCase() !== 'others')
    .join('; ');
}

function formatAuthorsShort(authorField: string): string {
  if (!authorField) return '';
  const parts = authorField
    .split(/\s+and\s+/i)
    .map((p) => cleanBibValue(p))
    .filter(Boolean);
  if (parts.length === 0) return '';
  const firstSurname = parts[0].includes(',')
    ? parts[0].split(',')[0].trim()
    : parts[0].split(/\s+/).slice(-1)[0];
  if (parts.length === 1) return firstSurname;
  if (parts.length === 2) {
    const secondSurname = parts[1].includes(',')
      ? parts[1].split(',')[0].trim()
      : parts[1].split(/\s+/).slice(-1)[0];
    return `${firstSurname} & ${secondSurname}`;
  }
  return `${firstSurname} et al.`;
}

export function parseBibtexMap(bibText: string): Map<string, ParsedBibEntry> {
  const map = new Map<string, ParsedBibEntry>();
  let idx = 0;
  const len = bibText.length;

  while (idx < len) {
    HEADER_RE.lastIndex = idx;
    const match = HEADER_RE.exec(bibText);
    if (!match) break;
    const bibkey = match[2];
    const start = match.index;
    let pos = HEADER_RE.lastIndex;
    let depth = 1;
    while (pos < len && depth > 0) {
      if (bibText[pos] === '{') depth += 1;
      else if (bibText[pos] === '}') depth -= 1;
      pos += 1;
    }
    const raw = bibText.slice(start, pos).trim();
    const body = bibText.slice(HEADER_RE.lastIndex, pos - 1);
    const fields = parseFields(body);
    const yearNum = Number.parseInt(cleanBibValue(fields.year ?? '0'), 10);
    const notePmid = fields.note ? PMID_RE.exec(fields.note)?.[1] : undefined;
    map.set(bibkey, {
      bibkey,
      raw,
      title: cleanBibValue(fields.title ?? bibkey),
      authorsShort: formatAuthorsShort(fields.author ?? ''),
      authorsAll: formatAuthorsAll(fields.author ?? ''),
      year: Number.isFinite(yearNum) ? yearNum : 0,
      journal: cleanBibValue(fields.journal ?? fields.booktitle ?? fields.publisher ?? '') || undefined,
      doi: cleanBibValue(fields.doi ?? '') || undefined,
      pmid: cleanBibValue(fields.pmid ?? '') || notePmid,
    });
    idx = pos;
  }
  return map;
}

export function formatApaCitation(rawBibtex: string, fallback?: ParsedBibEntry): string {
  try {
    const cite = new Cite(rawBibtex);
    const formatted = cite.format('bibliography', {
      format: 'text',
      template: 'apa',
      lang: 'en-US',
    });
    const cleaned = String(formatted).replace(/\s+/g, ' ').trim();
    if (cleaned.length > 0) {
      return cleaned;
    }
  } catch {
    // Fall back to deterministic author-year string if citation-js fails on exotic TeX
  }
  if (fallback) {
    const pieces = [
      fallback.authorsShort,
      fallback.year ? `(${fallback.year}).` : '',
      `${fallback.title}.`,
      fallback.journal ? `${fallback.journal}.` : '',
      fallback.doi ? `https://doi.org/${fallback.doi}` : '',
    ].filter(Boolean);
    return pieces.join(' ');
  }
  return rawBibtex;
}
