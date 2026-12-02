# Static Site Generator and Client-Side Search Stack for GitHub Pages

- **Issue:** [CoBrALab/bruker-catalogue#5](https://github.com/CoBrALab/bruker-catalogue/issues/5)
- **Date:** 2026-12-02
- **Target Deployment:** `https://cobralab.github.io/bruker-catalogue/` (GitHub Pages via GitHub Actions)
- **Expected Scale:** ~75–150 **Catalogue Entries** across five **Entry Categories** (**Pulse Sequence**, **Reconstruction & Analysis Toolbox**, **Protocol**, **Framework & Template**, and **Test Dataset**), with full-text descriptions, paper abstracts, six metadata facets, and BibTeX exports.

---

## Executive Summary

For a ~75–150 entry scientific **Catalogue** hosted on GitHub Pages, the optimal architecture separates **build-time static HTML and artifact generation** from a **tiny in-browser full-text and disjunctive-facet engine** operating on a single validated JSON payload:

1. **Primary Recommendation (Option 1): Astro (`v7.4.14`) + Preact (`v11.2.0`) Island + MiniSearch (`v7.2.0`) + Custom Disjunctive Facet Engine + Build-Time `.bib` Endpoints.**
   - Built-in Zod v4 Content Collections (`src/content.config.ts`) validate structured YAML/JSON **Catalogue Entries** at build time and provide end-to-end TypeScript types from schema to HTML.
   - Generates static SEO-friendly HTML per **Catalogue Entry** (`/entries/<slug>/`) with zero JavaScript on detail pages (except a tiny copy-to-clipboard button), plus static `.bib` and `.json` endpoints.
   - Total interactive client JavaScript on the main **Catalogue** search page is **~15–20 KiB gzipped** (`preact` 5.54 KiB + `minisearch` 5.77 KiB + ~4–8 KiB filter/URL-state/export code).
   - A custom Astro build-time loader and `astro:build:done` hook cleanly enforce **Contact Consent** isolation between local preview and public CI builds.
2. **Runner-Up Recommendation (Option 2): Eleventy (`v3.1.8`) + esbuild/Vite Client Bundle + MiniSearch (`v7.2.0`) + Vanilla TypeScript (or Preact) + Zod (`v4.6.7`) Validation Gate.**
   - Built-in `HtmlBasePlugin` rewrites `/bruker-catalogue/` subpath links automatically, and Eleventy's slower major-release cadence lowers long-term upgrade churn.
   - Trade-off: You must wire Zod schema validation, TypeScript client bundling, and template type safety manually.

**Why Pagefind, Orama, Fuse.js, Vite SPA, and Quarto rank lower for this scale:**
- **Pagefind (`v1.6.0`)** lacks typo-tolerant fuzzy search (verified in `pagefind_web/src/search.rs`), requires ~71.4 KiB gzipped for JS + WASM, fetches a separate fragment file per matched result, and needs a full HTML disk build before search works in dev. It excels at 1,000+ page documentation sites, not a 150-entry interactive catalogue.
- **Orama (`v3.1.18`)** is 3.8× heavier than MiniSearch (`21.82 KiB` vs `5.77 KiB` gzipped), produces a large serialized index, and computes **conjunctive** (post-filter) facet counts only (verified in `packages/orama/src/methods/search-fulltext.ts`), so disjunctive multi-select facet counts still require extra queries or custom JS.
- **Fuse.js (`v7.5.0`)** defaults to searching only the first ~60 characters (`ignoreLocation: false`, `distance: 100`, `threshold: 0.6`) and runs ~17× slower than MiniSearch even with its newer `useTokenSearch: true` mode on 150 abstracts.
- **Plain Vite SPA (`v8.4.1`)** produces a single `index.html`; deep links to per-entry URLs return HTTP 404 on GitHub Pages unless you use hash routing, a `404.html` redirect workaround, or add an SSG/prerendering layer on top.
- **Quarto (`v1.11.9`)** uses a standalone Deno/Pandoc binary outside `pnpm`, lacks native schema validation, does not auto-generate individual HTML detail pages from YAML-only listings, and relies on List.js single-dimension category filters rather than multi-facet AND/OR filtering with counts.

---

## 1. Corpus Scale and Payload Budget

Before comparing tools, we measure the realistic data footprint for 75–150 **Catalogue Entries**:

- **Current repository baseline** (measured directly on local draft files without publishing private data): `CATALOG.md` compresses from `38.0 KiB` raw to `13.6 KiB` gzip (`35.7%` ratio), and `references.bib` compresses from `25.8 KiB` raw to `7.5 KiB` gzip (`29.2%` ratio).
- **Projected 150-entry enriched JSON payload:** Each **Catalogue Entry** with title, metadata facets, short description, ~200-word paper abstract, links, and BibTeX string occupies roughly `2.5–3.5 KiB` raw JSON. Across 150 entries, the entire `catalogue.json` file is **`~375–525 KiB` raw**, or **`~110–175 KiB` gzipped** (`~90–145 KiB` Brotli) at the observed `~30–35%` compression ratio.
- **Architectural consequence:** The entire **Catalogue** fits in a single cacheable HTTP fetch (smaller than one hero image) and indexes in browser RAM in **`<15 ms`**. Sharded WebAssembly indexes designed for 10,000+ pages add complexity without improving user latency at this scale.

---

## 2. Static Site Generator Evaluation

All versions, licenses, Node requirements, and features were verified against official npm registry metadata and upstream repositories on 2026-12-02.

### 2.1 Comparison Matrix

| Criterion | Astro (`v7.4.14`) | Vite + TS (`v8.4.1`) | Eleventy (`v3.1.8`) | Quarto (`v1.11.9`) |
| --- | --- | --- | --- | --- |
| **License & Runtime** | MIT; Node `>=22.23.4` | MIT; Node `^20.19 \|\| >=22.12` | MIT; Node `>=18` | MIT/GPL components; Deno + Pandoc binary |
| **`pnpm` Compatibility** | Native (`pnpm` first-class; `withastro/action@v6` auto-detects `pnpm-lock.yaml`) | Native (`pnpm` first-class) | Native (`pnpm` first-class; ESM-first in v3) | External binary (installed via `quarto-dev/quarto-actions/setup`, not `pnpm`) |
| **GitHub Pages Base Path (`/bruker-catalogue/`)** | `site` + `base: '/bruker-catalogue'`; prefix internal links via `import.meta.env.BASE_URL` | `base: '/bruker-catalogue/'`; automatic for Vite assets, manual for SPA router | `pathPrefix: '/bruker-catalogue/'` + built-in `HtmlBasePlugin` auto-rewrites HTML links | Relative URLs + `site-url`; smooth for Markdown pages |
| **Schema-Validated Structured Data** | **Built-in:** Content Collections (`src/content.config.ts`) + `glob()`/`file()`/custom loaders + **Zod v4** (`astro/zod`) | Manual (Zod or Ajv inside custom Vite plugin or prebuild script) | Manual (Zod or Ajv inside `_data/*.js` or `eleventy.before` hook) | None built-in (requires external Python/Node validation script in CI) |
| **Per-Entry Static HTML, SEO & Deep Links** | **Built-in:** `getStaticPaths()` generates `/entries/<slug>/index.html` with full static HTML & OpenGraph tags | **No (SPA default):** deep links 404 on GitHub Pages unless using hash URLs, `404.html` hack, or an SSG layer (`vike`/`vite-ssg`) | **Built-in:** Pagination (`size: 1`) over global data generates `/entries/<slug>/index.html` | Only if each entry is its own `.qmd` file (YAML-only listing records do not emit detail pages) |
| **Static `.bib` / `.json` Artifact Generation** | **Built-in:** Static file endpoints (`src/pages/entries/[slug].bib.ts`, `catalogue.bib.ts`, `catalogue.json.ts`) | Custom Vite plugin or prebuild script writing to `public/` | Built-in via pagination templates with custom `permalink` (e.g., `.bib`, `.json`) | Pre-render script (Python/R/Deno) writing static files |
| **Client-Side Interactive UI Bundling** | **Built-in (Islands):** Ships zero JS by default; hydrates Preact (`5.5 KiB` gz), Solid, React, or Vanilla TS only on interactive islands | **Built-in (SPA):** Powered by Vite 8 (Rolldown + LightningCSS); entire app runs client-side | **External:** No built-in TS/NPM browser bundler; requires `@11ty/eleventy-plugin-vite@8.0.0` or an `esbuild` script | Built-in List.js (listings) + Fuse.js (navbar search); custom TS requires separate bundler or inline `<script>` |
| **Local-vs-Public Contact Consent Separation** | Custom Content Loader + Zod `.strict()` + `astro:build:done` audit hook | Custom Vite plugin / virtual module + prebuild validation + postbuild scan | JS Global Data file (`_data/catalogue.js`) + `eleventy.before`/`eleventy.after` hooks | Pre-render script generating filtered YAML/QMD before `quarto render` |
| **Long-Term Maintenance Risk** | Medium (annual major versions: v5 → v6 → v7; stable core concepts, strong docs) | Low–Medium for Vite itself; higher if adding custom SSG/prerender plumbing | **Low** (minimal surface area, very slow breaking-change cadence) | Medium (non-JS toolchain; Quarto updates occasionally shift Pandoc/Bootstrap markup) |

### 2.2 Detailed Candidate Assessment

#### Astro (`v7.4.14`, MIT)
- **Primary sources:** [Astro npm package](https://www.npmjs.com/package/astro), [Content Collections docs](https://docs.astro.build/en/guides/content-collections/), [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/), [Static File Endpoints](https://docs.astro.build/en/guides/endpoints/), [Configuration Reference (`base`)](https://docs.astro.build/en/reference/configuration-reference/#base), [Deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/).
- **Strengths for this Catalogue:**
  - **Built-in Zod v4 schema validation:** `src/content.config.ts` imports `defineCollection` from `astro:content` and `z` from `astro/zod` (re-exporting Zod v4). Built-in `glob()` and `file()` loaders natively parse JSON, YAML, TOML, and Markdown, and a custom build-time loader can load public data plus an optional local overlay while validating every **Catalogue Entry** before any page renders.
  - **First-class static file endpoints:** `src/pages/entries/[slug].bib.ts`, `src/pages/catalogue.bib.ts`, and `src/pages/catalogue.json.ts` emit deterministic static files at build time using the exact same validated collection data.
  - **Islands architecture:** Static HTML for all ~150 **Catalogue Entry** detail pages ships zero framework JavaScript. The main **Catalogue** search/filter page hydrates a single interactive island (`client:load`), using **Preact (`v11.2.0`, 5.54 KiB gzipped)** via `@astrojs/preact@6.1.6` (compared to **React 19.3.1 + ReactDOM at 67.73 KiB gzipped** — 12× heavier).
  - **Official GitHub Pages deployment:** `withastro/action@v6` (`v6.1.4`) defaults to Node 24, auto-detects `pnpm-lock.yaml`, caches `node_modules/.astro`, runs the build, and calls `actions/upload-pages-artifact@v5` directly.
- **Caveats:**
  - Setting `base: '/bruker-catalogue'` does **not** automatically rewrite hardcoded root-relative `href="/..."` strings inside templates. All internal links and `fetch()` URLs must go through a single helper using `import.meta.env.BASE_URL` (whose trailing slash follows Astro's `trailingSlash` config).
  - Astro ships major releases at a faster cadence than Eleventy (e.g., `z` moved from `astro:content` / Zod v3 to `astro/zod` / Zod v4 between v5 and v6/v7). Pinning versions in `pnpm-lock.yaml` and keeping the surface area small (pure static output, no SSR adapter) keeps upgrades straightforward.

#### Vite + TypeScript (`v8.4.1`, MIT) with Preact / React / Solid / Vanilla
- **Primary sources:** [Vite npm package](https://www.npmjs.com/package/vite), [Vite Static Deploy Guide](https://vite.dev/guide/static-deploy.html#github-pages), [Preact](https://www.npmjs.com/package/preact), [React](https://www.npmjs.com/package/react), [SolidJS](https://www.npmjs.com/package/solid-js).
- **Strengths:** Vite v8 (powered by Rolldown and LightningCSS) gives sub-second HMR, minimal configuration (`base: '/bruker-catalogue/'`), and total UI freedom.
- **Why it falls short as a standalone choice:**
  - GitHub Pages is a pure static file host with no server-side rewrite rules. A single-page Vite app breaks direct links to `/bruker-catalogue/entries/<slug>` (HTTP 404) unless you adopt hash URLs (`#/entries/<slug>`, which break crawlers and feel fragile in academic citations) or copy `index.html` to `404.html` (still serves HTTP 404 status codes to crawlers and link checkers, with no per-entry `<title>` or OpenGraph metadata).
  - Adding static HTML prerendering, per-entry `.bib` output, and Zod validation on top of raw Vite recreates Astro's core feature set as custom repo maintenance.
- **UI runtime footprint comparison (esbuild `0.28.2`, minified ESM browser bundles):**
  - `preact@11.2.0` (`preact` + `preact/hooks` + `preact/jsx-runtime`): **`13.15 KiB` min / `5.54 KiB` gzip / `5.03 KiB` brotli**
  - `solid-js@2.0.4` (core signals only; v2 reorganized DOM exports away from `solid-js/web`): **`22.84 KiB` min / `9.61 KiB` gzip / `8.89 KiB` brotli**
  - `react@19.3.1` + `react-dom@19.3.1` (`createRoot` + hooks + jsx-runtime): **`218.22 KiB` min / `67.73 KiB` gzip / `58.01 KiB` brotli**
  - Vanilla TypeScript: **`0 KiB` framework overhead** (viable for ~150 cards, though Preact's `5.54 KiB` gzipped footprint avoids manual DOM diffing bugs across six multi-select facets).

#### Eleventy (`@11ty/eleventy@3.1.8`, MIT)
- **Primary sources:** [Eleventy npm package](https://www.npmjs.com/package/@11ty/eleventy), [HTML `<base>` Plugin docs](https://www.11ty.dev/docs/plugins/html-base/), [Pagination docs](https://www.11ty.dev/docs/pagination/), [`@11ty/eleventy-plugin-vite@8.0.0`](https://github.com/11ty/eleventy-plugin-vite).
- **Strengths:**
  - **Best-in-class GitHub Pages subpath handling:** Eleventy's built-in `HtmlBasePlugin` transforms HTML output at build time, automatically applying `pathPrefix: '/bruker-catalogue/'` to `a[href]`, `img[src]`, and other HTML URL attributes without requiring manual `BASE_URL` prefixes in every template.
  - **Clean data-to-pages pagination:** A single template with `pagination: { data: "catalogue", size: 1 }` creates both `/entries/<slug>/index.html` and `/entries/<slug>.bib` directly from a JS Global Data loader (`_data/catalogue.js`).
  - **Long-term stability:** Eleventy v3 is ESM-first, requires Node `>=18`, and prioritizes backward compatibility over frequent breaking changes.
- **Caveats:**
  - No built-in schema validator (you call `zod` or `ajv` manually inside `_data/catalogue.js`).
  - No built-in client TypeScript/NPM bundler; you must either add `@11ty/eleventy-plugin-vite@8.0.0` (which runs Vite as middleware/postprocessor) or maintain a parallel `esbuild` script for the interactive search bundle.
  - Template languages (Nunjucks/Liquid/WebC) do not type-check field names against your Zod schema at build time the way Astro `.astro` components do.

#### Quarto (`v1.11.9`)
- **Primary sources:** [Quarto Releases](https://github.com/quarto-dev/quarto-cli/releases/latest), [Website Listings docs](https://quarto.org/docs/websites/website-listings.html), [Custom Listings docs](https://quarto.org/docs/websites/website-listings-custom.html), [Website Search docs](https://quarto.org/docs/websites/website-search.html), [GitHub Pages Publishing docs](https://quarto.org/docs/publishing/github-pages.html), [`quarto-cli/package/src/common/update-html-dependencies.ts`](https://github.com/quarto-dev/quarto-cli/blob/main/package/src/common/update-html-dependencies.ts).
- **Strengths:** Familiar to academic researchers; supports Pandoc citations natively and renders EJS custom listings out of the box.
- **Why it is a poor fit here:**
  - **Weak multi-facet UX:** Verified in `quarto-cli/package/src/common/update-html-dependencies.ts`, Quarto listings bundle **List.js** (`list.min.js`) for `filter-ui` and single-dimension `categories`, while navbar search uses **Fuse.js** (`fuse.min.js`). Neither provides six-facet AND/OR multi-select filtering with dynamic facet counts and shareable query parameters without writing a custom JavaScript application anyway.
  - **No automatic per-entry pages from YAML:** Quarto's YAML listing feature merges records into a listing index, but does not generate standalone `.html` detail pages per YAML record unless a pre-render script generates ~150 `.qmd` files.
  - **Toolchain friction:** Quarto is a standalone Deno/Pandoc binary outside `pnpm`, and its default `quarto publish gh-pages` workflow relies on pushing to a `gh-pages` branch (`contents: write`) instead of modern artifact-based `actions/deploy-pages` (though a custom `quarto render` + `upload-pages-artifact` workflow can bypass this).

### 2.3 Brief Notes on Other SSGs (Hugo, Jekyll, MkDocs / Zensical)

- **Hugo (`v0.171.0`, Apache-2.0):** Fast single Go binary; supports generating pages from JSON/YAML data via [Content Adapters (`_content.gotmpl`)](https://gohugo.io/content-management/content-adapters/) and bundles JS/TS via built-in esbuild (`js.Build`). Rejected from the top 2 because Go template syntax + lack of built-in Zod/JSON-Schema validation + non-`pnpm` binary toolchain add friction for maintaining a rich TypeScript interactive filter UI.
- **Jekyll (`v4.4.1`, MIT):** GitHub Pages' legacy [`github-pages` gem](https://github.com/github/pages-gem/blob/main/lib/github-pages/dependencies.rb) still pins **Jekyll `3.10.0`** with a restricted plugin allowlist, so modern Jekyll 4 requires custom GitHub Actions anyway. Adds a Ruby toolchain without native schema validation or TypeScript bundling.
- **MkDocs / Material for MkDocs (`v9.8.2`) / Zensical (`v0.1.4`):** Documentation-first Markdown frameworks rather than structured faceted catalogues. Crucially, the [`squidfunk/mkdocs-material` README](https://github.com/squidfunk/mkdocs-material#readme) states that **Material for MkDocs reaches end of life on May 5, 2027**, while its MIT-licensed successor [**Zensical**](https://github.com/zensical/zensical) is still at `v0.1.4` (2026-11-27). Not suitable as a long-term catalogue foundation.

---

## 3. Client-Side Search and Multi-Facet Filtering Evaluation

### 3.1 Reproducible Bundle Size and 150-Entry Benchmark

Measured on 2026-12-02 in an isolated Node `v26.13.1` / `esbuild@0.28.2` benchmark (`--bundle --minify --format=esm --platform=browser`) against a synthetic 150-entry Bruker MRI corpus (each entry containing title, 6 facets, tags, **Research Group**, description, and a 220-word abstract):

| Library & Version | License | Client Runtime Size (min / gzip / brotli) | Runtime Index Time (150 entries) | Multi-Term Query Time | Serialized Index Size (raw / gzip)* | Typo-Tolerant Fuzzy Search | Prefix Matching | Stemming | Multi-Facet AND/OR + Disjunctive Counts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **MiniSearch `v7.2.0`** | MIT (0 deps) | **`17.24` / `5.77` / `5.16 KiB`** | `13.7 ms` | **`1.5 ms`** | `55.2` / `8.0 KiB` | Yes (Levenshtein `fuzzy`) | Yes (`prefix: true`) | Via custom `processTerm` | Via ~50-line TS facet engine (`<0.5 ms`, full disjunctive counts) |
| **Orama `v3.1.18`** | Apache-2.0 (0 deps) | `64.37` / `21.82` / `18.90 KiB` | `15.4 ms` | `2.6 ms` | `850.5` / `38.3 KiB` | Yes (`tolerance`) | Yes (exact/prefix) | Built-in (`english`) | Built-in `where` + `facets`, **but conjunctive counts only** (requires $N+1$ queries or JS for disjunctive counts) |
| **Fuse.js `v7.5.0`** | Apache-2.0 (0 deps) | `25.90` / `9.37` / `8.12 KiB` (`basic`: `7.73 KiB` gz) | `2.5 ms` (std) / `4.5 ms` (token) | `17.3 ms` (std) / `25.6 ms` (token) | `Fuse.createIndex` optional | Yes (Myers bit-parallel) | Substring / fuzzy | No | Manual JS (same ~50-line engine needed) |
| **Pagefind `v1.6.0`** | MIT (Rust CLI + WASM) | `pagefind.js` `13.01 KiB` gz + `wasm.en` `58.39 KiB` pre-gz = **`~71.4 KiB` gz** (+`30.28 KiB` gz for `pagefind-ui.js`) | Build-time (`64 ms` CLI) | Sub-10 ms WASM + async fragment HTTP fetches | `687.5 KiB` total dir (`150` fragment files) | **No** (verified in `search.rs`) | Yes (`starts_with`) | Built-in (`pagefind_stem`) | Compound `any`/`all`/`none`/`not`, but `filters` (conjunctive) / `totalFilters` (unfiltered) lack per-facet disjunctive counts |

*\*Note on serialized index sizes:* The synthetic benchmark uses a bounded MRI vocabulary, so gzipped index sizes on diverse real abstracts will be higher (~2–3×); relative ratios remain valid (Orama's serialized structure is ~15× larger raw than MiniSearch's because it stores full radix/enum trees plus the document store).

### 3.2 Primary-Source Deep Dive per Search Library

#### MiniSearch (`v7.2.0`, MIT) — Recommended
- **Primary sources:** [`lucaong/minisearch` README & API](https://github.com/lucaong/minisearch), [npm `minisearch@7.2.0`](https://www.npmjs.com/package/minisearch).
- **Strengths:**
  - Smallest browser runtime (**`5.77 KiB` gzipped**), zero dependencies, native TypeScript types.
  - True inverted index supporting BM25-like field-length-normalized TF-IDF ranking, per-field boosting (`boost: { title: 3, tags: 2, researchGroup: 2, description: 1.5, abstract: 1 }`), `prefix: true`, Levenshtein typo tolerance (`fuzzy: 0.2`), `combineWith: 'AND'`, and `autoSuggest()`.
  - **Runtime vs. build-time indexing at 150 entries:** Because `miniSearch.addAll(entries)` finishes in **`~14 ms`** on 150 entries, shipping a single `catalogue.json` (already needed to render entry cards, run instant empty-query browsing, compute facet counts, and export filtered BibTeX) avoids shipping duplicate index files. If the **Catalogue** ever grows past ~1,000 entries, switching to build-time `JSON.stringify(miniSearch)` + `MiniSearch.loadJSON()` is a 5-line change.
- **Disjunctive Multi-Facet Filtering Pattern (OR within a facet, AND across facets):**
  - Scientific catalogues need **disjunctive faceting**: if a user checks `Entry Category = Pulse Sequence`, the checkbox for `Protocol` must still show how many **Protocols** match the active query and other active facets (e.g., `PV360`, `7T`), not `0`.
  - With 150 records in memory, computing exact matches and disjunctive counts across all six facets (`entryCategory`, `modality`, `paraVisionVersion`, `fieldStrength`, `accessMode`, `tags`) takes **`<0.5 ms`** in ~50 lines of pure, unit-testable TypeScript:
    1. Run `miniSearch.search(q)` when `q` is non-empty to obtain ranked candidate IDs (or use all 150 entries when `q` is empty).
    2. For each facet $F$, filter the candidate pool by all active facet selections *except* $F$, and tally value frequencies for $F$.
    3. Filter the candidate pool by all active facets simultaneously to produce the displayed **Catalogue Entries**, preserving MiniSearch relevance order (or applying user-selected sort: alphabetical, year, or **Entry Category**).

#### Orama (`@orama/orama@3.1.18`, Apache-2.0)
- **Primary sources:** [`oramasearch/orama` LICENSE.md](https://github.com/oramasearch/orama/blob/main/LICENSE.md), [`packages/orama/src/methods/search-fulltext.ts`](https://github.com/oramasearch/orama/blob/main/packages/orama/src/methods/search-fulltext.ts), [`packages/orama/src/components/facets.ts`](https://github.com/oramasearch/orama/blob/main/packages/orama/src/components/facets.ts).
- **Strengths:** Clean all-in-one TypeScript API with BM25, typo tolerance (`tolerance`), native `where` operators (`eq`, `in`, `containsAll`, `containsAny`), and built-in English stemming.
- **Key primary-source findings:**
  - Verified directly in `search-fulltext.ts` (and reproduced in our 150-entry benchmark): `getFacets(orama, uniqueDocsArray, params.facets)` runs *after* `where` filtering. When querying `where: { category: { in: ['Pulse Sequence', 'Protocol'] } }`, `facets.category.values` returned only `{"Pulse Sequence": 12, "Protocol": 13}` — the other three **Entry Categories** disappeared. Supporting disjunctive multi-select checkboxes therefore requires running $N+1$ Orama queries per interaction or bypassing Orama's facet counts with JS anyway.
  - At `21.82 KiB` gzipped (3.8× MiniSearch) and `850.5 KiB` raw serialized state, Orama includes vector/hybrid/geo search machinery this **Catalogue** does not need.

#### Fuse.js (`v7.5.0`, Apache-2.0)
- **Primary sources:** [`krisk/Fuse` `docs/fuzzy-search.md`](https://github.com/krisk/Fuse/blob/main/docs/fuzzy-search.md), [`docs/token-search.md`](https://github.com/krisk/Fuse/blob/main/docs/token-search.md).
- **Key primary-source findings:**
  - Fuse.js `v7.5.0` upgraded its default fuzzy matcher from Bitap to **Myers' bit-parallel algorithm**, and added **`useTokenSearch: true`** (which splits multi-word queries, sets `ignoreLocation: true`, and applies BM25-style IDF weighting).
  - However, **default Fuse.js** still sets `ignoreLocation: false`, `location: 0`, `distance: 100`, and `threshold: 0.6` — meaning matches past character ~60 in a 200-word abstract are silently rejected unless explicitly overridden.
  - Even with `useTokenSearch: true`, Fuse.js ran in **`25.6 ms`** per query vs **`1.5 ms`** for MiniSearch (17× slower), ships a larger bundle (`9.37 KiB` vs `5.77 KiB` gzipped), and still requires the same custom facet-counting code.

#### Pagefind (`v1.6.0`, MIT)
- **Primary sources:** [`CloudCannon/pagefind` `pagefind_web/src/search.rs`](https://github.com/CloudCannon/pagefind/blob/main/pagefind_web/src/search.rs), [`docs/content/docs/api.md`](https://github.com/CloudCannon/pagefind/blob/main/docs/content/docs/api.md), [`docs/content/docs/js-api-filtering.md`](https://github.com/CloudCannon/pagefind/blob/main/docs/content/docs/js-api-filtering.md).
- **Strengths:** Build-time HTML indexing (`data-pagefind-body`, `data-pagefind-filter`), standalone faceted queries (`pagefind.search(null, { filters })`), compound `any`/`all`/`none`/`not` boolean filter trees, and language stemming (`pagefind_stem`).
- **Why it is mismatched for ~75–150 Catalogue Entries:**
  1. **No typo-tolerant fuzzy search:** Verified directly in `pagefind_web/src/search.rs` (`find_word_extensions` checks `key.starts_with(term)` / `term.starts_with(key)` after stemming, with no edit-distance matching). Researchers mistyping scanner or method names (`paravison`, `angioraphy`, author surnames) receive zero matches.
  2. **Per-result network fetches (`await r.data()`):** Pagefind returns result IDs only; hydrating 75–150 cards on filter clicks triggers up to 150 separate fragment fetches unless you also download a `catalogue.json` file (at which point MiniSearch already works in 5.77 KiB without WASM).
  3. **Heavier client footprint at small scale:** `pagefind.js` (`13.01 KiB` gzip) + `wasm.en.pagefind` (`58.39 KiB` pre-gzipped) = **`~71.4 KiB` gzipped** before loading any result fragments — over **12× larger** than MiniSearch (`5.77 KiB` gzip).
  4. **Workflow friction:** Pagefind indexes built HTML on disk, so search does not update live during `astro dev` / `vite` development without a post-build step.

### 3.3 URL Query-Parameter State Sharing

Regardless of SSG choice, store all active search, facet, and sort state in URL query parameters via standard `URLSearchParams` and `window.history.replaceState` (with `pushState` optional on major view changes):

```text
https://cobralab.github.io/bruker-catalogue/?q=radial&category=Pulse+Sequence&pv=PV360.3.3&field=7T&access=open-download&sort=title
```

- **Multi-select encoding:** Repeated keys (`?category=Pulse+Sequence&category=Protocol`) or comma-separated slugs parsed deterministically on page load.
- **Benefits:** Bookmarkable filtered views, shareable links in papers or GitHub Issues, zero backend state, and automatic restoration on reload.

---

## 4. BibTeX Generation, Citation Formatting, and Export

Comparing runtime citation libraries against build-time generation:

| Approach | Browser JS Cost | Capabilities | Reliability |
| --- | --- | --- | --- |
| **Build-time `.bib` endpoints + pre-rendered citations + tiny client exporter (Recommended)** | **`<1 KiB` gzip** (`navigator.clipboard` + `Blob` download) | Per-entry static `/entries/<slug>.bib`, full `/catalogue.bib`, one-click Copy BibTeX / Copy formatted citation, and filtered-view `.bib` batch download | Deterministic; validated once in CI during build |
| **Client-side `@citation-js/core@0.9.0` + `@citation-js/plugin-bibtex@0.9.0`** | **`38.48 KiB` gzip** (`121.25 KiB` min) | Dynamic browser conversion between CSL-JSON, BibTeX, RIS, and APA/Vancouver | Heavy bundle (`sync-fetch-undici` in core deps); unnecessary when entries are static |

**Recommended pattern:**
1. **Store structured citation fields** (or verified BibTeX/CSL-JSON records linked by DOI/citation key) in the canonical **Catalogue** data schema.
2. **Generate static `.bib` files at build time:**
   - Per **Catalogue Entry:** `/bruker-catalogue/entries/<slug>.bib` (enables direct `curl` or citation-manager import).
   - Full **Catalogue:** `/bruker-catalogue/catalogue.bib`.
   - Optionally run `@citation-js/core` + `@citation-js/plugin-bibtex` **only at build time** (as a `devDependency`) to syntax-check generated BibTeX and emit pre-formatted plain-text/APA citation strings into the HTML and `catalogue.json`.
3. **Zero-dependency browser actions:**
   - **Copy BibTeX / Copy Citation:** Reads the pre-generated string and calls `navigator.clipboard.writeText(...)`.
   - **Download Filtered `.bib`:** Concatenates the `bibtex` field of all currently visible **Catalogue Entries**, wraps it in `new Blob([content], { type: 'application/x-bibtex;charset=utf-8' })`, and triggers a download (`bruker-catalogue-filtered.bib`).

---

## 5. GitHub Pages Deployment via Official Actions

### 5.1 Official Limits and Action Versions

Verified from [GitHub Pages Limits docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) and official Action repositories (as of 2026-12-02):

- **Published site size limit:** `1 GB` (our site will be `<5 MB`).
- **Soft bandwidth limit:** `100 GB/month`.
- **Build rate limit:** The legacy 10 builds/hour limit **does not apply** when deploying via a custom GitHub Actions workflow.
- **Deployment timeout:** `10 minutes`.
- **Current stable official Action releases:**
  - `actions/checkout@v7` (`v7.0.1`)
  - `pnpm/action-setup@v6` (`v6.1.1`)
  - `actions/setup-node@v7` (`v7.2.0`)
  - `actions/configure-pages@v6` (`v6.0.0`)
  - `actions/upload-pages-artifact@v5` (`v5.0.0`)
  - `actions/deploy-pages@v5` (`v5.0.1`)
  - `withastro/action@v6` (`v6.1.4`, composite action wrapping Node/pnpm setup, Astro cache, build, and `actions/upload-pages-artifact@v5`)

### 5.2 Reference GitHub Actions Pipeline (Explicit Build + Verification + Deploy)

Rather than hiding the post-build **Contact Consent** safety audit inside a black-box action, an explicit two-job workflow (`build` → `deploy`) keeps the verification gate transparent and works identically for Astro or Eleventy:

```yaml
name: Build and Deploy Catalogue to GitHub Pages

on:
  push:
    branches: [master]
  pull_request:
    branches: [master]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    env:
      PUBLIC_BUILD: "1"
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm run validate:catalogue   # Zod schema + Contact Consent check
      - run: pnpm run build                # Builds dist/ in strict public mode
      - run: pnpm run audit:dist           # Scans dist/ for any unapproved contact info
      - if: github.event_name != 'pull_request'
        uses: actions/configure-pages@v6
      - if: github.event_name != 'pull_request'
        uses: actions/upload-pages-artifact@v5
        with:
          path: ./dist

  deploy:
    if: github.event_name != 'pull_request'
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

- Pull requests run `validate:catalogue`, `build`, and `audit:dist` as CI checks without deploying.
- Only pushes to the default branch (or manual `workflow_dispatch`) upload the Pages artifact and deploy using OIDC (`id-token: write`) with no personal access tokens or `gh-pages` branch commits.

---

## 6. Local-vs-Public Build Separation for Contact Consent

Repository policy (`AGENTS.md`, `GLOSSARY.md`, and `.gitignore`) requires that direct contact details (such as email addresses) for **Research Group** contacts whose **Contact Consent** is `pending` or `declined` never enter Git, public branches, or the published GitHub Pages site, while still allowing maintainers to preview pending outreach status locally.

The repository `.gitignore` already excludes:
```gitignore
.local/
local-contacts.*
outreach-local.*
*.private.yml
*.private.yaml
*.private.json
*.private.csv
```

### 6.1 Four-Layer Defense-in-Depth Architecture

This design is **default-closed** (public mode is the default everywhere, including local `pnpm build`) and layers four independent safeguards:

1. **Physical File Separation (Source of Truth):**
   - Tracked public **Catalogue** files store contact names, **Research Group** affiliations, public links, and `contactConsent: 'approved' | 'pending' | 'declined'`. Direct contact fields (`email`, `directContact`) are allowed in tracked files **only** when `contactConsent === 'approved'`.
   - Unapproved (`pending` or `declined`) direct contact details live exclusively in a gitignored overlay file such as `.local/contacts.private.yaml`, keyed by **Research Group** ID or **Catalogue Entry** slug.
2. **Explicit Local-Mode Activation + CI Kill-Switch:**
   - Default commands (`pnpm dev`, `pnpm build`) **never read** `.local/contacts.private.yaml`.
   - Local maintainer preview requires an explicit command (`INCLUDE_LOCAL_CONTACTS=1 pnpm dev:local`) that **refuses to run** if `process.env.CI === 'true'` or `process.env.PUBLIC_BUILD === '1'` (hard exit code `1`).
   - When `INCLUDE_LOCAL_CONTACTS=1` is active locally, the UI injects an unmistakable top banner and per-card badge (`LOCAL PREVIEW ONLY — Contact Consent: pending`) and writes to a separate gitignored output directory (`dist-local/`, never `dist/`) if built locally.
3. **Build-Time Zod Schema Enforcement:**
   - In public mode, the collection schema applies `.strict()` plus a `.superRefine()` rule that **fails the build** if any entry with `contactConsent !== 'approved'` carries an `email` or direct-contact field, or if any string contains an unapproved `@` email pattern inside contact metadata.
   - In Astro v7, this runs inside the custom build-time Content Loader (`src/content.config.ts`) before any HTML, JSON, or `.bib` route is generated. In Eleventy v3, it runs inside `_data/catalogue.js` (and can be shared as a standalone `pnpm run validate:catalogue` script).
4. **Post-Build Output Audit (`audit:dist` / `astro:build:done`):**
   - After static generation finishes and before `actions/upload-pages-artifact@v5` executes, a verification script scans every emitted file in `dist/` (`.html`, `.json`, `.bib`):
     - Confirms no file contains any email address outside the explicit allowlist of `contactConsent === 'approved'` contacts (plus optional repository/maintainer contact addresses).
     - Confirms no `.local/` or `*.private.*` files leaked into `dist/`.
     - Fails CI immediately on any match.

---

## 7. Top-2 Recommendation for Decision Ticket #10

### Option 1 (Recommended): Astro v7 + Preact Island + MiniSearch + Custom Disjunctive Facets + Build-Time `.bib`

- **Stack:** `astro@7.4.14`, `@astrojs/preact@6.1.6`, `preact@11.2.0`, `minisearch@7.2.0`, `zod` (via `astro/zod`), `@citation-js/core` + `@citation-js/plugin-bibtex` (build-time `devDependencies` only for BibTeX validation/CSL formatting), `pnpm`, GitHub Actions (`actions/deploy-pages@v5`).
- **Why it wins:**
  - Best alignment with the standing preference for **schema-validated structured data as single source of truth** (built-in Zod v4 Content Collections + custom loader + full TypeScript types in templates).
  - Cleanest built-in generation of all four output types from one data pipeline: main interactive **Catalogue** index, ~150 static SEO/deep-link **Catalogue Entry** pages, per-entry and full `.bib` files, and `catalogue.json`.
  - Tiny client payload (**~15–20 KiB gzipped** total JS on the search page, ~0–1 KiB JS on detail pages) with sub-2 ms typo-tolerant + prefix search and exact `<0.5 ms` disjunctive multi-facet counts across all six facets.
  - Native `astro:build:done` hook + custom loader for airtight local-vs-public **Contact Consent** separation.
- **Trade-offs to accept:**
  - Requires using a small `withBase(path)` helper around `import.meta.env.BASE_URL` for GitHub Pages subpath links.
  - Faster upstream major-version cadence than Eleventy (mitigated by pinning `pnpm-lock.yaml` and using only Astro's stable static-site core).

### Option 2 (Minimal-Churn Runner-Up): Eleventy v3 + esbuild/Vite + MiniSearch + Vanilla TS (or Preact) + Zod Gate

- **Stack:** `@11ty/eleventy@3.1.8` (with built-in `HtmlBasePlugin`), `esbuild` (or `@11ty/eleventy-plugin-vite@8.0.0`), `minisearch@7.2.0`, `zod@4.6.7`, Vanilla TS or `preact@11.2.0`, `pnpm`, GitHub Actions (`actions/deploy-pages@v5`).
- **When to choose Option 2 instead:**
  - Choose Option 2 if minimizing long-term framework upgrades (avoiding yearly Astro major bumps) and automatic HTML subpath rewriting (`HtmlBasePlugin`) matter more to maintainers than built-in Content Collections, `.astro` component ergonomics, and compile-time template type checking.
- **Trade-offs to accept:**
  - Must wire and maintain three separate pieces that Astro integrates out of the box: Zod validation in `_data/catalogue.js`, a TypeScript/esbuild client asset pipeline, and untyped Nunjucks/Liquid templates.

---

## 8. Primary Sources Cited

1. **Astro (`v7.4.14`):** [npm `astro`](https://www.npmjs.com/package/astro); [Content Collections](https://docs.astro.build/en/guides/content-collections/); [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/); [Static Endpoints](https://docs.astro.build/en/guides/endpoints/); [Integrations API (`astro:build:done`)](https://docs.astro.build/en/reference/integrations-reference/); [Configuration Reference (`base`)](https://docs.astro.build/en/reference/configuration-reference/#base); [Deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/); [`withastro/action@v6.1.4` `action.yml`](https://github.com/withastro/action/blob/main/action.yml).
2. **Vite (`v8.4.1`) & UI Libraries:** [npm `vite`](https://www.npmjs.com/package/vite); [Vite GitHub Pages Static Deploy](https://vite.dev/guide/static-deploy.html#github-pages); [npm `preact@11.2.0`](https://www.npmjs.com/package/preact); [npm `react@19.3.1`](https://www.npmjs.com/package/react); [npm `solid-js@2.0.4`](https://www.npmjs.com/package/solid-js).
3. **Eleventy (`v3.1.8`):** [npm `@11ty/eleventy`](https://www.npmjs.com/package/@11ty/eleventy); [HTML `<base>` Plugin](https://www.11ty.dev/docs/plugins/html-base/); [Pagination](https://www.11ty.dev/docs/pagination/); [`@11ty/eleventy-plugin-vite@8.0.0`](https://github.com/11ty/eleventy-plugin-vite).
4. **Quarto (`v1.11.9`):** [`quarto-dev/quarto-cli` Releases](https://github.com/quarto-dev/quarto-cli/releases/latest); [Website Listings](https://quarto.org/docs/websites/website-listings.html); [Custom Listings](https://quarto.org/docs/websites/website-listings-custom.html); [Website Search](https://quarto.org/docs/websites/website-search.html); [GitHub Pages Publishing](https://quarto.org/docs/publishing/github-pages.html); [`update-html-dependencies.ts`](https://github.com/quarto-dev/quarto-cli/blob/main/package/src/common/update-html-dependencies.ts).
5. **Other SSGs:** [Hugo Content Adapters (`v0.171.0`)](https://gohugo.io/content-management/content-adapters/); [GitHub `pages-gem` dependencies](https://github.com/github/pages-gem/blob/main/lib/github-pages/dependencies.rb); [`squidfunk/mkdocs-material` EOL notice](https://github.com/squidfunk/mkdocs-material#readme); [`zensical/zensical` Releases](https://github.com/zensical/zensical/releases/latest).
6. **Client-Side Search Libraries:** [`lucaong/minisearch` (`v7.2.0`)](https://github.com/lucaong/minisearch); [`oramasearch/orama` (`v3.1.18`) `search-fulltext.ts`](https://github.com/oramasearch/orama/blob/main/packages/orama/src/methods/search-fulltext.ts), [`facets.ts`](https://github.com/oramasearch/orama/blob/main/packages/orama/src/components/facets.ts), and [`LICENSE.md`](https://github.com/oramasearch/orama/blob/main/LICENSE.md); [`krisk/Fuse` (`v7.5.0`) `docs/fuzzy-search.md`](https://github.com/krisk/Fuse/blob/main/docs/fuzzy-search.md) and [`docs/token-search.md`](https://github.com/krisk/Fuse/blob/main/docs/token-search.md); [`CloudCannon/pagefind` (`v1.6.0`) `pagefind_web/src/search.rs`](https://github.com/CloudCannon/pagefind/blob/main/pagefind_web/src/search.rs), [`docs/api.md`](https://github.com/CloudCannon/pagefind/blob/main/docs/content/docs/api.md), and [`docs/js-api-filtering.md`](https://github.com/CloudCannon/pagefind/blob/main/docs/content/docs/js-api-filtering.md).
7. **Citations & GitHub Pages CI/CD:** [npm `@citation-js/core@0.9.0`](https://www.npmjs.com/package/@citation-js/core); [npm `@citation-js/plugin-bibtex@0.9.0`](https://www.npmjs.com/package/@citation-js/plugin-bibtex); [GitHub Pages Limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits); [`actions/deploy-pages@v5.0.1`](https://github.com/actions/deploy-pages); [`actions/upload-pages-artifact@v5.0.0`](https://github.com/actions/upload-pages-artifact); [`actions/configure-pages@v6.0.0`](https://github.com/actions/configure-pages).
