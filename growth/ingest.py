#!/usr/bin/env python3
"""
Phase B - Local Data Ingestion Layer for toolkitgen.com Growth Engine.

Reads:
  - qa/manifest.json (reused from QA pass)
  - src/content/tools/*.json, src/content/guides/*.json, src/content/hubs/*.json
  - dist/**/*.html (actual built internal link graph + word counts + ad slot counts)
  - growth/data/baseline_snapshot.json
  - Optional local CSV drops in growth/data/:
      adsense_pages.csv, gsc_pages.csv, gsc_queries.csv, ga4_pages.csv, ahrefs_pages.csv

Writes:
  - growth/state.json

Zero database calls. Pure Python 3 stdlib (no pandas dependency required).
"""

from __future__ import annotations

import csv
import datetime as dt
import json
import re
from collections import defaultdict
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
GROWTH_DIR = ROOT / "growth"
DATA_DIR = GROWTH_DIR / "data"
DIST_DIR = ROOT / "dist"

HIGH_VALUE_CLUSTERS = {
    "vision-optometry": "vision_health",
    "wellness-biofeedback": "vision_health",
    "audio-sound": "audio",
    "display-screen": "display",
    "hardware-diagnostics": "hardware",
    "gaming-input": "gaming",
    "camera-sensor": "camera_sensor",
    "developer-data": "developer",
    "crypto-security": "security",
    "system-network": "network",
    "productivity-utility": "productivity",
    "brain-cognition": "cognition",
    "everyday-fun": "everyday",
}

LEGACY_CATEGORY_MAP = {
    "games & interactive": "gaming-input",
    "input / peripherals": "gaming-input",
    "display / graphics": "display-screen",
    "developer / security": "crypto-security",
    "hardware / storage": "hardware-diagnostics",
}

EXCLUDED_AD_TOOLS = {
    "seizure_flash_check",
    "cpr_metronome_bpm",
    "iv_drip_rate_tapper",
}


def canonical_category_slug(raw: str) -> str:
    norm = (raw or "").strip().lower()
    if norm in LEGACY_CATEGORY_MAP:
        return LEGACY_CATEGORY_MAP[norm]
    slug = re.sub(r"[^a-z0-9]+", "-", norm).strip("-")
    return slug or "productivity-utility"


def normalize_url_path(raw: str) -> str:
    if not raw:
        return ""
    val = raw.strip()
    if val.startswith("http://") or val.startswith("https://"):
        parsed = urlparse(val)
        val = parsed.path or "/"
    val = val.split("#")[0].split("?")[0]
    val = re.sub(r"\.html$", "", val, flags=re.IGNORECASE)
    if val != "/" and val.endswith("/"):
        val = val[:-1]
    if not val.startswith("/"):
        val = "/" + val
    return val


def parse_number(val: Any, default: float = 0.0) -> float:
    if val is None:
        return default
    s = str(val).strip()
    if not s or s.lower() in {"na", "n/a", "--", "nan"}:
        return default
    s = s.replace("$", "").replace(",", "").replace("%", "").strip()
    try:
        return float(s)
    except ValueError:
        return default


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        rows = []
        for row in reader:
            cleaned = {
                (k or "").strip().lower(): (v or "").strip()
                for k, v in row.items()
                if k is not None
            }
            if any(cleaned.values()):
                rows.append(cleaned)
        return rows


def pick_col(row: dict[str, str], candidates: list[str]) -> str:
    for c in candidates:
        if c in row and row[c] != "":
            return row[c]
    for k, v in row.items():
        for c in candidates:
            if c in k and v != "":
                return v
    return ""


