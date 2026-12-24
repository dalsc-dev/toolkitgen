# Growth Data Drop Zone (`growth/data/`)

Drop local CSV exports here to feed `growth/ingest.py`, `growth/model.py`, and `growth/decide.py`.
No Neon production queries are ever run; all modeling is 100% local and read-only.

## Supported CSV Filenames

| File | Source | Expected Columns (flexible header matching) |
|---|---|---|
| `adsense_pages.csv` | Google AdSense -> Reports -> Pages | `Page URL` (or `url`), `Page views`, `Impressions`, `Page RPM`, `Impression RPM`, `Active View Viewable`, `CTR`, `Estimated earnings` |
| `gsc_pages.csv` | Google Search Console -> Performance -> Pages | `Top pages` (or `url`), `Clicks`, `Impressions`, `CTR`, `Position` |
| `gsc_queries.csv` | Google Search Console -> Performance -> Queries | `Top queries` (or `query`), `Page` (optional), `Clicks`, `Impressions`, `CTR`, `Position` |
| `ga4_pages.csv` | GA4 -> Engagement -> Pages and screens | `Page path` (or `url`), `Views`, `Active users`, `Average engagement time` |
| `ahrefs_pages.csv` | Ahrefs Site Audit / Top Pages export | `URL`, `HTTP status code`, `Organic traffic`, `Referring domains`, `Inlinks` |

## Run Pipeline

```bash
npm run growth:run
```

This updates `growth/state.json`, `growth/model_output.json`, and `growth/decisions.md`.
