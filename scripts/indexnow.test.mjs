// Run with: pnpm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sitemapUrls } from './indexnow.mjs';

test('selects pages by lastmod', () => {
  const xml = `<urlset>
    <url><loc>https://a/old</loc><lastmod>2026-01-01</lastmod></url>
    <url><loc>https://a/new</loc><lastmod>2026-01-03</lastmod></url>
    <url><loc>https://a/undated</loc></url>
  </urlset>`;
  assert.deepEqual(sitemapUrls(xml, '2026-01-02'), ['https://a/new']);
  assert.equal(sitemapUrls(xml).length, 3);
});
