import type { APIRoute } from 'astro';
import { siteConfig } from '../../site.config';
import { loadSummary } from '../lib/docs';
import { flattenPages, pathToSlug } from '../lib/nav';
import { url } from '../lib/url';

export const GET: APIRoute = () => {
  const locs = flattenPages(loadSummary()).map((page) => siteConfig.site + url(pathToSlug(page.path)));
  const body = locs.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
