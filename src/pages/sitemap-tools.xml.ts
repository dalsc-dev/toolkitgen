import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { I18N_TOOL_SLUGS, getToolAlternates } from '@lib/i18n-tools';

export const GET: APIRoute = async () => {
  const tools = (await getCollection('tools')).filter(
    (t) => !t.data.noindex && /^[a-z0-9_]+$/.test(t.data.id)
  );
  const site = 'https://toolkitgen.com';
  const i18nSet = new Set<string>(I18N_TOOL_SLUGS);

  const toolUrls = tools.map((tool) => {
    const mod = tool.data.dateModified
      ? tool.data.dateModified.split('T')[0]
      : '2026-12-11';
    return {
      id: tool.data.id,
      loc: `${site}/tool/${tool.data.id}`,
      lastmod: mod,
      priority: tool.data.featured ? '0.9' : '0.8',
      changefreq: 'weekly',
      alternates: i18nSet.has(tool.data.id) ? getToolAlternates(tool.data.id) : [],
    };
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${toolUrls
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>${
      e.alternates.length
        ? '\n' +
          e.alternates
            .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`)
            .join('\n')
        : ''
    }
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
