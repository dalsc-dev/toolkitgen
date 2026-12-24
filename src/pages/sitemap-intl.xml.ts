import type { APIRoute } from 'astro';
import { I18N_TOOL_SLUGS, SUPPORTED_LANGS, getToolAlternates } from '@lib/i18n-tools';

export const GET: APIRoute = async () => {
  const site = 'https://toolkitgen.com';
  const lastmod = '2026-12-24';

  const entries: Array<{ loc: string; alternates: Array<{ hreflang: string; href: string }> }> = [];
  for (const slug of I18N_TOOL_SLUGS) {
    const alternates = getToolAlternates(slug);
    for (const lang of SUPPORTED_LANGS) {
      entries.push({
        loc: `${site}/${lang}/tool/${slug}`,
        alternates,
      });
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
${e.alternates
  .map(
    (a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`
  )
  .join('\n')}
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
