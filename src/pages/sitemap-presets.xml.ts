import type { APIRoute } from 'astro';
import { TOOL_PRESETS } from '@lib/presets';

export const GET: APIRoute = async () => {
  const site = 'https://toolkitgen.com';
  const lastmod = '2026-12-24';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${TOOL_PRESETS.filter((p) => !p.noindex).map(
  (p) => `  <url>
    <loc>${site}/preset/${p.toolId}/${p.preset}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
