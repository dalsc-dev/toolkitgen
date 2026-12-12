# ToolkitGen Monetization Experiments & Architecture Decisions (Phase C)

## 1. Active Experiment: `exp-2026-12-tool-slot-flow`

### Hypothesis
Baseline AdSense metrics (`1.06` impressions/page, `69.7%` Active View viewability, `$1.53` Page RPM) are bottlenecked by two structural causes:
1. Pre-fetching ads at `250px` before viewport entry causes ads to be requested when visitors bounce above the fold, dragging Active View viewability below `75%`.
2. On tool pages, Slot 1 (`toolMidBanner`) sits ~2.5 screens down (below the tool stage, support box, quick summary, and full specifications card) and Slot 3 (`toolBottomBanner`) sits at ~85% scroll depth (below Recommended Diagnostics and Related Guides), leaving ~60% of tool visitors seeing only 1 ad slot.

Tightening lazy hydration (`rootMargin: 120px 0px`) and testing an editorial slot flow that places Slot 1 directly after the Quick Summary buffer and Slot 3 directly after the longform article (still strictly separated from interactive tool controls and capped at <= 3 manual units) is projected to raise:
- **Active View Viewability**: `69.7%` -> `>= 75%`
- **Impressions / Page**: `1.06` -> `2.00 – 2.30`
- **Page RPM**: `$1.53` -> `$2.65 – $3.22` (nearly 2x revenue on existing traffic)

### Deterministic Split (0 CLS, 0 Flicker)
Implemented in `src/lib/ads.ts` via `getAdExperimentVariant(slug)` (FNV-1a hash of the tool slug -> deterministic 50/50 static assignment):

| Arm | Assignment | Slot 1 (`toolMidBanner`) | Slot 2 (`inArticle1`) | Slot 3 (`toolBottomBanner`) | Max Slots |
|---|---|---|---|---|---:|
| **Variant A (Control)** | 50% of tool slugs | After `Quick Summary` + `Specifications` | After `How to Use` | Directly above `FAQ` | `<= 3` |
| **Variant B (Treatment)** | 50% of tool slugs | Directly after `Quick Summary` (buffered from tool stage) | After `How to Use` | Directly after `Article` + `ToolCTA` | `<= 3` |

### Policy & Shared-Account Guardrails (Non-Negotiable)
Because `ca-pub-4675079345370949` is shared with `evidebus.com` (~93% of earnings):
- **Hostname Allowlist**: `toolkitgen.com` and `www.toolkitgen.com` only (enforced in `BaseLayout.astro`, `AdSlot.astro`, and verified in `src/lib/ads.test.ts`).
- **Zero-Ad Exclusions**: 0 ad scripts / 0 slots on `/404`, `/arcade/*`, `/hubs/*`, `/category/*`, `/sitemap`, `/tool`, legal/support pages, `noindex` pages, thin pages (`< 300` words), and safety tools (`seizure_flash_check`, `cpr_metronome_bpm`, `iv_drip_rate_tapper`).
- **Control Separation**: Sticky desktop sidebar stays strictly ad-free; no ad ever sits inside or adjacent to interactive inputs, cameras, sliders, or primary CTA buttons.
- **No Auto-Refresh / No Click Prompts**: Neutral `"Advertisement"` label shown only when `data-ad-status="filled"`; zero timer-based ad reloads.

### Measurement & Stop Rules
- **Telemetry**: `AdSlot.astro` emits a consent-gated (`analytics === true`) GA4 event `ad_slot_viewable` (`slot_key`, `ad_variant`, `ad_position`) only after a filled slot stays `>= 50%` visible for `>= 1000ms` (IAB Active View standard).
- **Minimum Runtime**: 14 full days AND `>= 1,500` AdSense page views per arm (or 28 days max).
- **Promotion Rule**: Roll out Variant B to 100% if Variant B beats Variant A on Page RPM by `>= +12%` AND Active View viewability is `>= 73%` AND CTR remains `<= 3.0%` AND CLS `< 0.05`.
- **Immediate Abort / Rollback Rule**: Revert immediately if either arm shows **CTR > 3.0%** (accidental click risk), **viewability < 65%**, or **CLS >= 0.10** on mobile.
- **Rollback**: In `src/lib/ads.ts`, change `getAdExperimentVariant()` to `return 'A';` and redeploy.

---

## 2. Architecture Recommendation: `blog.toolkitgen.com` vs `/guide/*`

### Finding
The repository contains a legacy `/blog/` directory with **169 raw HTML tool-guide drafts** (currently unbuilt / not routed by Astro). Many cover the exact same primary keywords as existing live tool pages (e.g., `blog/visual_acuity_snellen_blog.html` vs `https://toolkitgen.com/tool/visual_acuity_snellen`).

### Recommendation: **Do NOT launch `blog.toolkitgen.com`**
Keep all editorial and diagnostic content on the apex domain under `https://toolkitgen.com/guide/*`.

### Rationale
1. **Authority Consolidation**: Subdomains are treated by Google as separate properties for crawl budget and link equity; publishing on `/guide/*` strengthens the main `toolkitgen.com` domain directly.
2. **Zero Keyword Cannibalization**: Bulk-publishing 169 overlapping tool guides would directly cannibalize the 128 `/tool/*` pages that already contain 600–1,400 words of technical documentation, Quick Summaries, HowTo steps, and FAQs.
3. **Shared AdSense Safety**: Bulk-importing 169 templated HTML drafts risks triggering AdSense "Low Value Content" / scaled-content quality filters, which would threaten `evidebus.com` on the shared AdSense publisher account.
4. **Right Way to Use `/blog/*.html`**: Treat `/blog/*.html` as private reference notes. Publish **3–5 new `/guide/*` articles per month** ONLY for verified GSC query gaps (`>= 20` monthly impressions, distinct symptom/comparison intent not already served by a `/tool/*` page), and selectively fold unique diagnostic explanations or FAQs into existing under-performing `/tool/*` pages.
