import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { newsFeed, getNewsPayload } from '../src/news-feed.js';
import { articles } from '../src/content.js';

const publicDir = path.resolve(process.cwd(), 'public');

test('all news feed items and articles belong exclusively to Universidad de Chile', () => {
  assert(newsFeed.length > 0);
  for (const item of newsFeed) {
    assert.deepEqual(item.clubIds, ['u-de-chile'], item.id);
    if (item.image) {
      const assetPath = path.join(publicDir, item.image.replace(/^\//, ''));
      assert(fs.existsSync(assetPath), `Missing image asset for news item ${item.id}: ${item.image}`);
    }
  }

  assert(articles.length > 0);
  for (const article of articles) {
    assert.deepEqual(article.clubIds, ['u-de-chile'], article.id);
    const assetPath = path.join(publicDir, article.image.replace(/^\//, ''));
    assert(fs.existsSync(assetPath), `Missing image asset for article ${article.id}: ${article.image}`);
  }
});

test('getNewsPayload filters by topic, query, and limit in reverse chronological order', () => {
  const all = getNewsPayload('http://localhost/api/news?limit=40');
  assert.equal(all.ok, true);
  assert.equal(all.count, newsFeed.length);
  for (let i = 1; i < all.items.length; i += 1) {
    assert(Date.parse(all.items[i - 1].publishedAt) >= Date.parse(all.items[i].publishedAt));
  }

  const cup = getNewsPayload('http://localhost/api/news?topic=Copa%20Chile');
  assert(cup.count > 0);
  assert(cup.items.every((item) => item.topic === 'Copa Chile'));

  const searched = getNewsPayload('http://localhost/api/news?q=Guerrero&limit=5');
  assert(searched.count >= 1);
  assert(searched.items.length <= 5);
});
