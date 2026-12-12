-- Parameterized Batched Neon Postgres Update for Batch 3 (10 Tier B Vision/Audio/Display Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via content_prev + version
-- Slugs: amsler_grid_macular, color_blindness_sim, contrast_sensitivity_function, duochrome_vision_balance, hearing_audiogram_test, tinnitus_frequency_matcher, hearing_age_test, audio_latency_loopback, monitor_gamma_calibrator, display_color_gamut_visualizer

ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS content_prev TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS optimized_at TIMESTAMPTZ;

-- Parameterized batched update for Batch 3 (bind $1..$6 arrays of length 10)
UPDATE tools AS t
SET
  content_prev     = t.content,
  version          = COALESCE(t.version, 1) + 1,
  meta_title       = u.meta_title,
  meta_description = u.meta_description,
  content          = u.content,
  faq_json         = u.faq_json::jsonb,
  schema_json      = u.schema_json::jsonb,
  updated_at       = NOW(),
  optimized_at     = NOW()
FROM UNNEST(
  $1::text[],   -- slug
  $2::text[],   -- meta_title
  $3::text[],   -- meta_description
  $4::text[],   -- content (answer_block + article_html)
  $5::text[],   -- faq_json
  $6::text[]    -- schema_json
) AS u(slug, meta_title, meta_description, content, faq_json, schema_json)
WHERE t.slug = u.slug;

-- Rollback query (restores previous content & decrements version for Batch 3 slugs):
-- UPDATE tools
-- SET content = content_prev, version = GREATEST(version - 1, 1), updated_at = NOW()
-- WHERE slug = ANY($1::text[]) AND content_prev IS NOT NULL;
