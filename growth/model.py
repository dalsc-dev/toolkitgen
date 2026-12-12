#!/usr/bin/env python3
"""
Phase B - Revenue Sensitivity & Page Opportunity Model for toolkitgen.com.

Revenue Identity:
  monthly_revenue = adsense_page_views * impressions_per_page * impression_rpm / 1000
  (equivalently: adsense_page_views * page_rpm / 1000)

Enforces:
  - SEO Change Guard: pages ranking pos 1-10 with >= 20 impressions/30d are PROTECTED
    (never rewrite URL, title keyword, or H1 keyword).
  - AdSense Policy Guard: flag CTR > 3.0% (shared account with evidebus.com) and
    RPM < $0.50 (non-monetizing traffic guard).
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
GROWTH_DIR = ROOT / "growth"

# Strategic cluster weights (Vision/Health & Audio are proven high-intent / high-RPM verticals)
CLUSTER_WEIGHTS = {
    "vision_health": 1.35,
    "audio": 1.25,
    "display": 1.15,
    "hardware": 1.15,
    "gaming": 1.10,
    "developer": 1.15,
    "security": 1.10,
    "camera_sensor": 1.05,
    "network": 1.05,
    "productivity": 1.00,
    "cognition": 0.90,
    "everyday": 0.85,
}


def calc_monthly_revenue(page_views: float, imp_per_page: float, imp_rpm: float) -> float:
    return round((page_views * imp_per_page * imp_rpm) / 1000.0, 2)


def calc_page_rpm(imp_per_page: float, imp_rpm: float) -> float:
    return round(imp_per_page * imp_rpm, 2)


def evaluate_seo_guard(page: dict[str, Any]) -> str:
    gsc = page.get("gsc") or {}
    pos = float(gsc.get("position", 0) or 0)
    imps = float(gsc.get("impressions", 0) or 0)
    if 0 < pos <= 10.0 and imps >= 20.0:
        return "PROTECTED"
    return "ELIGIBLE"


def evaluate_policy_flags(page: dict[str, Any], targets: dict[str, Any]) -> list[str]:
    flags: list[str] = []
    ads = page.get("adsense") or {}
    ctr = float(ads.get("ctr_pct", 0) or 0)
    rpm = float(ads.get("page_rpm", 0) or 0)
    pvs = float(ads.get("page_views", 0) or 0)

    if ctr > float(targets.get("max_safe_ctr_pct", 3.0)):
        flags.append(f"HIGH_CTR_POLICY_CHECK ({ctr:.2f}% > 3.0% - inspect ad spacing immediately)")
    if pvs >= 50 and 0 < rpm < float(targets.get("min_monetizing_rpm_usd", 0.5)):
        flags.append(f"LOW_RPM_NON_MONETIZING (${rpm:.2f} < $0.50 - deprioritize growth investment)")
    if page.get("ad_excluded_safety"):
        flags.append("AD_EXCLUDED_SAFETY_OR_HUB")
    if page.get("page_type") in {"tool", "guide"} and int(page.get("content_word_count", 0)) < 300:
        flags.append("THIN_CONTENT_NO_ADS (<300 words)")
    return flags


def run_model(state: dict[str, Any] | None = None) -> dict[str, Any]:
    if state is None:
        state_path = GROWTH_DIR / "state.json"
        if not state_path.exists():
            raise FileNotFoundError("growth/state.json not found. Run `python3 growth/ingest.py` first.")
        state = json.loads(state_path.read_text(encoding="utf-8"))

    baseline = state.get("baseline", {})
    ads = baseline.get("adsense", {})
    targets = baseline.get("targets", {})

    cur_pvs = float(ads.get("adsense_page_views", 2928))
    cur_ipp = float(ads.get("impressions_per_page", 1.06))
    cur_irpm = float(ads.get("impression_rpm_usd", 1.44))
    cur_prpm = calc_page_rpm(cur_ipp, cur_irpm)
    cur_rev = calc_monthly_revenue(cur_pvs, cur_ipp, cur_irpm)
    target_rev = float(ads.get("target_monthly_revenue_usd", 50.0))

    # Build sensitivity scenarios to $50/mo
    scenarios = [
        {
            "name": "Baseline (Current 30d)",
            "page_views": int(cur_pvs),
            "impressions_per_page": cur_ipp,
            "impression_rpm_usd": cur_irpm,
            "page_rpm_usd": cur_prpm,
            "projected_monthly_usd": cur_rev,
            "gap_to_50_usd": round(target_rev - cur_rev, 2),
        },
        {
            "name": "Phase C Monetization Only (Same Traffic)",
            "page_views": int(cur_pvs),
            "impressions_per_page": 2.15,
            "impression_rpm_usd": 1.50,
            "page_rpm_usd": calc_page_rpm(2.15, 1.50),
            "projected_monthly_usd": calc_monthly_revenue(cur_pvs, 2.15, 1.50),
            "gap_to_50_usd": round(target_rev - calc_monthly_revenue(cur_pvs, 2.15, 1.50), 2),
        },
        {
            "name": "Target Path (Conservative RPM $2.65 x 19,000 PVs)",
            "page_views": 19000,
            "impressions_per_page": 2.00,
            "impression_rpm_usd": 1.33,
            "page_rpm_usd": calc_page_rpm(2.00, 1.33),
            "projected_monthly_usd": calc_monthly_revenue(19000, 2.00, 1.33),
            "gap_to_50_usd": round(target_rev - calc_monthly_revenue(19000, 2.00, 1.33), 2),
        },
        {
            "name": "Target Path (Balanced RPM $3.22 x 15,600 PVs)",
            "page_views": 15600,
            "impressions_per_page": 2.15,
            "impression_rpm_usd": 1.50,
            "page_rpm_usd": calc_page_rpm(2.15, 1.50),
            "projected_monthly_usd": calc_monthly_revenue(15600, 2.15, 1.50),
            "gap_to_50_usd": round(target_rev - calc_monthly_revenue(15600, 2.15, 1.50), 2),
        },
        {
            "name": "Stretch Path (RPM $3.50 x 18,000 PVs)",
            "page_views": 18000,
            "impressions_per_page": 2.33,
            "impression_rpm_usd": 1.50,
            "page_rpm_usd": calc_page_rpm(2.33, 1.50),
            "projected_monthly_usd": calc_monthly_revenue(18000, 2.33, 1.50),
            "gap_to_50_usd": round(target_rev - calc_monthly_revenue(18000, 2.33, 1.50), 2),
        },
    ]

    # Score every content page (tools & guides)
    scored_pages: list[dict[str, Any]] = []
    policy_alerts: list[dict[str, Any]] = []
    striking_distance: list[dict[str, Any]] = []
    underlinked_high_value: list[dict[str, Any]] = []

    for url, page in state.get("pages", {}).items():
        if page.get("noindex") or page.get("page_type") not in {"tool", "guide"}:
            continue

        guard = evaluate_seo_guard(page)
        flags = evaluate_policy_flags(page, targets)
        if any(f.startswith("HIGH_CTR") or f.startswith("LOW_RPM") for f in flags):
            policy_alerts.append({"url": url, "flags": flags})

        cluster_w = CLUSTER_WEIGHTS.get(page.get("cluster", "other"), 0.9)
        words = int(page.get("content_word_count", 0))
        inlinks = int(page.get("inlinks_editorial", 0))
        manual_slots = int(page.get("manual_ad_slots", 0))
        gsc = page.get("gsc") or {}
        pos = float(gsc.get("position", 0) or 0)
        gsc_imps = float(gsc.get("impressions", 0) or 0)

        # Striking-distance candidate (GSC pos 4-20 with >= 20 impressions)
        is_striking = 4.0 <= pos <= 20.0 and gsc_imps >= 20.0
        if is_striking:
            striking_distance.append({
                "url": url,
                "position": pos,
                "impressions": gsc_imps,
                "clicks": float(gsc.get("clicks", 0) or 0),
                "seo_guard": guard,
                "cluster": page.get("cluster"),
                "inlinks_editorial": inlinks,
            })

        # Under-linked opportunity (<= 3 editorial inlinks on a monetizable >= 300w page)
        monetizable = (not page.get("ad_excluded_safety")) and words >= 300
        link_deficit = max(0, 6 - inlinks)
        faq_gap = 1.0 if int(page.get("faq_count", 0)) < 4 else 0.0
        slot_gap = max(0, 3 - manual_slots) if (monetizable and words >= 500) else 0

        opportunity_score = round(
            cluster_w * (
                (link_deficit * 8.0)
                + (15.0 if is_striking else 0.0)
                + (min(gsc_imps, 2000) / 100.0)
                + (slot_gap * 6.0)
                + (faq_gap * 5.0)
                + (5.0 if page.get("featured") else 0.0)
            ),
            2,
        )

        record = {
            "url": url,
            "page_type": page.get("page_type"),
            "slug": page.get("slug"),
            "cluster": page.get("cluster"),
            "category_slug": page.get("category_slug"),
            "content_word_count": words,
            "inlinks_editorial": inlinks,
            "manual_ad_slots": manual_slots,
            "seo_guard": guard,
            "monetizable": monetizable,
            "policy_flags": flags,
            "opportunity_score": opportunity_score,
        }
        scored_pages.append(record)

        if monetizable and inlinks <= 3:
            underlinked_high_value.append(record)

    scored_pages.sort(key=lambda x: (-x["opportunity_score"], x["inlinks_editorial"], x["url"]))
    underlinked_high_value.sort(key=lambda x: (-x["opportunity_score"], x["inlinks_editorial"], x["url"]))
    striking_distance.sort(key=lambda x: (-x["impressions"], x["position"]))

    # Cluster rollups
    cluster_summary: dict[str, dict[str, Any]] = {}
    for p in scored_pages:
        c = p["cluster"]
        if c not in cluster_summary:
            cluster_summary[c] = {
                "cluster": c,
                "weight": CLUSTER_WEIGHTS.get(c, 0.9),
                "pages": 0,
                "tools": 0,
                "guides": 0,
                "avg_inlinks": 0.0,
                "underlinked_pages": 0,
                "monetizable_pages": 0,
            }
        cs = cluster_summary[c]
        cs["pages"] += 1
        cs["tools"] += 1 if p["page_type"] == "tool" else 0
        cs["guides"] += 1 if p["page_type"] == "guide" else 0
        cs["avg_inlinks"] += p["inlinks_editorial"]
        cs["underlinked_pages"] += 1 if p["inlinks_editorial"] <= 3 else 0
        cs["monetizable_pages"] += 1 if p["monetizable"] else 0

    for cs in cluster_summary.values():
        if cs["pages"] > 0:
            cs["avg_inlinks"] = round(cs["avg_inlinks"] / cs["pages"], 2)

    output = {
        "generated_at": state.get("generated_at"),
        "baseline_metrics": {
            "monthly_revenue_usd": cur_rev,
            "target_monthly_revenue_usd": target_rev,
            "revenue_multiplier_needed": round(target_rev / max(cur_rev, 0.01), 2),
            "adsense_page_views": cur_pvs,
            "impressions_per_page": cur_ipp,
            "impression_rpm_usd": cur_irpm,
            "page_rpm_usd": cur_prpm,
            "viewability_pct": float(ads.get("viewability_pct", 69.7)),
            "ctr_pct": float(ads.get("ctr_pct", 2.2)),
            "cpc_usd": float(ads.get("cpc_usd", 0.067)),
        },
        "scenarios": scenarios,
        "milestones": baseline.get("milestones", []),
        "policy_alerts": policy_alerts,
        "striking_distance_count": len(striking_distance),
        "striking_distance_top": striking_distance[:25],
        "underlinked_high_value_top": underlinked_high_value[:30],
        "cluster_summary": sorted(
            cluster_summary.values(),
            key=lambda x: (-x["weight"], -x["underlinked_pages"]),
        ),
        "top_opportunities": scored_pages[:30],
    }

    out_path = GROWTH_DIR / "model_output.json"
    out_path.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(
        f"growth/model.py OK: baseline=${cur_rev}/mo -> target=${target_rev}/mo "
        f"({output['baseline_metrics']['revenue_multiplier_needed']}x), "
        f"underlinked_high_value={len(underlinked_high_value)}, "
        f"striking_distance={len(striking_distance)}, policy_alerts={len(policy_alerts)}"
    )
    return output


if __name__ == "__main__":
    run_model()
