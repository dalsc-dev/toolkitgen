# ToolkitGen Growth Engine Changelog

All changes are policy-safe, non-destructive, and reversible. No live tool pages were deleted and no AdSense policy boundaries were weakened.

---

## 2026-12-12 — Phase A: Ahrefs Technical SEO Audit Remediation (13/13 Items)

### Summary of Changes
1. **Canonical Category Links & 4XX Sitemap Removal (Items #1 & #4)**
   - Updated `src/layouts/ToolLayout.astro`, `src/pages/sitemap.astro`, and `src/pages/sitemap-core.xml.ts` to resolve categories exclusively via `getCanonicalCategory()` / `CANONICAL_13_CATEGORIES`.
   - Eliminated all 5 broken `/category/*` 404s from sitemaps and fixed internal category links across 16 indexable tools + `/sitemap`.
2. **Single-Hop Redirect Sync & Canonical Fix (Items #3 & #6)**
   - Fixed `/sitemap` canonical from `https://toolkitgen.com/sitemap.html` to `https://toolkitgen.com/sitemap`.
   - Synced `public/_redirects` with `firebase.json` (fixed 33 broken redirects pointing to deleted hubs/dashboards, added single-hop HTTPS/apex rules, 5 legacy `/category/*` 301s, 5 retired Tier D slug 301s, and `/sitemap.xml -> /sitemap-index.xml`).
   - Verified 0 unintended `noindex` pages across all 177+ live indexable pages.
3. **Broken JavaScript & External 404 Fixes (Items #5 & #8)**
   - Fixed `/tool/exif_data_scrubber` broken CDN script (`exif-reader@4.12.0` -> verified HTTP 200 `exifreader@4.23.3`).
   - Fixed confirmed 404 outbound links in `/tool/google_takeout_visualizer` (`https://takeout.google.com/`) and `/privacy` (`https://myadcenter.google.com/`).
4. **Canonical Sitemap Index & Real `<lastmod>` Dates (Item #7)**
   - Removed duplicate flat `src/pages/sitemap.xml.ts` (156 overlapping URLs) and redirected `/sitemap.xml -> /sitemap-index.xml`.
   - Computed real content `<lastmod>` dates in `sitemap-index.xml.ts` and `sitemap-core.xml.ts`.
5. **Post-Deploy Incremental IndexNow Submitter (Item #9)**
   - Removed pre-deploy `ping-indexnow.mjs` from `npm run build` and refactored `scripts/ping-indexnow.mjs` (`npm run ping:indexnow`) to read all child sitemaps (no 100-URL cap) and submit only SHA-256 changed URLs tracked in `growth/indexnow-state.json`.
6. **Consistent AI Bot Policy (Item #10)**
   - Standardized `public/robots.txt` using verified vendor crawler user-agents: uniformly **Allow** search & AI search/citation bots (`Googlebot`, `Bingbot`, `DuckDuckBot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `meta-webindexer`, `meta-externalfetcher`, `YouBot`) and uniformly **Disallow** AI model training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `Meta-ExternalAgent`, `CCBot`, `Bytespider`, `Amazonbot`). Removed non-standard `AI-crawlers:` directives.
7. **Title Length Cap & `dateModified` Schema Coverage (Items #11 & #12)**
   - Tightened `formatTitle()` in `src/lib/seo.ts` to `<= 60` characters on word boundaries without modifying any tool slug or H1.
   - Added explicit `dateModified` to all 18 guide JSONs missing it and emitted `dateModified` in JSON-LD on `WebSite`, `CollectionPage`, `ContactPage`, and `/sitemap`.
8. **Image Compression (Item #13)**
   - Converted 4 oversized PNGs (6.94 MB total) in `public/assets/article/images/` to WebP (331 KB total, 95% reduction) with explicit `width`, `height`, and `loading="lazy"`.
9. **Automated Build Gate (`qa/linkcheck.mjs`)**
   - Added `qa/linkcheck.mjs` to `npm run build` (`npm run check:links`) enforcing 0 broken internal links, 0 redirect chains/broken targets, 0 canonical mismatches, 0 duplicate sitemap URLs, 0 missing `dateModified`, 0 titles > 60 chars, 0 unexpected `noindex`, and 0 images > 200 KB.

### Rollback Commands
If hosted in a Git repository on branch `growth-engine`, roll back individual concerns cleanly via:
```bash
# Revert redirects / robots / sitemaps
git checkout HEAD -- public/_redirects firebase.json public/robots.txt src/pages/sitemap-index.xml.ts src/pages/sitemap-core.xml.ts src/pages/sitemap.astro

# Revert title formatting & JSON-LD dateModified
git checkout HEAD -- src/lib/seo.ts src/lib/schema.ts src/layouts/ToolLayout.astro

# Revert IndexNow & package.json build gate
git checkout HEAD -- scripts/ping-indexnow.mjs package.json qa/linkcheck.mjs
```

---

## 2026-12-12 — Phases B, C, D & E: Data Engine, Policy-Safe Monetization, Internal Linking & Ops Loop

### Summary of Changes
1. **Phase B — Local Data Layer & Dynamic Decision Engine (`growth/`)**
   - Built pure Python 3 stdlib pipeline (`growth/ingest.py`, `growth/model.py`, `growth/decide.py`, `growth/test_pipeline.py`) with zero Neon DB writes and zero external pip dependencies (`npm run growth:run && npm run growth:test`).
   - Added `growth/data/baseline_snapshot.json` and `growth/data/README.md` for weekly local CSV drops (`adsense_pages.csv`, `gsc_pages.csv`, `gsc_queries.csv`, `ga4_pages.csv`, `ahrefs_pages.csv`).
   - Enforced SEO Change Guard (`PROTECTED` lock for pos 1–10 with >= 20 impressions), CTR > 3.0% policy guard alerts, and strict `<= 10` URL batch recommendations written to `growth/decisions.md`.
2. **Phase C — Policy-Safe Monetization Engineering (`src/lib/ads.ts`, `AdSlot.astro`, `ToolLayout.astro`, `guide/[slug].astro`)**
   - Centralized strict production hostname allowlist (`toolkitgen.com`, `www.toolkitgen.com`), excluded paths/safety tools, thin-content (`< 300` words) guard, and hard `<= 3` manual ad unit cap in `src/lib/ads.ts`, verified by unit tests in `src/lib/ads.test.ts`.
   - Tightened `AdSlot.astro` lazy hydration `IntersectionObserver` `rootMargin` from `250px` to `120px` to lift Active View viewability toward `>= 75%` while maintaining zero-CLS reserved heights.
   - Added deterministic FNV-1a slug-hash static A/B layout experiment (`exp-2026-12-tool-slot-flow`: Variant A control vs Variant B post-summary/post-article editorial flow) with consent-gated GA4 `ad_slot_viewable` tracking (>= 50% visible for >= 1000ms), documented with stop rules and rollback in `growth/experiments.md`.
   - Documented conservative `blog.toolkitgen.com` recommendation: do **not** launch subdomain; consolidate editorial guides under `toolkitgen.com/guide/*`.
3. **Phase D — Internal Linking, GEO/AEO Enrichment & Ethical Distribution (`<= 10` URLs batch)**
   - Added sibling related-guide cross-linking (`<= 3` topical guides) to `src/pages/guide/[slug].astro` and expanded category-to-guide matching in `src/pages/category/[cat].astro` to lift all under-linked guides (`<= 3` editorial inlinks) to `>= 4–8` inlinks.
   - Enriched `blue_light_visualizer.json` (`quickAnswer` 52w GEO/AEO summary + real tool-specific `howTo` steps; URL, title, and H1 untouched) and added contextual cross-links to `/tool/blue_light_visualizer` and `/tool/zfs_raid_calculator` across 4 sibling tool JSONs (`pwm_flicker_eye_health_scanner`, `monitor_gamma_calibrator`, `contrast_sensitivity_function`, `gpu_thermal_throttling_test`).
   - Created manual, policy-safe community distribution checklist in `growth/distribution-checklist.md`.
4. **Phase E — Weekly/Monthly Operating Loop (`growth/OPERATIONS.md`)**
   - Documented post-deploy IndexNow routine, weekly CSV refresh & decision-engine workflow, Day 30/60/90 milestone gates (`$12 -> $28 -> $50/mo`), and emergency rollbacks.

### Rollback Commands
```bash
# Revert Phase C A/B monetization layout & AdSlot changes
git checkout HEAD -- src/lib/ads.ts src/lib/ads.test.ts src/components/AdSlot.astro src/layouts/BaseLayout.astro src/layouts/ToolLayout.astro

# Revert Phase D guide/category linking & content batch
git checkout HEAD -- src/pages/guide/[slug].astro src/pages/category/[cat].astro src/content/tools/blue_light_visualizer.json src/content/tools/pwm_flicker_eye_health_scanner.json src/content/tools/monitor_gamma_calibrator.json src/content/tools/contrast_sensitivity_function.json src/content/tools/gpu_thermal_throttling_test.json
```

