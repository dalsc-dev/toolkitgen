#!/usr/bin/env python3
"""
Phase B - Dynamic Growth Decision Engine for toolkitgen.com.

Reads:
  - growth/state.json
  - growth/model_output.json

Writes:
  - growth/decisions.md

Dynamically prioritizes the highest-leverage policy-safe next actions in batches of <= 10 URLs
while honoring the SEO Change Guard and shared-account AdSense safety boundaries.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
GROWTH_DIR = ROOT / "growth"
MAX_BATCH_URLS = 10


def generate_decisions(
    state: dict[str, Any] | None = None,
    model: dict[str, Any] | None = None,
) -> str:
    if state is None:
        state = json.loads((GROWTH_DIR / "state.json").read_text(encoding="utf-8"))
    if model is None:
        model = json.loads((GROWTH_DIR / "model_output.json").read_text(encoding="utf-8"))

    bm = model["baseline_metrics"]
    missing = state.get("missing_sources", [])
    alerts = model.get("policy_alerts", [])
    striking = model.get("striking_distance_top", [])
    underlinked = model.get("underlinked_high_value_top", [])
    clusters = model.get("cluster_summary", [])

    # Decide highest-leverage lever dynamically
    monetization_gap_ipp = max(0.0, 2.0 - bm["impressions_per_page"])
    viewability_gap = max(0.0, 75.0 - bm["viewability_pct"])
    traffic_multiplier = round(15600.0 / max(bm["adsense_page_views"], 1.0), 2)

    next_actions: list[dict[str, Any]] = []

    if alerts:
        next_actions.append({
            "priority": "P0 (POLICY SAFETY)",
            "lever": "AdSense Account Protection (Shared with evidebus.com)",
            "action": f"Inspect {len(alerts)} flagged URL(s) immediately (CTR > 3.0% or RPM < $0.50).",
            "batch_urls": [a["url"] for a in alerts[:MAX_BATCH_URLS]],
        })

    if monetization_gap_ipp > 0.25 or viewability_gap > 1.0:
        next_actions.append({
            "priority": "P1 (MONETIZATION LEVER - 2x RPM)",
            "lever": f"Impressions/page {bm['impressions_per_page']:.2f} -> 2.15; Viewability {bm['viewability_pct']:.1f}% -> >=75%",
            "action": (
                "Implement Phase C policy-safe layout optimizations: strict toolkitgen.com hostname guard test, "
                "lazy IntersectionObserver ad hydration with reserved min-height (0 CLS), clear separation from "
                "tool controls, and slug-hash A/B experiment on below-summary vs mid-article placement."
            ),
            "batch_urls": ["src/components/AdSlot.astro", "src/layouts/ToolLayout.astro", "src/pages/guide/[slug].astro"],
        })

    if striking:
        eligible_striking = [s for s in striking if s["seo_guard"] == "ELIGIBLE"][:MAX_BATCH_URLS]
        protected_striking = [s for s in striking if s["seo_guard"] == "PROTECTED"][:MAX_BATCH_URLS]
        if eligible_striking:
            next_actions.append({
                "priority": "P1 (TRAFFIC LEVER - STRIKING DISTANCE GSC)",
                "lever": "Positions 11-20 with >=20 imp/30d (ELIGIBLE for title/meta/answer-block upgrades)",
                "action": "Add 40-60w GEO/AEO answer blocks, matching FAQPage schema, and contextual internal links.",
                "batch_urls": [s["url"] for s in eligible_striking],
            })
        if protected_striking:
            next_actions.append({
                "priority": "P2 (TRAFFIC LEVER - PROTECTED POS 1-10)",
                "lever": "Positions 4-10 with >=20 imp/30d (SEO GUARD: DO NOT alter URL, title keyword, or H1)",
                "action": "Boost solely via contextual inbound links from hub/sibling pages and FAQ/body depth.",
                "batch_urls": [s["url"] for s in protected_striking],
            })

    # Prioritize Vision/Health & Audio under-linked cluster batch (<= 10 URLs)
    priority_cluster_batch = [
        p for p in underlinked if p["cluster"] in {"vision_health", "audio"}
    ][:MAX_BATCH_URLS]
    if not priority_cluster_batch:
        priority_cluster_batch = underlinked[:MAX_BATCH_URLS]

    if priority_cluster_batch:
        next_actions.append({
            "priority": "P2 (INTERNAL LINKING & CLUSTER BUILD-OUT)",
            "lever": f"Lift {len(underlinked)} under-linked monetizable pages (Vision/Health & Audio priority)",
            "action": (
                "Add contextual cross-links between sibling tools and diagnostic guides, eliminate orphan/low-inlink "
                "pages (target >= 4 editorial inlinks per monetizable page), and enrich 40-60w answer blocks."
            ),
            "batch_urls": [p["url"] for p in priority_cluster_batch],
        })

    if missing:
        next_actions.append({
            "priority": "P2 (DATA COMPLETENESS)",
            "lever": f"Missing {len(missing)} CSV export(s) in growth/data/",
            "action": (
                "Drop GSC (`gsc_pages.csv`, `gsc_queries.csv`), AdSense (`adsense_pages.csv`), and GA4 (`ga4_pages.csv`) "
                "into `growth/data/` and re-run `npm run growth:run` to unlock exact page-level RPM & striking-distance targeting."
            ),
            "batch_urls": missing,
        })

    lines: list[str] = [
        "# ToolkitGen Growth Engine — Dynamic Decisions",
        "",
        f"- **Generated**: `{state.get('generated_at', '')}`",
        f"- **Current Baseline**: `${bm['monthly_revenue_usd']:.2f}/mo` (`{int(bm['adsense_page_views']):,}` PVs × `{bm['impressions_per_page']:.2f}` imp/page × `${bm['impression_rpm_usd']:.2f}` imp RPM = `${bm['page_rpm_usd']:.2f}` page RPM; viewability `{bm['viewability_pct']:.1f}%`, CTR `{bm['ctr_pct']:.2f}%`)",
        f"- **90-Day Goal**: `${bm['target_monthly_revenue_usd']:.2f}/mo` (`{bm['revenue_multiplier_needed']}x` lift: ~2x page RPM via Phase C + ~{traffic_multiplier}x AdSense page views via Phase D)",
        f"- **Data Sources Active**: {', '.join(f'`{s}`' for s in state.get('data_sources_present', []))}",
        "",
        "---",
        "",
        "## 1. Revenue Sensitivity Scenarios ($4.48/mo -> $50/mo)",
        "",
        "| Scenario | Monthly PVs | Imp / Page | Imp RPM ($) | Page RPM ($) | Projected ($/mo) | Gap to $50 |",
        "|---|---:|---:|---:|---:|---:|---:|",
    ]

    for sc in model.get("scenarios", []):
        lines.append(
            f"| {sc['name']} | {sc['page_views']:,} | {sc['impressions_per_page']:.2f} | "
            f"{sc['impression_rpm_usd']:.2f} | {sc['page_rpm_usd']:.2f} | "
            f"**${sc['projected_monthly_usd']:.2f}** | ${sc['gap_to_50_usd']:.2f} |"
        )

    lines += [
        "",
        "## 2. 90-Day Milestone Gates",
        "",
        "| Horizon | Target Revenue | Target PVs | Target Page RPM | Target Imp/Page | Target Viewability |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for ms in model.get("milestones", []):
        lines.append(
            f"| Day {ms['day']} | ${ms['revenue_usd']:.2f} | {ms['page_views']:,} | "
            f"${ms['page_rpm_usd']:.2f} | {ms['impressions_per_page']:.2f} | {ms['viewability_pct']:.1f}% |"
        )

    lines += [
        "",
        "## 3. Prioritized Next Actions (Strict <= 10 URLs / Batch)",
        "",
    ]
    for idx, act in enumerate(next_actions, 1):
        lines.append(f"### {idx}. [{act['priority']}] {act['lever']}")
        lines.append(f"- **Action**: {act['action']}")
        lines.append(f"- **Targets ({len(act['batch_urls'])})**: " + ", ".join(f"`{u}`" for u in act["batch_urls"]))
        lines.append("")

    lines += [
        "## 4. Cluster Health & Internal Link Equity (From Built `dist/` Graph)",
        "",
        "| Cluster | Weight | Pages | Tools | Guides | Monetizable | Avg Editorial Inlinks | Under-linked (<=3) |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for cs in clusters:
        lines.append(
            f"| `{cs['cluster']}` | {cs['weight']:.2f} | {cs['pages']} | {cs['tools']} | "
            f"{cs['guides']} | {cs['monetizable_pages']} | {cs['avg_inlinks']:.2f} | {cs['underlinked_pages']} |"
        )

    lines += [
        "",
        "## 5. Top 10 Under-Linked Monetizable Pages (Next Internal-Linking Batch)",
        "",
        "| URL | Type | Cluster | Words | Editorial Inlinks | Manual Ad Slots | SEO Guard | Score |",
        "|---|---|---|---:|---:|---:|---|---:|",
    ]
    for p in underlinked[:MAX_BATCH_URLS]:
        lines.append(
            f"| `{p['url']}` | {p['page_type']} | `{p['cluster']}` | {p['content_word_count']} | "
            f"{p['inlinks_editorial']} | {p['manual_ad_slots']} | {p['seo_guard']} | {p['opportunity_score']:.1f} |"
        )

    lines += [
        "",
        "## 6. Policy & SEO Safety Guardrails Active",
        "",
        "- **Shared AdSense Account (`evidebus.com` ~93% share)**: Max 3 ad units per content page (`>=300w`), 0 on arcade/404/hubs/categories/safety-excluded tools, no ads inside/adjacent to interactive tool controls, no auto-refresh on timers, no click encouragement, strict `toolkitgen.com` hostname allowlist.",
        "- **CTR Spike Guard**: Any page exceeding `3.0%` CTR triggers an automatic P0 layout review.",
        "- **Non-Monetizing Traffic Guard**: Any page with >= 50 PVs and Page RPM < `$0.50` is deprioritized from growth spend.",
        "- **SEO Change Guard**: Pages ranking positions 1–10 with >= 20 impressions/30d are locked (`PROTECTED`) against URL, title-keyword, or H1-keyword changes.",
        "",
    ]

    md = "\n".join(lines)
    out_path = GROWTH_DIR / "decisions.md"
    out_path.write_text(md, encoding="utf-8")
    print(f"growth/decide.py OK: wrote {out_path.relative_to(ROOT)} ({len(next_actions)} prioritized actions)")
    return md


if __name__ == "__main__":
    generate_decisions()
