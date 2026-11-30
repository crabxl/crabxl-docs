// Tell IndexNow (Bing, Yandex, Seznam, Naver) about changed pages of both sites.
//
// Usage:
//   node scripts/indexnow.mjs         pages with a sitemap lastmod in the last two days
//   node scripts/indexnow.mjs --all   every page
import { pathToFileURL } from 'node:url';

// Public by design: each site serves it at /<key>.txt to prove ownership.
const key = '0f22bf511135ef0f98bf21bf6ab82e7c';
const hosts = ['crabxl.com', 'docs.crabxl.com'];

/** URLs in a sitemap that changed on or after \`since\` (YYYY-MM-DD). Without it, all URLs. */
export function sitemapUrls(xml, since) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, entry]) => ({
      url: entry.match(/<loc>(.*?)<\/loc>/)[1],
      lastmod: entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
    }))
    .filter(({ lastmod }) => !since || (lastmod && lastmod >= since))
    .map(({ url }) => url);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const since = process.argv.includes('--all')
    ? undefined
    : new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
  for (const host of hosts) {
    const sitemap = await fetch(`https://${host}/sitemap.xml`);
    if (!sitemap.ok) throw new Error(`${host}/sitemap.xml: ${sitemap.status}`);
    const urlList = sitemapUrls(await sitemap.text(), since);
    if (urlList.length === 0) {
      console.log(`${host}: no changed pages`);
      continue;
    }
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, urlList }),
    });
    if (!response.ok) throw new Error(`${host}: ${response.status} ${await response.text()}`);
    console.log(`${host}: ${urlList.length} URLs submitted, status ${response.status}`);
  }
}
