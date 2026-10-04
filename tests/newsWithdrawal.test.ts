import assert from 'node:assert/strict';
import test from 'node:test';
import { access, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { removeNewsArticleSnapshots } from '../scripts/prerender-seo';
import { buildNewsIndexPage } from '../scripts/newsSeo';
import { makeNewsArticleFixture } from '../components/news/newsFixtures';
import { createNewsArticleController } from '../components/news/useNewsArticle';
import { NewsRepositoryError, type NewsPageResult } from '../components/news/newsRepository';

test('a repeated prerender removes old article files and index metadata without deleting other routes', async () => {
  const output = await mkdtemp(path.join(tmpdir(), 'news-withdrawal-'));
  try {
    await mkdir(path.join(output, 'news', 'old-story'), { recursive: true });
    await mkdir(path.join(output, 'blog', 'permanent-story'), { recursive: true });
    await writeFile(path.join(output, 'news', 'index.html'), 'Withdrawn headline and excerpt');
    await writeFile(path.join(output, 'news', 'old-story', 'index.html'), 'Withdrawn article body');
    await writeFile(path.join(output, 'news', 'old-story.html'), 'Old direct HTML alias');
    await writeFile(path.join(output, 'blog', 'permanent-story', 'index.html'), 'Keep public blog content');

    await removeNewsArticleSnapshots(output);
    await assert.rejects(access(path.join(output, 'news')));
    assert.equal(await readFile(path.join(output, 'blog', 'permanent-story', 'index.html'), 'utf8'), 'Keep public blog content');
    await removeNewsArticleSnapshots(output);
    const landing = buildNewsIndexPage([]);
    assert.match(landing.body, /<h1>Market News<\/h1>/);
    assert.deepEqual(landing.schema[0].mainEntity, []);
    assert.doesNotMatch(landing.body, /Withdrawn|old-story/);
  } finally {
    await rm(output, { recursive: true, force: true });
  }
});

test('the live article controller removes a withdrawn/deleted story and permits republishing', async () => {
  const article = makeNewsArticleFixture({ id: 'story', slug: 'old-story' });
  let publication: 'published' | 'draft' | 'deleted' = 'published';
  const controller = createNewsArticleController({
    getPublishedNewsArticleBySlug: async () => {
      if (publication !== 'published') throw new NewsRepositoryError('permission', 'The slug is no longer public.');
      return article;
    },
    listPublishedNews: async (): Promise<NewsPageResult> => ({ articles: [], nextCursor: null }),
  });
  try {
    await controller.load('old-story');
    assert.equal(controller.getSnapshot().article?.id, 'story');
    for (const state of ['draft', 'deleted'] as const) {
      publication = state;
      await controller.load('old-story');
      assert.equal(controller.getSnapshot().article, null);
      assert.equal(controller.getSnapshot().notFound, true);
      assert.deepEqual(controller.getSnapshot().relatedArticles, []);
    }
    publication = 'published';
    await controller.load('old-story');
    assert.equal(controller.getSnapshot().article?.id, 'story');
    assert.equal(controller.getSnapshot().notFound, false);
  } finally {
    controller.cancel();
  }
});
