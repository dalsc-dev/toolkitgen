import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CANONICAL_13_CATEGORIES, getCanonicalCategory } from '@lib/taxonomy';

function maxIsoDate(dates: Array<string | undefined>, fallback: string): string {
  const valid = dates
    .filter((d): d is string => Boolean(d))
    .map((d) => d.split('T')[0])
    .sort();
  return valid.length > 0 ? valid[valid.length - 1] : fallback;
}

export const GET: APIRoute = async () => {
  const tools = (await getCollection('tools')).filter((t) => !t.data.noindex);
  const site = 'https://toolkitgen.com';
  const latestToolDate = maxIsoDate(
    tools.map((t) => t.data.dateModified),
    '2026-12-24'
  );
  const coreUpdatedDate = '2026-12-24';

  const coreUrls = [
    { loc: `${site}/`, lastmod: latestToolDate, priority: '1.0', changefreq: 'daily' },
    { loc: `${site}/tool`, lastmod: latestToolDate, priority: '0.9', changefreq: 'daily' },
    { loc: `${site}/b2b`, lastmod: latestToolDate, priority: '0.9', changefreq: 'weekly' },
    { loc: `${site}/guide`, lastmod: coreUpdatedDate, priority: '0.9', changefreq: 'weekly' },
    { loc: `${site}/about`, lastmod: '2026-11-19', priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/contact`, lastmod: coreUpdatedDate, priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/privacy`, lastmod: coreUpdatedDate, priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/terms`, lastmod: '2026-11-19', priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/disclaimer`, lastmod: '2026-11-19', priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/support`, lastmod: '2026-11-19', priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/sitemap`, lastmod: coreUpdatedDate, priority: '0.7', changefreq: 'weekly' },
  ];

  const categoryUrls = CANONICAL_13_CATEGORIES.map((cat) => {
    const catTools = tools.filter((t) => getCanonicalCategory(t.data.category).slug === cat.slug);
    const catLastmod = maxIsoDate(
      catTools.map((t) => t.data.dateModified),
      latestToolDate
    );
    return {
      loc: `${site}/category/${cat.slug}`,
      lastmod: catLastmod,
      priority: '0.7',
      changefreq: 'weekly',
    };
  });

  const allEntries = [...coreUrls, ...categoryUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allEntries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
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
