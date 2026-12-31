import { existsSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vite-plus/test';

import { createApp } from '../src/app';
import { connect } from '../src/db/index';
import { feeds, sites } from '../src/db/schema';

// A variable that is already set, as in CI, is kept
if (existsSync('.env.test')) process.loadEnvFile('.env.test');

const url = process.env.DATABASE_URL ?? 'postgres://postgres:lerd@127.0.0.1:5432/devfeed_hono_testing';

describe('the home page', () => {
    // The tests empty the tables, so they only run against a database that is named for testing
    if (!new URL(url).pathname.endsWith('_testing')) throw new Error('DATABASE_URL must name a *_testing database');

    const { db, close } = connect(url);

    beforeAll(async () => {
        await migrate(db, { migrationsFolder: 'drizzle' });
    });

    beforeEach(async () => {
        await db.execute(sql`truncate table ${feeds}, ${sites} restart identity`);
    });

    afterAll(close);

    async function createArticles(articles: { title: string; publishedAt: Date | null }[]) {
        const [site] = await db
            .insert(sites)
            .values({ name: 'Example Blog', url: 'https://blog.test', rssUrl: 'https://blog.test/rss' })
            .returning();
        await db.insert(feeds).values(
            articles.map((article) => ({
                ...article,
                siteId: site.id,
                url: `https://blog.test/${encodeURIComponent(article.title)}`,
            })),
        );
    }

    /** The link and the date, title and site name of each line on the board */
    const lines = (html: string) =>
        [...html.matchAll(/<li[^>]*><a href="([^"]*)"[^>]*>(.*?)<\/a><\/li>/g)].map(([, href, content]) => [
            href,
            ...[...content.matchAll(/<span[^>]*>(.*?)<\/span>/g)].map(([, text]) => text),
        ]);

    test('lists articles newest first, with their date, link and site name', async () => {
        // Arrange
        await createArticles([
            { title: 'Older', publishedAt: new Date('2026-12-18T16:00:00Z') },
            { title: 'Newer', publishedAt: new Date('2026-12-29T23:30:00Z') },
        ]);

        // Act
        const response = await createApp(db).request('/');

        // Assert
        expect(response.status).toBe(200);
        expect(lines(await response.text())).toEqual([
            ['https://blog.test/Newer', '29 Dec', 'Newer', 'Example Blog'],
            ['https://blog.test/Older', '18 Dec', 'Older', 'Example Blog'],
        ]);
    });

    test('lists an article with no publish date last, without a date', async () => {
        // Arrange
        await createArticles([
            { title: 'Undated', publishedAt: null },
            { title: 'Dated', publishedAt: new Date('2026-12-18T16:00:00Z') },
        ]);

        // Act
        const response = await createApp(db).request('/');

        // Assert
        expect(lines(await response.text())).toEqual([
            ['https://blog.test/Dated', '18 Dec', 'Dated', 'Example Blog'],
            ['https://blog.test/Undated', '', 'Undated', 'Example Blog'],
        ]);
    });

    test('lists no more than the 50 newest articles', async () => {
        // Arrange
        await createArticles(
            Array.from({ length: 51 }, (_, day) => ({
                title: `Article ${day}`,
                publishedAt: new Date(Date.UTC(2026, 0, day + 1)),
            })),
        );

        // Act
        const response = await createApp(db).request('/');

        // Assert
        const titles = lines(await response.text()).map(([, , title]) => title);
        expect(titles).toHaveLength(50);
        expect(titles[0]).toBe('Article 50');
        expect(titles).not.toContain('Article 0');
    });

    test('says when there are no articles', async () => {
        // Arrange
        // (the tables are emptied before each test)

        // Act
        const response = await createApp(db).request('/');

        // Assert
        expect(response.status).toBe(200);
        expect(await response.text()).toContain('No articles yet');
    });
});

test('an unknown path shows the error page', async () => {
    // Arrange
    const app = createApp();

    // Act
    const response = await app.request('/missing');

    // Assert
    expect(response.status).toBe(404);
    expect(await response.text()).toContain('Not Found');
});

test('a failure shows the error page', async () => {
    // Arrange
    const app = createApp();
    app.get('/broken', () => {
        throw new Error('boom');
    });

    // Act
    const response = await app.request('/broken');

    // Assert
    expect(response.status).toBe(500);
    expect(await response.text()).toContain('Server Error');
});
