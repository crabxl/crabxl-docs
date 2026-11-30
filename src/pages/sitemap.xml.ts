import { existsSync, readFileSync } from 'node:fs';
import type { APIRoute } from 'astro';
import { source } from '@/lib/source';
import { siteUrl } from '@/lib/shared';

export const prerender = true;

// Written by scripts/fetch-sources.mjs. Pages without a date have no lastmod.
const lastmod: Record<string, string> = existsSync('lastmod.json')
  ? JSON.parse(readFileSync('lastmod.json', 'utf8'))
  : {};

export const GET: APIRoute = () => {
  const urls = ['/', ...source.getPages().map((page) => page.url)]
    .map((url) => {
      const date = lastmod[url] ? `<lastmod>${lastmod[url]}</lastmod>` : '';
      return `  <url><loc>${new URL(url, siteUrl).href}</loc>${date}</url>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
