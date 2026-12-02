# Throwaway UI Prototype — Bruker MRI Sequence Catalogue

> **THROWAWAY PROTOTYPE** for [Interactive UI prototype for catalogue search, filters, and entry detail view](https://github.com/CoBrALab/bruker-catalogue/issues/11).
> Do not promote this code directly to production. All sample contact emails are synthetic (`@example.invalid`) and no private **Local Mirror** (`binaries/`) paths are used.

## Question

Three radically different UI variants for the Bruker ParaVision MRI **Catalogue** search, disjunctive facet filters, result views, **Catalogue Entry** detail views, and GitHub Issue links, switchable via `?variant=A|B|C` and the floating bottom bar:

- **Variant A (`?variant=A`)**: Faceted Sidebar + Medium-Density Cards + Dedicated Entry Page
- **Variant B (`?variant=B`)**: Category Tabs + Popover Filter Bar + Technical Spec Matrix Table + Split Inspector Drawer
- **Variant C (`?variant=C`)**: Editorial Hero Search + Researcher Preset Lenses + Single-Column Expandable Academic Dossiers

## Run

```bash
pnpm --dir prototype install
pnpm --dir prototype dev
```

Open `http://127.0.0.1:4321/?variant=A` (or `?variant=B`, `?variant=C`). Use `←` and `→` keys (when no text input is focused) or the floating bottom switcher bar to compare variants.
