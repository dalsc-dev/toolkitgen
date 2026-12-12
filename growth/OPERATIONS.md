# ToolkitGen Growth Engine — Weekly & Monthly Operating Loop (Phase E)

## 1. Post-Deploy Routine (Every Production Release)
1. Build & validate all quality + SEO + link + policy gates:
   ```bash
   npm run build
   npm test
   npm run check:links
   ```
2. Deploy to Cloudflare (`npx wrangler deploy` or git push to connected branch).
3. Submit **only changed canonical URLs** to Bing/Yandex via IndexNow (never during build; only after live deploy):
   ```bash
   npm run ping:indexnow -- --dry-run
   npm run ping:indexnow
   ```
4. Verify in Search Console that `https://toolkitgen.com/sitemap-index.xml` shows 0 errors and 178 indexed canonical URLs.

---

## 2. Weekly Operating Loop (15 Minutes Every Monday)
1. **Export Fresh Local CSVs** (no Neon queries, no DB writes) into `growth/data/`:
   - `adsense_pages.csv` (AdSense -> Reports -> Pages, last 30 days)
   - `adsense_countries.csv` (AdSense -> Reports -> Countries, last 30 days)
   - `gsc_pages.csv` & `gsc_queries.csv` (Google Search Console -> Performance, last 28 days)
   - `ga4_pages.csv` (GA4 -> Engagement -> Pages and screens, last 30 days)
   - `ahrefs_pages.csv` (optional Ahrefs Site Audit export)
2. **Run the Dynamic Decision Engine**:
   ```bash
   npm run growth:run && npm run growth:test
   ```
3. **Review `growth/decisions.md` in strict priority order**:
   - **P0 (Policy Guard Alerts)**: Check any page with `CTR > 3.0%` immediately — inspect spacing around tool controls or disable ads on that page to protect the shared `evidebus.com` AdSense account.
   - **P1 (Monetization & Experiments)**: Track `exp-2026-12-tool-slot-flow` (Variant A vs Variant B) using AdSense URL reports + GA4 `ad_slot_viewable` events. Do not end before 14 days & >= 1,500 PVs per arm unless a safety stop rule triggers.
   - **P2 (Striking Distance & Internal Links)**: Execute at most **`<= 10` URLs per batch**. Enforce the **SEO Change Guard**: never modify URL, title keyword, or H1 keyword on any `PROTECTED` page (position 1–10 with >= 20 impressions/30d).
   - **P3 (New Content Gaps)**: Propose max **3–5 new `/guide/*` or `/tool/*` pages/month** ONLY for verified GSC query gaps (`>= 20` impressions with no matching page). Never launch `blog.toolkitgen.com`.
4. **Log every change and rollback command** in `growth/CHANGELOG.md`.

---

## 3. 90-Day Milestone Audit Gates ($4.48/mo -> $50.00/mo)

| Gate | Revenue Target | Monthly AdSense PVs | Page RPM Target | Imp / Page | Viewability | Decision Gate |
|---|---:|---:|---:|---:|---:|---|
| **Baseline** | `$4.48` | `2,928` | `$1.53` | `1.06` | `69.7%` | Starting state (12 Dec 2026) |
| **Day 30** | `$12.00` | `6,000` | `$2.00` | `1.65` | `>= 73.0%` | Conclude `exp-2026-12-tool-slot-flow`; promote winner if safe; audit Phase A re-crawl recovery |
| **Day 60** | `$28.00` | `11,000` | `$2.55` | `2.10` | `>= 75.0%` | Ship 2nd striking-distance batch (<=10 URLs) + 3–5 GSC-backed guides in Vision/Health & Audio |
| **Day 90** | `$50.00` | `16,500` | `$3.03` | `2.30` | `>= 76.0%` | Verify sustained RPM >= $2.65 & traffic mix; scale winning clusters only |

---

## 4. Emergency Rollback Commands
- **Revert A/B ad experiment to Control (Variant A) globally**:
  Set `getAdExperimentVariant()` in `src/lib/ads.ts` to `return 'A';`, rebuild, and deploy.
- **Disable ads on a single problematic tool immediately**:
  Add its slug to `EXCLUDED_AD_TOOL_IDS` and `EXCLUDED_AD_PATHS` in `src/lib/ads.ts`, run `npm test && npm run build`, and deploy.
- **Revert any SEO title/content regression**:
  Check `growth/seo-change-audit.csv` and `growth/CHANGELOG.md` and restore prior copy via `git checkout <commit> -- <file>`.
