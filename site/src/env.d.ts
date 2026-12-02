/// <reference types="astro/client" />

declare module '@citation-js/core' {
  export class Cite {
    constructor(input?: unknown);
    format(format: string, options?: Record<string, unknown>): string;
  }
}

declare module '@citation-js/plugin-bibtex' {}
declare module '@citation-js/plugin-csl' {}