def scan_dist_link_graph() -> dict[str, dict[str, Any]]:
    """Scan built HTML in dist/ for exact internal inlinks, outlinks, and manual ad slots."""
    stats: dict[str, dict[str, Any]] = {}
    if not DIST_DIR.exists():
        return stats

    inlinks: dict[str, set[str]] = defaultdict(set)
    outlinks: dict[str, set[str]] = defaultdict(set)
    ad_slots: dict[str, int] = defaultdict(int)
    html_word_counts: dict[str, int] = {}

    href_re = re.compile(r'<a\b[^>]*\bhref=["\'](/[^"\'#?]*)(?:[?#][^"\']*)?["\']', re.I)
    ad_re = re.compile(r'class=["\'][^"\']*adsbygoogle[^"\']*["\']', re.I)

    for html_file in DIST_DIR.rglob("*.html"):
        rel = html_file.relative_to(DIST_DIR).as_posix()
        if rel.startswith("mywot"):
            continue
        if rel == "index.html":
            route = "/"
        elif rel.endswith("/index.html"):
            route = "/" + rel[: -len("/index.html")]
        else:
            route = "/" + rel[: -len(".html")]

        text = html_file.read_text(encoding="utf-8", errors="ignore")
        ad_slots[route] = len(ad_re.findall(text))

        # Approximate visible text words inside <main>
        main_match = re.search(r"<main\b[^>]*>(.*?)</main>", text, re.S | re.I)
        body_fragment = main_match.group(1) if main_match else text
        body_fragment = re.sub(r"<script\b[^>]*>.*?</script>", " ", body_fragment, flags=re.S | re.I)
        body_fragment = re.sub(r"<style\b[^>]*>.*?</style>", " ", body_fragment, flags=re.S | re.I)
        plain = re.sub(r"<[^>]+>", " ", body_fragment)
        html_word_counts[route] = len(plain.split())

        for m in href_re.finditer(text):
            target = normalize_url_path(m.group(1))
            if not target or target == route:
                continue
            if target.startswith("/assets/") or target.startswith("/_astro/"):
                continue
            outlinks[route].add(target)
            inlinks[target].add(route)

    all_routes = set(html_word_counts.keys())
    for route in all_routes:
        # Exclude /sitemap from editorial inlink count so we see true editorial/nav link equity
        editorial_in = {src for src in inlinks.get(route, set()) if src not in {"/sitemap"}}
        stats[route] = {
            "inlinks_total": len(inlinks.get(route, set())),
            "inlinks_editorial": len(editorial_in),
            "outlinks_internal": len(outlinks.get(route, set())),
            "manual_ad_slots": ad_slots.get(route, 0),
            "rendered_word_count": html_word_counts.get(route, 0),
        }
    return stats


