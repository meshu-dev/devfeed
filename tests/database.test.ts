import { existsSync } from 'node:fs';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vite-plus/test';

import { connect } from '../src/db/index';
import { feeds, sites, users } from '../src/db/schema';
import { seed } from '../src/db/seed';

// A variable that is already set, as in CI, is kept
if (existsSync('.env.test')) process.loadEnvFile('.env.test');

const url = process.env.DATABASE_URL ?? 'postgres://postgres:lerd@127.0.0.1:5432/devfeed_hono_testing';

// The tests empty the tables, so they only run against a database that is named for testing
if (!new URL(url).pathname.endsWith('_testing')) throw new Error('DATABASE_URL must name a *_testing database');

const { db, close } = connect(url);

beforeAll(async () => {
    await migrate(db, { migrationsFolder: 'drizzle' });
});

beforeEach(async () => {
    await db.execute(sql`truncate table ${feeds}, ${sites}, ${users} restart identity`);
});

afterAll(close);

let counter = 0;

async function createSite(values: Partial<typeof sites.$inferInsert> = {}) {
    const n = ++counter;
    const [site] = await db
        .insert(sites)
        .values({ name: `Site ${n}`, url: `https://${n}.test`, rssUrl: `https://${n}.test/rss`, ...values })
        .returning();
    return site;
}

async function createFeed(siteId: number, values: Partial<typeof feeds.$inferInsert> = {}) {
    const n = ++counter;
    const [feed] = await db
        .insert(feeds)
        .values({ siteId, title: `Article ${n}`, url: `https://articles.test/${n}`, ...values })
        .returning();
    return feed;
}

/** The PostgreSQL error code of a query that is expected to fail */
async function errorCode(query: PromiseLike<unknown>) {
    try {
        await query;
    } catch (error) {
        return (error as { cause?: { code?: string } }).cause?.code;
    }
    throw new Error('The query did not fail');
}

const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';

describe('sites and feeds', () => {
    test('a site can be saved and read back', async () => {
        // Arrange
        const site = await createSite();

        // Act
        const saved = await db.query.sites.findFirst({ where: eq(sites.id, site.id) });

        // Assert
        expect(saved).toEqual(site);
    });

    test('a feed can be saved with or without a published date', async () => {
        // Arrange
        const site = await createSite();
        const publishedAt = new Date('2026-12-21T17:30:16Z');
        const published = await createFeed(site.id, { publishedAt });
        const undated = await createFeed(site.id, { publishedAt: null });

        // Act
        const saved = await db.select().from(feeds).orderBy(asc(feeds.id));

        // Assert
        expect(saved).toEqual([published, undated]);
        expect(saved.map((feed) => feed.publishedAt)).toEqual([publishedAt, null]);
    });

    test('a feed needs an existing site', async () => {
        // Arrange
        const missingSiteId = 999;

        // Act
        const code = await errorCode(createFeed(missingSiteId));

        // Assert
        expect(code).toBe(FOREIGN_KEY_VIOLATION);
    });

    test('two sites cannot share a url', async () => {
        // Arrange
        const site = await createSite();

        // Act
        const code = await errorCode(createSite({ url: site.url }));

        // Assert
        expect(code).toBe(UNIQUE_VIOLATION);
    });

    test('two sites cannot share an rss url', async () => {
        // Arrange
        const site = await createSite();

        // Act
        const code = await errorCode(createSite({ rssUrl: site.rssUrl }));

        // Assert
        expect(code).toBe(UNIQUE_VIOLATION);
    });

    test('two feeds cannot share a url', async () => {
        // Arrange
        const site = await createSite();
        const feed = await createFeed(site.id);

        // Act
        const code = await errorCode(createFeed(site.id, { url: feed.url }));

        // Assert
        expect(code).toBe(UNIQUE_VIOLATION);
    });

    test('a site with feeds cannot be deleted', async () => {
        // Arrange
        const site = await createSite();
        await createFeed(site.id);

        // Act
        const code = await errorCode(db.delete(sites).where(eq(sites.id, site.id)));

        // Assert
        expect(code).toBe(FOREIGN_KEY_VIOLATION);
        expect(await db.$count(sites)).toBe(1);
        expect(await db.$count(feeds)).toBe(1);
    });

    test('a site without feeds can be deleted', async () => {
        // Arrange
        const site = await createSite();

        // Act
        await db.delete(sites).where(eq(sites.id, site.id));

        // Assert
        expect(await db.$count(sites)).toBe(0);
    });
});

describe('the seeder', () => {
    test('creates the sample data', async () => {
        // Arrange
        // (the tables are emptied before each test)

        // Act
        await seed(db);

        // Assert
        const seededUsers = await db.select().from(users);
        expect(seededUsers).toHaveLength(1);
        expect(seededUsers[0]).toMatchObject({ name: 'Mesh', email: 'mesh@gmail.com' });
        expect(seededUsers[0].emailVerifiedAt).not.toBeNull();
        expect(seededUsers[0].password).not.toContain('password');

        const seededSites = await db.select().from(sites).orderBy(asc(sites.name));
        expect(seededSites.map((site) => site.name)).toEqual(['GitHub Blog', 'Laravel News', 'Rust Blog']);

        const articles = await db
            .select({ site: sites.name, title: feeds.title })
            .from(feeds)
            .innerJoin(sites, eq(feeds.siteId, sites.id))
            .orderBy(desc(feeds.publishedAt));
        expect(articles.map((article) => `${article.site} | ${article.title}`)).toEqual([
            'Laravel News | Passkeys for Laravel Go: Add Passwordless WebAuthn Login',
            'Laravel News | Prevent Stray Sleeps in Laravel PHP Tests',
            'Rust Blog | Announcing Rust 1.101.0',
            'GitHub Blog | Highlights from Git 2.98',
            'GitHub Blog | Adding custom CodeQL queries to Code Scanning',
            'Rust Blog | Announcing rustup 1.29.4',
        ]);
    });
});
