import type { APIRoute } from 'astro';
import { CANONICAL_13_CATEGORIES } from '@lib/taxonomy';

export const GET: APIRoute = async () => {
  const site = 'https://toolkitgen.com';
  const lastmod = '2026-12-24';

  const coreUrls = [
    { loc: `${site}/`, lastmod, priority: '1.0', changefreq: 'daily' },
    { loc: `${site}/tool`, lastmod, priority: '0.9', changefreq: 'daily' },
    { loc: `${site}/guide`, lastmod, priority: '0.9', changefreq: 'weekly' },
    { loc: `${site}/about`, lastmod, priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/contact`, lastmod, priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/privacy`, lastmod, priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/terms`, lastmod, priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/disclaimer`, lastmod, priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/support`, lastmod, priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/sitemap`, lastmod, priority: '0.7', changefreq: 'weekly' },
  ];

  // Canonical 13 Categories
  const categoryUrls = CANONICAL_13_CATEGORIES.map((cat) => ({
    loc: `${site}/category/${cat.slug}`,
    lastmod,
    priority: '0.7',
    changefreq: 'weekly',
  }));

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
