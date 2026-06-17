# Citi.com Site Discovery & Layout Cataloging — Phase 1 (Execution-Ready)

Discover **all pages and layouts** for **https://www.citi.com/** via sitemap, group them into page templates/layouts, and produce a confirmed site catalog. This is the active scope. Downstream phases (content, design, nav, footer, QA) stay in the plan for continuity but run only after the discovered template set is confirmed.

> **Phase 1 is execution-ready. Running it requires switching to Execute mode** — plan mode cannot fetch the sitemap or write the catalog.

## Immediate Focus

Begin with **Phase 1 only**. On entering Execute mode, run the discovery workflow, then stop at the confirmation gate (present the template list and URL counts) before any content import. Phases 0 and 2–6 are not started yet.

## Context & Current State

- **Project type:** `doc` (document-based authoring). aemcoder/preview serves the repo at `/backups/mtilburgadobe/aemcoder-10062026/repo`; working copy is `/workspace`. Discovery artifacts must be mirrored to the repo.
- **Already migrated (homepage):** `hero-promo`, `cards-promo`, `columns-promo`, `lob-menu` blocks built and styled; `content/index.plain.html` imported; an initial `tools/importer/page-templates.json` exists with the `homepage` template populated — discovery must **append** new templates without overwriting it.
- **Anti-bot caveat:** citi.com is a protected Angular SPA. Sitemap fetch and URL listing are low-risk; rendering individual pages for layout analysis may need the capture → serve-locally workaround used for the homepage.

## Checklist

### Phase 1 — Discover all pages & layouts (ACTIVE — Execute mode)
- [ ] Check `robots.txt` and try `/sitemap.xml` + common sitemap-index locations for citi.com; record which resolve
- [ ] Fetch and parse sitemap(s), recursing into any sitemap indexes to collect the full candidate URL list
- [ ] De-duplicate and normalize URLs (strip query/tracking params, drop non-HTML assets like PDFs/images)
- [ ] Bucket URLs by path pattern (e.g. `/credit-cards/*`, `/banking/*`, `/mortgage/*`, `/personal-loans/*`, `/investing/*`, articles, landing pages, homepage)
- [ ] Sample a representative URL per bucket and analyze structure to identify the **layout/template** (hero style, card grids, banners, forms, tables, article body)
- [ ] Merge structurally identical buckets into one template; split same-path buckets that differ in layout
- [ ] Record per template: name, representative URL, member URL count, detected blocks/sections
- [ ] Append new template skeletons (empty `blocks[]`) to `tools/importer/page-templates.json`, preserving the existing `homepage` entry; mirror to the repo
- [ ] Produce a site scope report: template list, URL counts per template, coverage gaps
- [ ] **STOP at confirmation gate** — present the catalog and get user sign-off on the template set + migration priority before Phase 2

### Phase 0 — Section-metadata fix (carry-over, verify before broader work)
- [ ] Verify `decorateSectionMetadata` removes the metadata block and applies `accent` on the repo-served preview
- [ ] Confirm no raw "style"/"accent" text appears on the rendered page
- [ ] Keep workspace and repo `scripts.js` consistent (avoid double-processing; workspace `aem.js` already handles metadata)

### Phase 2 — Per-template content migration (after discovery confirmed)
- [ ] Page analysis per template: sections, content sequences, block variants
- [ ] Block mapping in `page-templates.json` (reuse blocks ≥70% similar; new variants only when needed)
- [ ] Generate/extend parsers + transformers; clean site chrome (header, nav, sign-on, alerts, footer, cookie/consent, tracking pixels)
- [ ] Capture snapshot + serve locally, run import → `content/*.plain.html`
- [ ] Mirror new blocks, content, and tooling into the repo

### Phase 3 — Design / styling pass (per template)
- [ ] Extract design tokens and per-block computed styles from the live site
- [ ] Style each new block variant to match (colors, spacing, typography, responsive breakpoints)
- [ ] Constrain full-bleed blocks' inner content to the standard section width
- [ ] Lint CSS/JS (`stylelint`, `eslint`); visually verify vs. live site

### Phase 4 — Navigation (header / megamenu)
- [ ] Capture live header + primary nav (desktop + mobile, including megamenu/hover content)
- [ ] Instrument EDS `header`/nav block; validate structure and links

### Phase 5 — Footer
- [ ] Capture live footer (link groups, legal/disclaimer, social)
- [ ] Build/instrument EDS `footer` block; validate appearance and links

### Phase 6 — Site-wide QA & finalization
- [ ] Cross-template visual regression vs. live site
- [ ] Verify blocks render without console errors; header/footer load on every page
- [ ] Project-wide lint; confirm no raw block-metadata text leaks
- [ ] Confirm everything present in the repo aemcoder serves
- [ ] Summarize migrated templates, new blocks, gaps/limitations

## Phase 1 Outputs
- **`tools/importer/page-templates.json`** — existing `homepage` plus appended template skeletons (representative + member URLs).
- **Site scope report** — template list, per-template URL counts, coverage gaps, presented at the confirmation gate.

## Key Decisions & Open Questions (resolve at the confirmation gate)
- **Template priority/volume:** which templates to migrate; full crawl vs. representative samples per template.
- **Anti-bot handling:** confirm snapshot-based import is acceptable where the live scraper can't reach pages.
- **Discovery depth:** catalog every sitemap URL vs. cap at top-level page types first.

## Risks
- Sitemap may be large, segmented, or gated — may need multiple sitemap files or a crawl fallback.
- Anti-bot/SPA rendering can block per-page layout analysis (mitigated by local snapshot serving).
- Path patterns may not map 1:1 to layouts; template grouping needs structural analysis, not just URL prefixes.
