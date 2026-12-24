import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CANONICAL_13_CATEGORIES } from '@lib/taxonomy';

export const GET: APIRoute = async () => {
  const tools = (await getCollection('tools')).filter(
    (t) => !t.data.noindex && /^[a-z0-9_]+$/.test(t.data.id)
  );
  const hubs = await getCollection('hubs');
  const guides = await getCollection('guides');

  const site = 'https://toolkitgen.com';

  // Core pages
  const coreUrls = [
    { loc: `${site}/`, lastmod: '2026-12-24', priority: '1.0', changefreq: 'daily' },
    { loc: `${site}/tool`, lastmod: '2026-12-24', priority: '0.9', changefreq: 'daily' },
    { loc: `${site}/guide`, lastmod: '2026-12-24', priority: '0.9', changefreq: 'weekly' },
    { loc: `${site}/about`, lastmod: '2026-11-19', priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/contact`, lastmod: '2026-11-19', priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/privacy`, lastmod: '2026-11-19', priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/terms`, lastmod: '2026-11-19', priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/disclaimer`, lastmod: '2026-11-19', priority: '0.5', changefreq: 'monthly' },
    { loc: `${site}/support`, lastmod: '2026-11-20', priority: '0.6', changefreq: 'monthly' },
    { loc: `${site}/sitemap`, lastmod: '2026-12-24', priority: '0.7', changefreq: 'weekly' },
  ];

  // Hubs
  const hubUrls = hubs.map((hub) => ({
    loc: `${site}/hubs/${hub.data.id}`,
    lastmod: '2026-11-19',
    priority: '0.8',
    changefreq: 'weekly',
  }));

  // Canonical Categories
  const categoryUrls = CANONICAL_13_CATEGORIES.map((cat) => ({
    loc: `${site}/category/${cat.slug}`,
    lastmod: '2026-12-24',
    priority: '0.7',
    changefreq: 'weekly',
  }));

  // Guides
  const guideUrls = guides.map((g) => ({
    loc: `${site}/guide/${g.data.slug}`,
    lastmod: (g.data.dateModified || '2026-11-20').split('T')[0],
    priority: '0.8',
    changefreq: 'monthly',
  }));

  // Tools
  const toolUrls = tools.map((tool) => {
    const mod = tool.data.dateModified
      ? tool.data.dateModified.split('T')[0]
      : '2026-11-06';
    return {
      loc: `${site}/tool/${tool.data.id}`,
      lastmod: mod,
      priority: tool.data.featured ? '0.9' : '0.8',
      changefreq: 'weekly',
    };
  });

  const allEntries = [...coreUrls, ...hubUrls, ...categoryUrls, ...guideUrls, ...toolUrls];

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
