-- Parameterized Neon Postgres DDL + Batched Upsert (Zero SELECT *)
CREATE TABLE IF NOT EXISTS tool_scores (
  slug TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  views INTEGER NOT NULL,
  revenue NUMERIC(12,4) NOT NULL,
  rpm NUMERIC(10,4) NOT NULL,
  engagement_sec NUMERIC(10,2) NOT NULL,
  reach_per_day NUMERIC(10,4) NOT NULL,
  rev_share NUMERIC(8,6) NOT NULL,
  trend NUMERIC(8,4) NOT NULL,
  intent_value NUMERIC(4,2) NOT NULL,
  score NUMERIC(8,6) NOT NULL,
  tier CHAR(1) NOT NULL,
  action TEXT NOT NULL,
  scored_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Use parameterized batches of 10 rows per query via pg / @neondatabase/serverless:
-- INSERT INTO tool_scores (slug, category, views, revenue, rpm, engagement_sec, reach_per_day, rev_share, trend, intent_value, score, tier, action, scored_at)
-- VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW()) ...
-- ON CONFLICT (slug) DO UPDATE SET
--   views = EXCLUDED.views, revenue = EXCLUDED.revenue, rpm = EXCLUDED.rpm,
--   engagement_sec = EXCLUDED.engagement_sec, reach_per_day = EXCLUDED.reach_per_day,
--   rev_share = EXCLUDED.rev_share, trend = EXCLUDED.trend, intent_value = EXCLUDED.intent_value,
--   score = EXCLUDED.score, tier = EXCLUDED.tier, action = EXCLUDED.action, scored_at = NOW();
-- Total rows: 475 across 48 batches of <=10
