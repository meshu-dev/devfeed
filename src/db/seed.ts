import { randomBytes, scryptSync } from 'node:crypto';

import type { Database } from './index';
import { feeds, sites, users } from './schema';

function hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    return `scrypt:${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

const sampleSites = [
    {
        name: 'GitHub Blog',
        url: 'https://blog.github.com',
        rssUrl: 'https://blog.github.com/feed/',
        feeds: [
            [
                'Highlights from Git 2.98',
                'https://blog.github.com/open-source/git/highlights-from-git-2-98/',
                '2026-12-21T17:30:16Z',
            ],
            [
                'Adding custom CodeQL queries to Code Scanning',
                'https://blog.github.com/security/adding-custom-codeql-queries-to-code-scanning/',
                '2026-12-18T16:00:00Z',
            ],
        ],
    },
    {
        name: 'Laravel News',
        url: 'https://laravel-news.com',
        rssUrl: 'https://feed.laravel-news.com/',
        feeds: [
            [
                'Passkeys for Laravel Go: Add Passwordless WebAuthn Login',
                'https://laravel-news.com/laravel-go-passkeys',
                '2026-12-29T14:00:00Z',
            ],
            [
                'Prevent Stray Sleeps in Laravel PHP Tests',
                'https://laravel-news.com/laravel-prevent-stray-sleeping',
                '2026-12-25T14:00:00Z',
            ],
        ],
    },
    {
        name: 'Rust Blog',
        url: 'https://blog.rust-lang.org',
        rssUrl: 'https://blog.rust-lang.org/feed.xml',
        feeds: [
            ['Announcing Rust 1.101.0', 'https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/', '2026-12-24T00:00:00Z'],
            [
                'Announcing rustup 1.29.4',
                'https://blog.rust-lang.org/2026/12/17/Rustup-1.29.4/',
                '2026-12-17T00:00:00Z',
            ],
        ],
    },
];

export async function seed(db: Database) {
    await db.transaction(async (tx) => {
        await tx.insert(users).values({
            name: 'Mesh',
            email: 'mesh@gmail.com',
            emailVerifiedAt: new Date(),
            password: hashPassword('password'),
        });

        for (const { feeds: articles, ...site } of sampleSites) {
            const [saved] = await tx.insert(sites).values(site).returning();
            await tx.insert(feeds).values(
                articles.map(([title, url, publishedAt]) => ({
                    siteId: saved.id,
                    title,
                    url,
                    publishedAt: new Date(publishedAt),
                })),
            );
        }
    });
}
