# Gate Verbatim Paper Abstracts Strictly to Verified CC-BY and CC0 Published Versions

Every **Catalogue Entry** publishes an original 1–3 sentence technical summary written for Bruker ParaVision users alongside direct DOI, PubMed, and PMC links, and displays a verbatim paper abstract **only** when the published version carries a verified `CC-BY` or `CC0` license with no conflicting proprietary notice across Crossref, OpenAlex (`primary_location.license`), and PMC (`<permissions>`). Although open scholarly APIs (PubMed, Europe PMC, Crossref, OpenAlex) return abstracts for 100% of our 55 initial citations, audit of the corpus confirmed that 42/55 (76.4%) are publisher-copyrighted (mostly Wiley and Elsevier) and every API provider explicitly withholds republication rights for copyrighted abstracts; restricting verbatim reuse to `CC-BY` and `CC0` eliminates publisher copyright liability and keeps third-party text compatible with an open repository license without `NC` or `ND` restrictions.

## Considered Options

- **Mirror all API-retrieved abstracts (static or client-side):** Rejected because republishing copyrighted abstracts violates publisher copyright and API provider terms (NCBI, EMBL-EBI, Crossref/I4OA, OpenAlex, Semantic Scholar), even when `is_oa` is true on Green/Bronze papers.
- **Allow all Creative Commons licenses (`CC-BY`, `CC-BY-NC`, `CC-BY-NC-ND`):** Rejected to avoid mixing non-commercial and no-derivatives third-party prose (4 of 55 citations) into an open repository license and tracking modification restrictions.
- **Zero verbatim abstracts (original summaries and deep links only):** Viable fallback, but omitting verbatim abstracts even for explicitly `CC-BY` papers gives up lawful, high-value context that researchers expect when browsing a scientific **Catalogue**.

## Consequences

- Roughly 85% of cited papers will show only our original technical summary and `"Read abstract on PubMed / DOI"` links rather than a verbatim abstract; future contributors must not bypass this gate using `is_oa`, Europe PMC `isOpenAccess`, or repository-copy (`best_oa_location`) license fields.
- To keep full-text search uniform across all **Catalogue Entries** despite uneven verbatim abstract availability, the publication cache stores factual, non-copyrightable PubMed `MeSH` keywords for all indexed papers.
- When APIs disagree on a paper's published license (for example, `layton2017pulseq`), the refresh pipeline fails closed and requires an audited manual override pointing to the publisher landing page before caching a verbatim abstract.
