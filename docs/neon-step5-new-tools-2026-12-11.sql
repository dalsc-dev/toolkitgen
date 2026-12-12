-- Parameterized Batched Neon Postgres Upsert for Step 5 (3 New High-RPM Vision & Display Sibling Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via status/archive rollback
-- Slugs: eye_dominance_test, near_vision_jaeger_chart, ppi_viewing_distance_calc

INSERT INTO tools (
  slug, title, category, meta_title, meta_description,
  content, faq_json, schema_json, status, version, updated_at, optimized_at
)
SELECT
  u.slug, u.title, u.category, u.meta_title, u.meta_description,
  u.content, u.faq_json::jsonb, u.schema_json::jsonb, 'published', 2, NOW(), NOW()
FROM UNNEST(
  $1::text[], -- slug
  $2::text[], -- title
  $3::text[], -- category
  $4::text[], -- meta_title
  $5::text[], -- meta_description
  $6::text[], -- content
  $7::text[], -- faq_json
  $8::text[]  -- schema_json
) AS u(slug, title, category, meta_title, meta_description, content, faq_json, schema_json)
ON CONFLICT (slug) DO UPDATE SET
  content_prev     = tools.content,
  version          = COALESCE(tools.version, 1) + 1,
  title            = EXCLUDED.title,
  category         = EXCLUDED.category,
  meta_title       = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  content          = EXCLUDED.content,
  faq_json         = EXCLUDED.faq_json,
  schema_json      = EXCLUDED.schema_json,
  status           = 'published',
  updated_at       = NOW(),
  optimized_at     = NOW();

-- Reversible rollback (marks Step 5 tools as draft/noindex without hard-deleting rows):
-- UPDATE tools SET status = 'draft', updated_at = NOW()
-- WHERE slug = ANY($1::text[]);
