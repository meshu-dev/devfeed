import { bigint, bigserial, index, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

const id = () => bigserial({ mode: 'number' }).primaryKey();

const timestamps = {
    createdAt: timestamp('created_at', { precision: 6 }).defaultNow(),
    updatedAt: timestamp('updated_at', { precision: 6 })
        .defaultNow()
        .$onUpdate(() => new Date()),
};

export const users = pgTable('users', {
    id: id(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique('users_email_unique'),
    emailVerifiedAt: timestamp('email_verified_at', { precision: 6 }),
    password: varchar({ length: 255 }).notNull(),
    rememberToken: varchar('remember_token', { length: 100 }),
    ...timestamps,
});

/** A website that DevFeed follows. */
export const sites = pgTable('sites', {
    id: id(),
    name: varchar({ length: 255 }).notNull(),
    url: text().notNull().unique('sites_url_unique'),
    rssUrl: text('rss_url').notNull().unique('sites_rss_url_unique'),
    ...timestamps,
});

/** One news article from a site, not the site's whole RSS or Atom feed. */
export const feeds = pgTable(
    'feeds',
    {
        id: id(),
        siteId: bigint('site_id', { mode: 'number' })
            .notNull()
            .references(() => sites.id),
        title: varchar({ length: 255 }).notNull(),
        url: text().notNull().unique('feeds_url_unique'),
        publishedAt: timestamp('published_at', { precision: 6 }),
        ...timestamps,
    },
    (table) => [index('feeds_site_id_index').on(table.siteId)],
);