def build_state() -> dict[str, Any]:
    baseline_path = DATA_DIR / "baseline_snapshot.json"
    baseline = json.loads(baseline_path.read_text(encoding="utf-8")) if baseline_path.exists() else {}

    manifest_path = ROOT / "qa" / "manifest.json"
    manifest_raw = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else []
    manifest_tools = manifest_raw if isinstance(manifest_raw, list) else manifest_raw.get("tools", [])
    manifest_by_slug = {
        t.get("slug", t.get("id", "")): t
        for t in manifest_tools
        if isinstance(t, dict)
    }

    dist_stats = scan_dist_link_graph()
    pages: dict[str, dict[str, Any]] = {}

    # 1. Load all 128 standalone tools
    tools_dir = ROOT / "src" / "content" / "tools"
    for f in sorted(tools_dir.glob("*.json")):
        slug = f.stem
        obj = json.loads(f.read_text(encoding="utf-8"))
        url = f"/tool/{slug}"
        cat_slug = canonical_category_slug(obj.get("category", ""))
        m_info = manifest_by_slug.get(slug, {})
        d_info = dist_stats.get(url, {})
        article_plain = re.sub(r"<[^>]+>", " ", obj.get("articleHtml", "") or "")
        faq_plain = " ".join(f"{x.get('q', '')} {x.get('a', '')}" for x in obj.get("faq", []) or [])
        qa_plain = re.sub(r"<[^>]+>", " ", obj.get("quickAnswer", "") or "")
        content_words = len(f"{qa_plain} {article_plain} {faq_plain}".split())

        pages[url] = {
            "url": url,
            "page_type": "tool",
            "slug": slug,
            "title": obj.get("title", slug),
            "category_raw": obj.get("category", ""),
            "category_slug": cat_slug,
            "cluster": HIGH_VALUE_CLUSTERS.get(cat_slug, "other"),
            "featured": bool(obj.get("featured", False)),
            "noindex": bool(obj.get("noindex", False)),
            "ad_excluded_safety": slug in EXCLUDED_AD_TOOLS,
            "date_modified": obj.get("dateModified", ""),
            "content_word_count": m_info.get("wordCount", content_words),
            "faq_count": len(obj.get("faq", []) or []),
            "required_apis": m_info.get("requiredApis", []),
            "inlinks_total": d_info.get("inlinks_total", 0),
            "inlinks_editorial": d_info.get("inlinks_editorial", 0),
            "outlinks_internal": d_info.get("outlinks_internal", 0),
            "manual_ad_slots": d_info.get("manual_ad_slots", 0),
            "adsense": {},
            "gsc": {},
            "ga4": {},
            "ahrefs": {},
        }

    # 2. Load all 27 guides
    guides_dir = ROOT / "src" / "content" / "guides"
    if guides_dir.exists():
        for f in sorted(guides_dir.glob("*.json")):
            obj = json.loads(f.read_text(encoding="utf-8"))
            slug = obj.get("slug", f.stem)
            url = f"/guide/{slug}"
            cat_slug = canonical_category_slug(obj.get("hubSlug") or obj.get("category", ""))
            d_info = dist_stats.get(url, {})
            article_plain = re.sub(r"<[^>]+>", " ", obj.get("articleHtml", "") or "")
            qa_plain = re.sub(r"<[^>]+>", " ", obj.get("quickAnswer", "") or "")
            faq_plain = " ".join(f"{x.get('q', '')} {x.get('a', '')}" for x in obj.get("faq", []) or [])
            content_words = len(f"{qa_plain} {article_plain} {faq_plain}".split())

            pages[url] = {
                "url": url,
                "page_type": "guide",
                "slug": slug,
                "title": obj.get("title", slug),
                "category_raw": obj.get("category", ""),
                "category_slug": cat_slug,
                "cluster": HIGH_VALUE_CLUSTERS.get(cat_slug, "other"),
                "featured": False,
                "noindex": False,
                "ad_excluded_safety": False,
                "date_modified": obj.get("dateModified", ""),
                "content_word_count": content_words,
                "faq_count": len(obj.get("faq", []) or []),
                "related_tools": obj.get("relatedTools", []),
                "inlinks_total": d_info.get("inlinks_total", 0),
                "inlinks_editorial": d_info.get("inlinks_editorial", 0),
                "outlinks_internal": d_info.get("outlinks_internal", 0),
                "manual_ad_slots": d_info.get("manual_ad_slots", 0),
                "adsense": {},
                "gsc": {},
                "ga4": {},
                "ahrefs": {},
            }

    # 3. Load canonical categories & hubs
    for cat_slug, cluster in HIGH_VALUE_CLUSTERS.items():
        url = f"/category/{cat_slug}"
        d_info = dist_stats.get(url, {})
        pages[url] = {
            "url": url,
            "page_type": "category",
            "slug": cat_slug,
            "title": cat_slug,
            "category_slug": cat_slug,
            "cluster": cluster,
            "noindex": False,
            "ad_excluded_safety": True,
            "content_word_count": d_info.get("rendered_word_count", 0),
            "inlinks_total": d_info.get("inlinks_total", 0),
            "inlinks_editorial": d_info.get("inlinks_editorial", 0),
            "outlinks_internal": d_info.get("outlinks_internal", 0),
            "manual_ad_slots": d_info.get("manual_ad_slots", 0),
            "adsense": {},
            "gsc": {},
            "ga4": {},
            "ahrefs": {},
        }

    for core_url in ["/", "/tool", "/hubs/gaming"]:
        d_info = dist_stats.get(core_url, {})
        pages[core_url] = {
            "url": core_url,
            "page_type": "hub" if core_url.startswith("/hubs/") else "core",
            "slug": core_url.strip("/") or "home",
            "title": core_url,
            "category_slug": "gaming-input" if core_url == "/hubs/gaming" else "core",
            "cluster": "gaming" if core_url == "/hubs/gaming" else "core",
            "noindex": False,
            "ad_excluded_safety": core_url != "/",
            "content_word_count": d_info.get("rendered_word_count", 0),
            "inlinks_total": d_info.get("inlinks_total", 0),
            "inlinks_editorial": d_info.get("inlinks_editorial", 0),
            "outlinks_internal": d_info.get("outlinks_internal", 0),
            "manual_ad_slots": d_info.get("manual_ad_slots", 0),
            "adsense": {},
            "gsc": {},
            "ga4": {},
            "ahrefs": {},
        }

    # 4. Ingest optional CSV drops from growth/data/
    sources_present = ["qa/manifest.json", "src/content/*", "growth/data/baseline_snapshot.json"]
    if dist_stats:
        sources_present.append("dist/*.html (live link graph)")
    missing_sources = []

    adsense_rows = read_csv_rows(DATA_DIR / "adsense_pages.csv")
    if adsense_rows:
        sources_present.append("growth/data/adsense_pages.csv")
        for r in adsense_rows:
            u = normalize_url_path(pick_col(r, ["page url", "url", "page"]))
            if u in pages:
                pages[u]["adsense"] = {
                    "page_views": parse_number(pick_col(r, ["page views", "pageviews"])),
                    "impressions": parse_number(pick_col(r, ["impressions"])),
                    "page_rpm": parse_number(pick_col(r, ["page rpm"])),
                    "impression_rpm": parse_number(pick_col(r, ["impression rpm"])),
                    "viewability_pct": parse_number(pick_col(r, ["active view viewable", "viewability"])),
                    "ctr_pct": parse_number(pick_col(r, ["ctr", "page ctr"])),
                    "earnings_usd": parse_number(pick_col(r, ["estimated earnings", "earnings", "revenue"])),
                }
    else:
        missing_sources.append("growth/data/adsense_pages.csv")

    gsc_page_rows = read_csv_rows(DATA_DIR / "gsc_pages.csv")
    if gsc_page_rows:
        sources_present.append("growth/data/gsc_pages.csv")
        for r in gsc_page_rows:
            u = normalize_url_path(pick_col(r, ["top pages", "page", "url"]))
            if u in pages:
                pages[u]["gsc"] = {
                    "clicks": parse_number(pick_col(r, ["clicks"])),
                    "impressions": parse_number(pick_col(r, ["impressions"])),
                    "ctr_pct": parse_number(pick_col(r, ["ctr"])),
                    "position": parse_number(pick_col(r, ["position"])),
                }
    else:
        missing_sources.append("growth/data/gsc_pages.csv")

    gsc_queries_rows = read_csv_rows(DATA_DIR / "gsc_queries.csv")
    queries = []
    if gsc_queries_rows:
        sources_present.append("growth/data/gsc_queries.csv")
        for r in gsc_queries_rows:
            q = pick_col(r, ["top queries", "query"])
            if not q:
                continue
            queries.append({
                "query": q,
                "page": normalize_url_path(pick_col(r, ["page", "url"])),
                "clicks": parse_number(pick_col(r, ["clicks"])),
                "impressions": parse_number(pick_col(r, ["impressions"])),
                "ctr_pct": parse_number(pick_col(r, ["ctr"])),
                "position": parse_number(pick_col(r, ["position"])),
            })
    else:
        missing_sources.append("growth/data/gsc_queries.csv")

    ga4_rows = read_csv_rows(DATA_DIR / "ga4_pages.csv")
    if ga4_rows:
        sources_present.append("growth/data/ga4_pages.csv")
        for r in ga4_rows:
            u = normalize_url_path(pick_col(r, ["page path", "url", "page"]))
            if u in pages:
                pages[u]["ga4"] = {
                    "views": parse_number(pick_col(r, ["views", "screenpageviews"])),
                    "users": parse_number(pick_col(r, ["active users", "users"])),
                    "avg_engagement_sec": parse_number(pick_col(r, ["average engagement time", "engagement"])),
                }
    else:
        missing_sources.append("growth/data/ga4_pages.csv")

    ahrefs_rows = read_csv_rows(DATA_DIR / "ahrefs_pages.csv")
    if ahrefs_rows:
        sources_present.append("growth/data/ahrefs_pages.csv")
        for r in ahrefs_rows:
            u = normalize_url_path(pick_col(r, ["url", "page"]))
            if u in pages:
                pages[u]["ahrefs"] = {
                    "status": int(parse_number(pick_col(r, ["http status code", "status"]), 200)),
                    "organic_traffic": parse_number(pick_col(r, ["organic traffic", "traffic"])),
                    "ref_domains": parse_number(pick_col(r, ["referring domains", "ref domains"])),
                    "inlinks": parse_number(pick_col(r, ["inlinks"])),
                }
    else:
        missing_sources.append("growth/data/ahrefs_pages.csv")

    state = {
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "baseline": baseline,
        "data_sources_present": sources_present,
        "missing_sources": missing_sources,
        "summary": {
            "total_tracked_urls": len(pages),
            "tools_count": sum(1 for p in pages.values() if p["page_type"] == "tool"),
            "guides_count": sum(1 for p in pages.values() if p["page_type"] == "guide"),
            "categories_count": sum(1 for p in pages.values() if p["page_type"] == "category"),
            "orphan_or_underlinked_count": sum(
                1
                for p in pages.values()
                if p["page_type"] in {"tool", "guide"} and p["inlinks_editorial"] <= 2
            ),
            "queries_count": len(queries),
        },
        "pages": pages,
        "queries": queries,
    }

    GROWTH_DIR.mkdir(parents=True, exist_ok=True)
    out_path = GROWTH_DIR / "state.json"
    out_path.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
    print(
        f"growth/ingest.py OK: {state['summary']['total_tracked_urls']} URLs "
        f"({state['summary']['tools_count']} tools, {state['summary']['guides_count']} guides), "
        f"{state['summary']['orphan_or_underlinked_count']} under-linked (<=2 editorial inlinks), "
        f"wrote {out_path.relative_to(ROOT)}"
    )
    return state


if __name__ == "__main__":
    build_state()
