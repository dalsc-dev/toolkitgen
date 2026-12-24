# ToolkitGen Growth Engine — Dynamic Decisions

- **Generated**: `2026-12-12T18:24:25.608960+00:00`
- **Current Baseline**: `$4.47/mo` (`2,928` PVs × `1.06` imp/page × `$1.44` imp RPM = `$1.53` page RPM; viewability `69.7%`, CTR `2.20%`)
- **90-Day Goal**: `$50.00/mo` (`11.19x` lift: ~2x page RPM via Phase C + ~5.33x AdSense page views via Phase D)
- **Data Sources Active**: `qa/manifest.json`, `src/content/*`, `growth/data/baseline_snapshot.json`, `dist/*.html (live link graph)`

---

## 1. Revenue Sensitivity Scenarios ($4.48/mo -> $50/mo)

| Scenario | Monthly PVs | Imp / Page | Imp RPM ($) | Page RPM ($) | Projected ($/mo) | Gap to $50 |
|---|---:|---:|---:|---:|---:|---:|
| Baseline (Current 30d) | 2,928 | 1.06 | 1.44 | 1.53 | **$4.47** | $45.53 |
| Phase C Monetization Only (Same Traffic) | 2,928 | 2.15 | 1.50 | 3.22 | **$9.44** | $40.56 |
| Target Path (Conservative RPM $2.65 x 19,000 PVs) | 19,000 | 2.00 | 1.33 | 2.66 | **$50.54** | $-0.54 |
| Target Path (Balanced RPM $3.22 x 15,600 PVs) | 15,600 | 2.15 | 1.50 | 3.22 | **$50.31** | $-0.31 |
| Stretch Path (RPM $3.50 x 18,000 PVs) | 18,000 | 2.33 | 1.50 | 3.50 | **$62.91** | $-12.91 |

## 2. 90-Day Milestone Gates

| Horizon | Target Revenue | Target PVs | Target Page RPM | Target Imp/Page | Target Viewability |
|---|---:|---:|---:|---:|---:|
| Day 30 | $12.00 | 6,000 | $2.00 | 1.65 | 73.0% |
| Day 60 | $28.00 | 11,000 | $2.55 | 2.10 | 75.0% |
| Day 90 | $50.00 | 16,500 | $3.03 | 2.30 | 76.0% |

## 3. Prioritized Next Actions (Strict <= 10 URLs / Batch)

### 1. [P1 (MONETIZATION LEVER - 2x RPM)] Impressions/page 1.06 -> 2.15; Viewability 69.7% -> >=75%
- **Action**: Implement Phase C policy-safe layout optimizations: strict toolkitgen.com hostname guard test, lazy IntersectionObserver ad hydration with reserved min-height (0 CLS), clear separation from tool controls, and slug-hash A/B experiment on below-summary vs mid-article placement.
- **Targets (3)**: `src/components/AdSlot.astro`, `src/layouts/ToolLayout.astro`, `src/pages/guide/[slug].astro`

### 2. [P2 (DATA COMPLETENESS)] Missing 5 CSV export(s) in growth/data/
- **Action**: Drop GSC (`gsc_pages.csv`, `gsc_queries.csv`), AdSense (`adsense_pages.csv`), and GA4 (`ga4_pages.csv`) into `growth/data/` and re-run `npm run growth:run` to unlock exact page-level RPM & striking-distance targeting.
- **Targets (5)**: `growth/data/adsense_pages.csv`, `growth/data/gsc_pages.csv`, `growth/data/gsc_queries.csv`, `growth/data/ga4_pages.csv`, `growth/data/ahrefs_pages.csv`

## 4. Cluster Health & Internal Link Equity (From Built `dist/` Graph)

| Cluster | Weight | Pages | Tools | Guides | Monetizable | Avg Editorial Inlinks | Under-linked (<=3) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `vision_health` | 1.35 | 14 | 14 | 0 | 13 | 22.57 | 0 |
| `audio` | 1.25 | 21 | 18 | 3 | 20 | 10.52 | 0 |
| `display` | 1.15 | 22 | 19 | 3 | 21 | 10.32 | 0 |
| `hardware` | 1.15 | 18 | 15 | 3 | 18 | 9.89 | 0 |
| `developer` | 1.15 | 10 | 7 | 3 | 10 | 10.20 | 0 |
| `security` | 1.10 | 12 | 12 | 0 | 12 | 10.67 | 0 |
| `gaming` | 1.10 | 25 | 22 | 3 | 25 | 11.60 | 0 |
| `camera_sensor` | 1.05 | 8 | 8 | 0 | 8 | 11.12 | 0 |
| `network` | 1.05 | 4 | 4 | 0 | 4 | 92.50 | 0 |
| `productivity` | 1.00 | 6 | 3 | 3 | 6 | 34.17 | 0 |
| `cognition` | 0.90 | 1 | 1 | 0 | 1 | 6.00 | 0 |
| `other` | 0.90 | 9 | 0 | 9 | 9 | 9.44 | 0 |
| `everyday` | 0.85 | 5 | 5 | 0 | 5 | 8.40 | 0 |

## 5. Top 10 Under-Linked Monetizable Pages (Next Internal-Linking Batch)

| URL | Type | Cluster | Words | Editorial Inlinks | Manual Ad Slots | SEO Guard | Score |
|---|---|---|---:|---:|---:|---|---:|

## 6. Policy & SEO Safety Guardrails Active

- **Shared AdSense Account (`evidebus.com` ~93% share)**: Max 3 ad units per content page (`>=300w`), 0 on arcade/404/hubs/categories/safety-excluded tools, no ads inside/adjacent to interactive tool controls, no auto-refresh on timers, no click encouragement, strict `toolkitgen.com` hostname allowlist.
- **CTR Spike Guard**: Any page exceeding `3.0%` CTR triggers an automatic P0 layout review.
- **Non-Monetizing Traffic Guard**: Any page with >= 50 PVs and Page RPM < `$0.50` is deprioritized from growth spend.
- **SEO Change Guard**: Pages ranking positions 1–10 with >= 20 impressions/30d are locked (`PROTECTED`) against URL, title-keyword, or H1-keyword changes.
