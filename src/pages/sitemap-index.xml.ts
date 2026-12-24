import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function maxIsoDate(dates: Array<string | undefined>, fallback: string): string {
  const valid = dates
    .filter((d): d is string => Boolean(d))
    .map((d) => d.split('T')[0])
    .sort();
  return valid.length > 0 ? valid[valid.length - 1] : fallback;
}

export const GET: APIRoute = async () => {
  const [tools, hubs, guides] = await Promise.all([
    getCollection('tools'),
    getCollection('hubs'),
    getCollection('guides'),
  ]);
  const site = 'https://toolkitgen.com';

  const toolsLastmod = maxIsoDate(tools.map((t) => t.data.dateModified), '2026-12-24');
  const hubsLastmod = maxIsoDate(hubs.map((h) => h.data.dateModified), '2026-12-24');
  const guidesLastmod = maxIsoDate(guides.map((g) => g.data.dateModified), '2026-12-24');
  const coreLastmod = maxIsoDate([toolsLastmod, '2026-12-24'], '2026-12-24');

  const sitemaps = [
    { loc: `${site}/sitemap-core.xml`, lastmod: coreLastmod },
    { loc: `${site}/sitemap-hubs.xml`, lastmod: hubsLastmod },
    { loc: `${site}/sitemap-tools.xml`, lastmod: toolsLastmod },
    { loc: `${site}/sitemap-guides.xml`, lastmod: guidesLastmod },
    { loc: `${site}/sitemap-intl.xml`, lastmod: '2026-12-24' },
    { loc: `${site}/sitemap-presets.xml`, lastmod: '2026-12-24' },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (sm) => `  <sitemap>
    <loc>${sm.loc}</loc>
    <lastmod>${sm.lastmod}</lastmod>
  </sitemap>`
  )
  .join('\n')}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
